# Proef 006 — 37 aanvullende boeken

**Lokaal geslaagd; geen hosted import of acceptatie.** 26 NL en 11 EN, zonder overlap met eerdere proeven. De totale selectie blijft 200 NL + 200 andere EN.

203 acties: 37 Works, 37 edities, 18 auteurs en 111 tekst-/cover-/categorierijen. De 15 bestaande auteurs en 27 publieke Works blijven exact behouden. Alle acties zijn teruggelezen; herhaalimport geeft nul wijzigingen. Herstel na commit, herhaald herstel en blokkeren bij latere wijzigingen/afhankelijkheden slagen. Geen accounts, ratings, voortgang of sequence-reset.

De aanvankelijke batch van 40 is verkleind. Gedeelde testauteurs zonder betrouwbare bronkoppeling en afhankelijkheden van eerdere herstelreceipts blijven onaangeraakt. De betrokken boeken blijven kandidaat in de volledige 400; dit is geen productie-identiteitsafwijzing. Maximaal twee boeken van dezelfde auteur in deze proef.

## Hashes

Manifest SHA256: ad76c4b87ee29a78eeccd8118c07fbcc78de00a9600f33e3a8eb10bccc4f29a5

plan.json: e931593d3401cbaf4a55fa5a42292cfdf950dff551b7718778fd2a93e382da55

apply.sql: 9eb330edfc571d50f2b8355a46a09cd79ad818c36e0ecd91f24fa872cfcc6c5d

dry-run.sql: 070cfd193ed6a84e88c1bf09c588f4a5b83e558811da14acbf2ced63034bd76d

restore.sql: 0105a143c300916852fdd08db2c0454f353925254d09c2737e0c03c221400c1b

## Uitvoering en herstel

1. Eerst het eerdere gerichte hosted herstel afronden. Daarna verse duplicaat-/auteur-/CAS-voorcontrole en hashes.
2. Uitsluitend officiële import op testproject hlvujbrmfdlrfxdjwsmb; eerste volledige commitreceipt bewaren, 203 acties teruglezen en herhaalimport nul.
3. Alle 37 werkelijke boeken op de exacte PR-Preview controleren: titel/auteur/ISBN-zoeken, kaart/detail, alle aangeboden covers binnen 300.000 bytes, tekst en bron, lege score, sitemap, canonical, taalalternatieven, schema en broodkruimels. Representatieve NL/EN, Paper/Ink, 320px en desktopflows.
4. Verse CAS/FK-controle, uitsluitend receiptgebonden gehashte restore, daarna uitgangsstaat teruglezen. Stop bij latere wijzigingen of afhankelijkheden.

De lokale broncoverproeven vervangen deze hosted controle niet. Geen productie-ID's of releaseakkoord. Zie [testselectie](test-sample-006-selection.json) en [lokaal bewijs](LOKALE-PROEF-006.json).
