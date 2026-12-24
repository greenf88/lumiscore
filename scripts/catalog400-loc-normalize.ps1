# Research-only XML parsing. No DTD, external entities, database or sources/ writes.
$ErrorActionPreference = 'Stop'
$researchRoot = Join-Path (Get-Location) 'outputs/catalog-400-20261130'
$manifest = Get-Content -LiteralPath (Join-Path $researchRoot 'loc-evidence-manifest.json') -Raw | ConvertFrom-Json
$settings = [System.Xml.XmlReaderSettings]::new()
$settings.DtdProcessing = [System.Xml.DtdProcessing]::Prohibit
$settings.XmlResolver = $null
$settings.MaxCharactersInDocument = 2000000
$allRecords = [System.Collections.Generic.List[object]]::new()
foreach ($receipt in $manifest.receipts) {
  if ($receipt.error -or $receipt.status -ne 200) { continue }
  $resolved = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $receipt.xmlFile))
  if (-not $resolved.StartsWith(($researchRoot + [System.IO.Path]::DirectorySeparatorChar), [System.StringComparison]::OrdinalIgnoreCase)) { throw 'XML outside research folder' }
  if ((Get-FileHash -LiteralPath $resolved -Algorithm SHA256).Hash.ToLowerInvariant() -ne $receipt.sha256) { throw 'Bibliographic receipt hash differs' }
  $reader = [System.Xml.XmlReader]::Create($resolved, $settings)
  $doc = [System.Xml.XmlDocument]::new(); $doc.XmlResolver = $null
  try { $doc.Load($reader) } finally { $reader.Dispose() }
  $records = $doc.SelectNodes('//*[local-name()="record" and namespace-uri()="http://www.loc.gov/MARC21/slim"]')
  if ($records.Count -ne $receipt.totalRecords) { throw 'Incomplete SRU records; unknown, not absence' }
  foreach ($record in $records) {
    $fields = [System.Collections.Generic.List[object]]::new()
    foreach ($field in $record.ChildNodes) {
      if ($field.LocalName -eq 'controlfield') { $fields.Add(@{tag=$field.GetAttribute('tag'); value=$field.InnerText}) }
      if ($field.LocalName -eq 'datafield') {
        $subfields = @($field.ChildNodes | Where-Object LocalName -eq 'subfield' | ForEach-Object { @{code=$_.GetAttribute('code'); value=$_.InnerText} })
        $fields.Add(@{tag=$field.GetAttribute('tag'); ind1=$field.GetAttribute('ind1'); ind2=$field.GetAttribute('ind2'); subfields=$subfields})
      }
    }
    $activeIsbns = @($fields | Where-Object tag -eq '020' | ForEach-Object { $_.subfields | Where-Object code -eq 'a' | ForEach-Object value })
    $fixed = @($fields | Where-Object tag -eq '008' | ForEach-Object value)
    $language = if ($fixed.Count -eq 1 -and $fixed[0].Length -ge 38) { $fixed[0].Substring(35,3) } else { $null }
    $id = @($fields | Where-Object tag -eq '001' | ForEach-Object value)
    $allRecords.Add(@{recordIds=$id; activeIsbnStatements=$activeIsbns; fixedLanguage=$language; fields=$fields; sourceUrl=$receipt.url; receiptSha256=$receipt.sha256; observedAt=$receipt.at; importApproved=$false})
  }
}
$out = @{at=[DateTime]::UtcNow.ToString('o'); status='exact_isbn_and_roles_require_review'; records=@($allRecords); queriedISBNs=$manifest.queriedISBNs; candidates=$manifest.candidates}
$out | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath (Join-Path $researchRoot 'loc-normalized-records.json') -Encoding utf8
Write-Output (@{records=$allRecords.Count; queriedISBNs=$manifest.queriedISBNs; candidates=$manifest.candidates} | ConvertTo-Json -Compress)
