# Catalogusuitbreiding: 200 NL + 200 andere EN Works

**Draft PR167 — selectie en acceptatie in uitvoering, niet releaseklaar. Geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 blijft apart aangehouden. Monitors blijven uit; geen GSC- of socialhandeling. Laatste beoordeling:1december2026.

| Onderdeel | Aantal | Betekenis |
|---|---:|---|
| Conceptselectie |200NL+200andereEN|400verschillende kandidaat-Works; geen importakkoord|
| Identiteit, oorspronkelijke samenvatting en bibliografische vorm beoordeeld|400|Dossiergebonden beoordeling; resterende editie-/rollenblokkades afzonderlijk|
| Publieke bronvermelding beoordeeld|398|Twee concrete bronvragen blijven open|
| Editie zonder vastgelegd bibliografisch conflict|350|Bindingsbevestiging; cover/druk/hosted acceptatie afzonderlijk|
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

Sample004:40andereboeken/224acties lokaal geslaagd,224/224teruggelezen,herhaalimport0en gecommitteerd herstel.14bestaandeauteurs/35Worksbehouden. [Proef en uitvoeringsvolgorde](PRESENTATIEPROEF-004.md). **Nog geen hosted import.**

Sample005:40andereboeken/227acties lokaal geslaagd,21NL/19EN.227/227teruggelezen,herhaalimport0,gecommitteerd en herhaald herstel.37bestaande publiekeWorks behouden. Een echte opslagformaatfout is hersteld via de bestaande formaatfunctie; proef004 bleef byte-identiek. [Proef en uitvoeringsvolgorde](PRESENTATIEPROEF-005.md). **Nog geen hosted import.**

Proef006: 37 andere boeken (26 NL/11 EN), 203 acties lokaal geslaagd. Exact teruggelezen, herhaalimport nul en gecommitteerd herstel; 15 bestaande auteurs en 27 publieke Works behouden. Samen 123 aanvullende boeken lokaal getest, naast de 25 met hosted presentatie. [Proef en uitvoeringsvolgorde](PRESENTATIEPROEF-006.md). **Geen hosted import voor deze 37.**

Nieuwste bron-HTML-/zoeksteekproef: [head88ccd8e](HOSTED-HEAD-88CCD8E.json), [Ready Preview](https://lumiscore-ie4befwtq-rgkgroeneveld-9102.vercel.app). Twaalf controles op twee werkelijke testboeken slagen; Preview-noindex blijft apart van het applicatiebeleid. Dit is geen volledige acceptatie van 400 boeken. CI en definitieve head staan in de actuele PR-beschrijving.

Eerdere headcontrole: [17dd4a3](HOSTED-HEAD-17DD4A3.json),[groeneCI](https://github.com/greenf88/lumiscore/actions/runs/46730192036),[ReadyPreview](https://lumiscore-apk0wsh8l-rgkgroeneveld-9102.vercel.app). Twee werkelijke boeken(NL/EN),6bron-HTMLcontroles met3UA’s en6titel-/auteur-/ISBN-zoekcontroles slagen. Geen herhaling van de eerder ongewijzigd bewezen20boeken. Deze12controles zijn een steekproef,geen400-acceptatie.

## Nieuwe redactionele controle

[EDITIECONTROLE-050.json](EDITIECONTROLE-050.json) bewaart de voor/na-waarden en bronhashes: paperback Familiegeheimen en De lichtende kamer,hardcover Boekanier des konings. Vijf oorspronkelijke Feist-publicatiejaren zijn afzonderlijk bevestigd via de officiële auteurssite; geen kopie van een Nederlandse editie-/herdrukdatum. De Nederlandse samenvatting van Boekanier vermijdt namen die in de vertaling anders zijn. Verkozen blijft terecht Marked/deel1; geen foutieve omzetting naar Chosen/deel3.

[EDITIECONTROLE-051.json](EDITIECONTROLE-051.json): exacte bindingen van Dandelion Wine(paperback) en De jacobsladder(hardcover) aanvullend bevestigd. [ALIASCONTROLE-051.json](ALIASCONTROLE-051.json): vier null-aliassen verwijderd; vroege validatie voorkomt ongeldige importplannen.

[BRONCONTROLE-052.json](BRONCONTROLE-052.json): primaire verhaalbronnen voor Geleende levens,De blinde fotograaf en De dader. Geen verwisseling van ebook en fysieke editie. Paperback De blinde fotograaf bevestigd;1997/1998conflict blijft open,datum nu onbekend. [COVERCONTROLE-017.json](COVERCONTROLE-017.json):40bronresponses/20boeken werkelijk gedecodeerd en bekeken;17bronbeelden bruikbaar,max85.497bytes. Lengtegraad(te klein),Fuzzie(onvoldoende detailresolutie)en De gelukkige klas(promotionele achterkant)blijven afgekeurd. Geen hostedclaim voor deze twintig.

[COAUTEURCONTROLE-053.json](COAUTEURCONTROLE-053.json): twaalf importdossiers gebruiken nu één geverifieerde primaire auteur met afzonderlijke coauteurs in de bestaande centrale voorziening. Acht nieuwe exacte ISBN-bindingen zijn lokaal getest voor zichtbare namen, zoeken en Book/Person-schema; vier bindingen waren al voorbereid. De fotograaf van Insjallah, mevrouw en het oorspronkelijke verhaalidee van A Monster Calls blijven met hun juiste rol zichtbaar in de samenvatting. Geen fictieve gecombineerde auteurrecords. Deze eerste14 lokale rolbeoordelingen betekenen geen hosted acceptatie of productie-import.

[AUTEURCONTROLE-055.json](AUTEURCONTROLE-055.json): acht aanvullende auteursroldossiers lokaal beoordeeld. Vier ontbrekende/verkeerde primaire bronidentiteiten zijn met uitgevers- en bibliotheekbewijs gecorrigeerd; onder andere Benjamin Hoff in plaats van Milne. Vijf aanvullende exacte ISBN-bindingen behouden alle coauteurs in tekst, zoeken en schema. Leighton en Bond worden met hun eigen bijdrage in de samenvatting genoemd. Geen gecombineerde fictieve auteurrecords. Drie auteursrolvragen blijven open; editie-, cover- en hostedvoorwaarden blijven apart. De voorbereide importpakketten004/005 zijn byte-identiek gebleven.

Broncovers018–021:79 boeken,158 responsebodies daadwerkelijk gemeten,gedecodeerd en visueel bekeken.70 bruikbare bronbeelden;9 nieuwe blokkades. Fenrir levert een binnenpagina,geen voorkaft. Acht andere detailbeelden zijn te klein. Maximaal96.554bytes; geen claim dat alle appvarianten of exacte drukken hiermee geaccepteerd zijn. Zie COVERCONTROLE-018.json t/m COVERCONTROLE-021.json.

[COVERCONTROLE-056.json](COVERCONTROLE-056.json): zes alternatieve bronresponses van twee exacte edities geladen, gedecodeerd en visueel beoordeeld. The Untethered Soul gebruikt nu een leesbare grotere broncover (333×500, 16.433 bytes), met kleinere kaartvariant. Fenrir blijft afgekeurd: ook het alternatief is een binnenpagina. Geen hosted- of rechtenclaim.

132reeksdossiers vereisen gerichte binding,geen automatische nieuwe indexeerbare hubs.62bestaande collecties/328koppelingen zijn read-only geïnventariseerd. Publicatievolgorde,verhaalchronologie,universum en uitgeversreeks blijven onderscheiden.50verschillende dossiers hebben nog editie-/drukonzekerheid;28 coverkwaliteitsvragen,2bronvragen en1bibliografisch identiteitssignaal blijven open. Blokkades kunnen overlappen.

De lokale SEO-projecties testen alle400 exactgekozen edities met het bestaande lifecyclebeleid,correcte entiteits-ID’s en broodkruimels. Dit is geen400HTTP-/browseracceptatie en geen Google-indexering. Broncoversproeven012–016 blijven herbruikbaar waarISBN en bronbinding ongewijzigd zijn; geen nieuwe rechtenverklaring of proxy.

## Herstel en vervolg

Uitsluitend TEST`hlvujbrmfdlrfxdjwsmb`; PROD`qvplwejffhjvxaypmjut`read-only. Sample003113eigenrijen en sample00129acties+2-rijigebronpatch staan nog optest. Officiële herstelbevestigingen verliepen zonder uitvoering. Bij nieuwe beschikbaarheidsbevestiging: actuele CAS/FK-vergelijking,exactgehashte restore met eerste volledige commitreceipt,teruglezing van uitgangsstaat. Voor001eerst de bronpatch herstellen,dan oorspronkelijke29. Stop bij later gewijzigde rijen of afhankelijkheden; geen gedeelde fixture-ouders,gebruikersdata of nummerreeksen wijzigen.

375boeken vereisen nog volledige hosted presentatie. Eerst resterende editie-/auteurs-/reeks-/covervragen afronden; gebruik de bestaande import-/receiptvoorziening voor volgende begrensde batches. Geen releaseakkoord gevraagd voor onvolledige acceptatie. Bewijs en hervatcheckpoint: `outputs/catalog-400-20261130/CHECKPOINT-056.json`. `sources/` ongewijzigd.
