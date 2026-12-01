# Catalogusuitbreiding: 200 NL + 200 andere EN Works

**Draft PR167 — selectie en acceptatie in uitvoering, niet releaseklaar. Geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 blijft apart aangehouden. Monitors blijven uit; geen GSC- of socialhandeling. Laatste beoordeling:1december2026.

| Onderdeel | Aantal | Betekenis |
|---|---:|---|
| Conceptselectie |200NL+200andereEN|400verschillende kandidaat-Works; geen importakkoord|
| Identiteit, oorspronkelijke samenvatting en bibliografische vorm beoordeeld|400|Dossiergebonden beoordeling; resterende editie-/rollenblokkades afzonderlijk|
| Publieke bronvermelding beoordeeld|395|Vijf concrete vragen blijven open|
| Editie zonder vastgelegd bibliografisch conflict|348|Bindingsbevestiging; cover/druk/hosted acceptatie afzonderlijk|
| Hosted presentatie|25|5eerder plus20extra echte voorgestelde boeken|
| Hosted gecommitteerd herstel|0|Bevestigingen verliepen zonder uitvoering|
| Volledig vrijgegeven|0/400|Geen gedeeltelijk bewijs als volledig geslaagd geteld|

[ACCEPTATIE-STATUS.json](ACCEPTATIE-STATUS.json) bevat per boek titel, ISBN, taal, bron en resterende voorwaarden. Voorraad:5.756 kandidaten. Vier onderbouwde vervangingen staan in [selection-exclusions.json](selection-exclusions.json); oorspronkelijke dossiers blijven behouden. Een vertaling, herdruk of omnibus is niet automatisch een nieuw Work.

De volledige read-only productievergelijking van 1december16:29:05UTC vond nul exacte bron-Work-/ISBN-conflicten:10.465Works,11.321edities,5.770auteurs. Dit is geen HTTP-steekproef of zelfstandig bewijs dat alle mogelijke titelvarianten ontbreken.

## Werkelijk uitgevoerd

Sample001:5boeken,29acties plus afzonderlijke2-rijige bronpatch;29/29teruglezing,herhaalimport0,30HTML-/zoekcontroles,40coverresponses tot44.643bytes, werkelijke browsercontrole. Herstel blijft open.

Sample003:20andereboeken(15NL/5EN),113acties. Hosted import,113/113exacte teruglezing en herhaalimport0geslaagd.60oorspronkelijke-HTMLcontroles(desktop,mobiel,gesimuleerdeGooglebot) plus60titel-/auteur-/ISBN-zoekcontroles slagen. Alle20kaarten/detailcovers en20herladen samenvattingen/bronnen werkelijk in Edge gecontroleerd.160verschillende aangeboden responsebodies gemeten,gedecodeerd en visueel beoordeeld,maximaal70.690bytes.20juiste TEST-sitemap-URL’s,geen ongeschikte andere taalvariant. Eén H1,canonical/robots/hreflang,Book/Person/WebPage en BreadcrumbList kloppen. Preview-headernoindex blijft apart van het applicatiebeleid. Geen fysieke-telefoon- of echteGooglebotclaim.

Exacte hosted bewijshead: `aaea56f7b3e2bdd4e3b99488eae41c9466356188`,[groene CI](https://github.com/greenf88/lumiscore/actions/runs/46700174795),[Ready TEST Preview](https://lumiscore-pmn59mre5-rgkgroeneveld-9102.vercel.app),deployment`dpl_3dXQg6wrP1VZnvFaAVVbFPmi97fg`. Zie [HOSTED-PROEF003.json](HOSTED-PROEF003.json) en [PRESENTATIEPROEF-003.md](PRESENTATIEPROEF-003.md). Latere wijzigingen vragen eigen CI en geraakte controles; deze links worden niet als bewijs van een latere head gebruikt.

Sample002:6andereboeken/36acties uitsluitend lokaal geïmporteerd,teruggelezen,herhaald(0)en na commit hersteld. Geen hostedacceptatie voor deze zes.

## Nieuwe redactionele controle

[EDITIECONTROLE-050.json](EDITIECONTROLE-050.json) bewaart de voor/na-waarden en bronhashes: paperback Familiegeheimen en De lichtende kamer,hardcover Boekanier des konings. Vijf oorspronkelijke Feist-publicatiejaren zijn afzonderlijk bevestigd via de officiële auteurssite; geen kopie van een Nederlandse editie-/herdrukdatum. De Nederlandse samenvatting van Boekanier vermijdt namen die in de vertaling anders zijn. Verkozen blijft terecht Marked/deel1; geen foutieve omzetting naar Chosen/deel3.

Vier exact-ISBN-gebonden coauteurs zijn voorbereid in de bestaande centrale voorziening:Kristin Cast,Janny Wurts,Bruce Sterling,David Levithan. Vier nieuwe lokale controles faalden vóór de wijziging; daarna24gerichte controles geslaagd voor byline,auteurzoeken,entiteiten,broodkruimels en uitsluiting van verkeerde edities/auteurs. Dit is nog geen import of hosted bewijs voor deze vier boeken. De25 auteursroldossiers blijven expliciet open totdat juiste import en werkelijke presentatie zijn bewezen.

132reeksdossiers vereisen gerichte binding,geen automatische nieuwe indexeerbare hubs.62bestaande collecties/328koppelingen zijn read-only geïnventariseerd. Publicatievolgorde,verhaalchronologie,universum en uitgeversreeks blijven onderscheiden.52verschillende dossiers hebben nog editie-/drukonzekerheid;17coverkwaliteitsvragen,5bronvragen en1bibliografisch identiteitssignaal blijven open. Blokkades kunnen overlappen.

De lokale SEO-projecties testen alle400 exactgekozen edities met het bestaande lifecyclebeleid,correcte entiteits-ID’s en broodkruimels. Dit is geen400HTTP-/browseracceptatie en geen Google-indexering. Broncoversproeven012–016 blijven herbruikbaar waarISBN en bronbinding ongewijzigd zijn; geen nieuwe rechtenverklaring of proxy.

## Herstel en vervolg

Uitsluitend TEST`hlvujbrmfdlrfxdjwsmb`; PROD`qvplwejffhjvxaypmjut`read-only. Sample003113eigenrijen en sample00129acties+2-rijigebronpatch staan nog optest. Officiële herstelbevestigingen verliepen zonder uitvoering. Bij nieuwe beschikbaarheidsbevestiging: actuele CAS/FK-vergelijking,exactgehashte restore met eerste volledige commitreceipt,teruglezing van uitgangsstaat. Voor001eerst de bronpatch herstellen,dan oorspronkelijke29. Stop bij later gewijzigde rijen of afhankelijkheden; geen gedeelde fixture-ouders,gebruikersdata of nummerreeksen wijzigen.

375boeken vereisen nog volledige hosted presentatie. Eerst resterende editie-/auteurs-/reeks-/covervragen afronden; gebruik de bestaande import-/receiptvoorziening voor volgende begrensde batches. Geen releaseakkoord gevraagd voor onvolledige acceptatie. Bewijs en hervatcheckpoint: `outputs/catalog-400-20261130/CHECKPOINT-050.json`. `sources/` ongewijzigd.
