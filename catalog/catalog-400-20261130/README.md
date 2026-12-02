# Catalogusuitbreiding: 200 NL + 200 andere EN Works

**Draft PR #167 — selectie en acceptatie in uitvoering. Geen productie-import of releaseakkoord.**

Bijgewerkt: 2 december 2026. Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR #166 blijft afzonderlijk. Monitors blijven uit; geen GSC- of socialhandeling.

| Onderdeel | Aantal | Betekenis |
|---|---:|---|
| Conceptselectie | 200 NL + 200 andere EN dossiers | Twee dubbele voorstellen vervangen; geen onderlinge matcherconflicten meer |
| Identiteit en oorspronkelijke tekst beoordeeld | 400 | Open editie-, rollen- en reeksbindingen blijven blokkades |
| Publieke bronvermelding beoordeeld | 398 | Twee concrete bronvragen open |
| Editie zonder vastgelegd bibliografisch conflict | 354 | Geen zelfstandige hosted acceptatie |
| Volledig op test geaccepteerd | 148/400 | 83 NL + 65 EN, inclusief gecommitteerd herstel |
| Hosted presentatie gecontroleerd | 159/400 | Elf aanvullende boeken wachten nog op gericht herstel |
| Productie-import / releasegoedkeuring | 0 | Alleen test uitgevoerd |

[ACCEPTATIE-STATUS.json](ACCEPTATIE-STATUS.json) bevat per boek titel, auteur, ISBN, taal, bron en resterende voorwaarden. De 252 overige boeken zijn niet volledig geaccepteerd. Blokkades overlappen.

De volledige read-only productievergelijking van 1 december 16:29:05 UTC vond nul exacte bron-Work-/ISBN-conflicten bij 10.465 Works, 11.321 edities en 5.770 auteurs. Dit is geen HTTP-steekproef en bewijst niet zelfstandig dat alle mogelijke titelvarianten ontbreken. Een latere productie-import vereist verse voorcontrole.

## Hosted bewijs en herstel

| Proef | Boeken | Acties | HTML / zoeken | Gemeten, gedecodeerde coverbodies | Grootste body | Herstel op test |
|---|---:|---:|---:|---:|---:|---|
| 001 | 5 | 29 + afzonderlijke bronpatch van 2 | 30 | 40 | 44.643 bytes | Geslaagd, patch eerst |
| 002 | 6 | 36 | 36 | 48 | 68.834 bytes | Geslaagd |
| 003 | 20 | 113 | 120 | 160 | 70.690 bytes | Geslaagd |
| 004 | 40 | 224 | 240 | 320 | 74.546 bytes | Geslaagd |
| 005 | 40 | 227 | 240 + 8 coauteur-/aliascontroles | 320 | 96.554 bytes | Geslaagd |
| 006 | 37 | 203 | 222 | 296 | 85.497 bytes | Geslaagd |

Iedere proef: eerste volledige commitreceipt bewaard, alle acties exact teruggelezen, herhaalimport nul, daarna uitsluitend eigen rijen hersteld met volledige rijvergelijking en controle op latere afhankelijkheden. Alle zes afgeronde proeven zijn nu terug op hun uitgangsstaat. Bestaande auteurs en Works zijn behouden. Geen accounts, ratings of voortgang gewijzigd. Normale nummering gebruikt; sequences niet teruggezet.

Alle 148 echte voorgestelde boeken zijn op kaart en detail in de hosted Preview bekeken; samenvatting en bron ook na herladen. Representatieve NL/EN-flows op 320 px en desktop, Paper/Ink, met zoeken en terugnavigatie. Viewporttests zijn geen fysieke telefoonproeven. Gesimuleerde Googlebot-UA's zijn geen echte Google-crawls.

Proeven 002/004/005/006 zijn uitgevoerd op applicatiehead `48df86f1f1c0823f99f9c689b77157d8ed078a40`: [groene CI](https://github.com/greenf88/lumiscore/actions/runs/46751759595), [Ready TEST Preview](https://lumiscore-7v95fe52a-rgkgroeneveld-9102.vercel.app), deployment `dpl_9nMvWs1X8JCWfGX32MWzA7pjJboV`. Latere bewijscommits wijzigen de applicatie niet; CI voor de uiteindelijke PR-head wordt afzonderlijk vermeld.

Zie [herstel van 001 en 003](HERSTELBEWIJS-058.json), [proef 002](HOSTED-PROEF002.json), [proef 004](HOSTED-PROEF004.json) en [proef 005](HOSTED-PROEF005.json). Historische bewijsbestanden blijven behouden; oude vermeldingen 'herstel open' zijn opgevolgd door deze gedateerde terugleesbewijzen.

SEO-controles omvatten oorspronkelijke HTML, canonical in de head, robots, taalalternatieven, één H1, Book/Person/WebPage en BreadcrumbList, en correcte test-sitemapselectie. Preview-headernoindex blijft afzonderlijk van het applicatiebeleid. Proef 004 bewees selectie via een verse cachekey; verversen van de gewone sitemap-URL is daar niet geclaimd. Bij proef 005 is ook de gewone sitemap na cacheverversing gecontroleerd: 40 juiste URL's, nul ongewenste andere taalvarianten.

[Proef 006](HOSTED-PROEF006.json): 37 boeken (26 NL / 11 EN), alle 203 acties teruggelezen, herhaalimport nul. Alle covers, volledige samenvattingen en bronnen bekeken. Herstel op 2 december 15:31:34 UTC: nul eigen rijen over; 15 bestaande auteurs en 27 Works behouden. Sitemapselectie bewezen met een verse query-cachekey; gewone sitemap-URL was nog gecachet en is niet als ververst afgetekend.

## Nieuwe redactionele controle

[EDITIECONTROLE-050.json](EDITIECONTROLE-050.json) bewaart de voor/na-waarden en bronhashes: paperback Familiegeheimen en De lichtende kamer,hardcover Boekanier des konings. Vijf oorspronkelijke Feist-publicatiejaren zijn afzonderlijk bevestigd via de officiële auteurssite; geen kopie van een Nederlandse editie-/herdrukdatum. De Nederlandse samenvatting van Boekanier vermijdt namen die in de vertaling anders zijn. Verkozen blijft terecht Marked/deel1; geen foutieve omzetting naar Chosen/deel3.

[EDITIECONTROLE-051.json](EDITIECONTROLE-051.json): exacte bindingen van Dandelion Wine(paperback) en De jacobsladder(hardcover) aanvullend bevestigd. [ALIASCONTROLE-051.json](ALIASCONTROLE-051.json): vier null-aliassen verwijderd; vroege validatie voorkomt ongeldige importplannen.

[BRONCONTROLE-052.json](BRONCONTROLE-052.json): primaire verhaalbronnen voor Geleende levens,De blinde fotograaf en De dader. Geen verwisseling van ebook en fysieke editie. Paperback De blinde fotograaf bevestigd;1997/1998conflict blijft open,datum nu onbekend. [COVERCONTROLE-017.json](COVERCONTROLE-017.json):40bronresponses/20boeken werkelijk gedecodeerd en bekeken;17bronbeelden bruikbaar,max85.497bytes. Lengtegraad(te klein),Fuzzie(onvoldoende detailresolutie)en De gelukkige klas(promotionele achterkant)blijven afgekeurd. Geen hostedclaim voor deze twintig.

[COAUTEURCONTROLE-053.json](COAUTEURCONTROLE-053.json): twaalf importdossiers gebruiken nu één geverifieerde primaire auteur met afzonderlijke coauteurs in de bestaande centrale voorziening. Acht nieuwe exacte ISBN-bindingen zijn lokaal getest voor zichtbare namen, zoeken en Book/Person-schema; vier bindingen waren al voorbereid. De fotograaf van Insjallah, mevrouw en het oorspronkelijke verhaalidee van A Monster Calls blijven met hun juiste rol zichtbaar in de samenvatting. Geen fictieve gecombineerde auteurrecords. Deze eerste14 lokale rolbeoordelingen betekenen geen hosted acceptatie of productie-import.

[AUTEURCONTROLE-055.json](AUTEURCONTROLE-055.json): acht aanvullende auteursroldossiers lokaal beoordeeld. Vier ontbrekende/verkeerde primaire bronidentiteiten zijn met uitgevers- en bibliotheekbewijs gecorrigeerd; onder andere Benjamin Hoff in plaats van Milne. Vijf aanvullende exacte ISBN-bindingen behouden alle coauteurs in tekst, zoeken en schema. Leighton en Bond worden met hun eigen bijdrage in de samenvatting genoemd. Geen gecombineerde fictieve auteurrecords. Drie auteursrolvragen blijven open; editie-, cover- en hostedvoorwaarden blijven apart. De voorbereide importpakketten004/005 zijn byte-identiek gebleven.

Broncovers018–021:79 boeken,158 responsebodies daadwerkelijk gemeten,gedecodeerd en visueel bekeken.70 bruikbare bronbeelden;9 nieuwe blokkades. Fenrir levert een binnenpagina,geen voorkaft. Acht andere detailbeelden zijn te klein. Maximaal96.554bytes; geen claim dat alle appvarianten of exacte drukken hiermee geaccepteerd zijn. Zie COVERCONTROLE-018.json t/m COVERCONTROLE-021.json.

[COVERCONTROLE-056.json](COVERCONTROLE-056.json): zes alternatieve bronresponses van twee exacte edities geladen, gedecodeerd en visueel beoordeeld. The Untethered Soul gebruikt nu een leesbare grotere broncover (333×500, 16.433 bytes), met kleinere kaartvariant. Fenrir blijft afgekeurd: ook het alternatief is een binnenpagina. Geen hosted- of rechtenclaim.

132 reeksdossiers vereisen gerichte binding, geen automatische nieuwe indexeerbare hubs. 62 bestaande collecties/328 koppelingen zijn read-only geïnventariseerd. Publicatievolgorde, verhaalchronologie, universum en uitgeversreeks blijven onderscheiden. Na de nieuwste selectie blijven 46 editie-/drukconflicten, 15 aanvullende editiebevestigingen, 28 coverkwaliteitsvragen en twee bronvragen open. Het ene brede bibliografische titelconflict is met exacte editie- en deelbewijzen opgelost; de reeksbinding blijft afzonderlijk open. Blokkades kunnen overlappen.

De lokale SEO-projecties testen alle400 exactgekozen edities met het bestaande lifecyclebeleid,correcte entiteits-ID’s en broodkruimels. Dit is geen400HTTP-/browseracceptatie en geen Google-indexering. Broncoversproeven012–016 blijven herbruikbaar waarISBN en bronbinding ongewijzigd zijn; geen nieuwe rechtenverklaring of proxy.

## Herstel en vervolg

Alleen testproject `hlvujbrmfdlrfxdjwsmb`. Productie `qvplwejffhjvxaypmjut` blijft read-only. Gebruik alleen de gehashte restore met het eerste volledige commitreceipt; stop bij latere wijzigingen of nieuwe afhankelijkheden. Geen gedeelde fixture-ouders of gebruikersgegevens opruimen.

Proef 007: 63 acties teruggelezen; herhaalimport nul. 66 HTML-/zoekcontroles, elf echte kaart/detailcovers en 88 gedecodeerde responsebodies geslaagd (maximaal 47.941 bytes). Gewone sitemap-URLs bevatten alle elf juiste bestemmingen en geen verkeerde taalvariant. NL/EN, Paper/Ink, 320 px en desktop gecontroleerd. De officiële herstelbevestiging verliep zonder uitvoering; **63 eigen proefrijen blijven op test totdat gericht herstel is bevestigd**. Dit is geen volledige acceptatie. Negen kandidaten uit de eerste selectie blijven buiten deze proef wegens ontbrekende of dubbelzinnige gedeelde TEST-auteursidentiteit. Werk de overige editie-, reeks-, auteurs-, bron- en covervragen afzonderlijk af. Niet alle 400 zijn releaseklaar. [Hervatcheckpoint](CHECKPOINT-059.json). `sources/` is ongewijzigd.

[IDENTITEITSCONTROLE-059.json](IDENTITEITSCONTROLE-059.json): De Griezelbus 2 is met het primaire colofon van ISBN 9789025872243 onderscheiden van bestaand Work 1131 (deel 7, ISBN 9789025852511). Een nieuwe exacte, brongebonden guard weigert onder meer ontbrekende edities, ISBN-collisies en catalogusdrift. Geen wijziging aan Work 1131, geen automatische reeksgoedkeuring.

[EDITIECONTROLE-060.json](EDITIECONTROLE-060.json): de volledige paperback *Pier en oceaan* (9789025440930) is bevestigd met ISBN-registratie, een exact boekhandelsrecord van 816 pagina's en visueel vergeleken voor-/achterkant met barcode. Geen twee afzonderlijke Works voor de oorspronkelijke twee delen. Bij *De overkant van de rivier* (9789023418733) is paperback bevestigd; drukdatum en cover blijven open. Daarmee blijven 49 editieconflicten en 15 aanvullende editiebevestigingen over. Dit levert geen extra hosted acceptatie op. Nieuwste [hervatcheckpoint](CHECKPOINT-060.json).

## Aanvullende identiteitscontrole en proef 008

[IDENTITEITSCONTROLE-061.json](IDENTITEITSCONTROLE-061.json) legt twee dubbele voorstellen vast die verschillende bron-Work-ID's hadden: *Insjallah, mevrouw* met hetzelfde ISBN en een latere druk van *Gekaapt!*. Alleen de nog niet geïmporteerde voorstellen zijn geblokkeerd; de eerder hosted gecontroleerde tegenhangers blijven behouden. De importvoorbereiding vergelijkt nu ook onderlinge ISBN's en titel-/auteuridentiteiten. Verschillende vrije reviewlabels zijn geen bewijs van verschillende Works. De 154 bestaande auteursbindingen in proefpakketten 002–007 zijn ongewijzigd.

De eerste vervanging is inhoudelijk voorbereid: [*Overdag bang en ’s avonds dronken*, Sylvia Witteman](VERVANGING-061.json), Nederlandse paperback ISBN 9789038809564. Bibliotheek, uitgever en gedateerde Bestseller 60-bron onderscheiden deze columnbundel; verse read-only productiecontrole vond geen bestaand record. De nieuw geschreven samenvatting gebruikt bronvermelding. De twee broncovers zijn gedecodeerd en bekeken (15.854 en 34.622 bytes), maar nog niet in de app geaccepteerd. Directe winkelresponses met 403/429 zijn als beperking vastgelegd; geïndexeerde bibliografische records zijn daarvan afzonderlijk beschreven. Het eerste Work-jaar blijft onbekend.

De tweede vervanging is [*Het dovemansorendieet*, Maarten ’t Hart](VERVANGING-062.json), Nederlandse paperback ISBN 9789029586122. Actuele uitgevers- en ISBN-register-HTML bevestigen inhoud en exacte editie van 8 januari 2013. De broncovers (17.525 en 45.771 bytes) zijn gedecodeerd en visueel vergeleken met de geregistreerde paperbackcover. De samenvatting beschrijft het betoog van de auteur zonder diens gezondheidsclaims als bewezen advies over te nemen. Categorie voeding/non-fictie en bestaande uitsluiting uit automatische smaaktestkaarten blijven behouden. Verse read-only vergelijking met ISBN's, bronidentiteit, titels, aliassen en de dertien bestaande auteurswerken vond geen match. Geen hosted acceptatie of productie-import.

[LOKALE-PROEF-008.json](LOKALE-PROEF-008.json): veertien andere boeken (12 NL, 2 EN), 76 voorbereide acties. Lokale terugleescontrole, herhaalimport nul, gecommitteerd herstel, herhaald herstel en blokkering bij gewijzigde rijen/afhankelijkheden geslaagd. Nog niet hosted geïmporteerd. De proef behoudt gedeelde TEST-auteurs; ontbrekende/dubbelzinnige auteursautoriteiten en afhankelijkheid van eigen proef-007-rijen zijn uitgesloten. Voor uitvoering opnieuw controleren op drift.

618 gerichte lokale tests slagen, inclusief SEO-/Breadcrumb-projecties van de actuele selectie. Typecheck en lint slagen (12 bestaande waarschuwingen, nul fouten). De brede lokale testset telde 4.300 tests: 4.274 geslaagd, 22 overgeslagen en vier fouten door CRLF in bestaande gehashte checkoutbestanden. Herstel naar de ongewijzigde Git-blobbytes maakte alle vier gerichte herhalingen groen; geen hashes, migraties of testverwachtingen afgezwakt. Dit is geen claim van één volledig groene run of van groene CI op de uiteindelijke PR-head. Alle applicatiebestanden zijn ongewijzigd ten opzichte van de geteste applicatiehead. Actueel [hervatcheckpoint](CHECKPOINT-063.json); 148 volledig geaccepteerd, 159 met hosted presentatiebewijs, 63 eigen proef-007-rijen nog op test. Geen productie- of `sources/`-wijzigingen.

[EDITIECONTROLE-063.json](EDITIECONTROLE-063.json): de uitgevers bevestigen de exacte paperbacks van *Hersenen willen lezen* (9789025313357, 20 mei 2021) en *Nog net niet dood* (9789062225545, 15 juli 2025). De vier geselecteerde broncoverbodies zijn gemeten, gedecodeerd en visueel vergeleken met de ISBN-gebonden uitgeversbeelden; maximaal 60.170 bytes. Beide editieconflicten zijn opgelost zonder ISBN, tekst, taal of coverbron te veranderen. De acht appvarianten, zoekflow en het hosted herstel zijn hiermee nog niet bewezen. Geen uitgeversbeelden toegevoegd aan de app of nieuwe hergebruikrechten verondersteld.
