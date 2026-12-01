# Eerste presentatieproef — geen vrijgave van 400 boeken

Onderzoek op 30 november / 1 december 2026. Productie is uitsluitend gelezen.

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. De geteste beschermde Preview op applicatiecommit `8323c02fdfe2bc0566cf64621705b9621b8abf81` is [hier beschikbaar](https://lumiscore-ng3fhq1dy-rgkgroeneveld-9102.vercel.app). Deze gebruikt uitsluitend testproject `hlvujbrmfdlrfxdjwsmb`. De onderzoeksscripts en importgenerator wijzigen geen runtime-taal-, score- of selectiebeleid.

## Werkelijke testdata

| Boek | Taal | TEST Work-ID | ISBN |
|---|---|---:|---|
| Ik ben blij dat mijn moeder dood is — Jennette McCurdy | NL | 8800348 | 9789000387823 |
| Het puttertje — Donna Tartt | NL | 8800349 | 9789023484912 |
| On Earth We're Briefly Gorgeous — Ocean Vuong | EN | 8800350 | 9780525562023 |
| The Joy Luck Club — Amy Tan | EN | 8800351 | 9780143124849 |
| Beach Read — Emily Henry | EN | 8800352 | 9780241989524 |

Deze IDs zijn door de testdatabase toegekend en zijn geen productie-IDs. De eerste import bevatte 29 gecommitteerde acties: vijf Works, vijf edities, vijf brongebonden oorspronkelijke samenvattingen, vijf coverbindings, vijf bestaande categorieverbindingen, twee titelaliassen en twee nieuwe auteurs. Drie bestaande auteurs zijn hergebruikt met exacte uitgangswaarden. Alle 29 rijen zijn teruggelezen; herhaalimport gaf nul wijzigingen. Er zijn geen accounts, beoordelingen of voortgang aangemaakt.

## Aangetoonde presentatie

- 15/15 oorspronkelijke HTML-responses: vijf echte boekpagina's, elk met desktop-, mobiele en gesimuleerde Googlebot-UA. HTTP 200, juiste titel/auteur, volledige eigen tekst buiten scripts, echte bronlink, één H1 en één absolute self-canonical in een geldige head.
- 15/15 echte zoekresponses: titel, auteur en ISBN vinden het eigen proefboek.
- Applicatiebeleid: index/follow voor de geïmporteerde taal; geen verzonnen hreflang voor een niet-geïmporteerde vertaling. Preview-header-noindex is afzonderlijk gecontroleerd en blijft actief.
- Book/edition-schema bindt dezelfde titel, taal en ISBN; BreadcrumbList heeft drie posities en het juiste boekdoel. Geen fictieve AggregateRating.
- Mobiele viewport van 320 pixels: juiste vijf detailcovers visueel gezien na lading, met positieve natuurlijke afmetingen; geen horizontale overflow in de gecontroleerde toestand. NL/EN, Paper/Ink, doorklik, herladen en terugnavigatie representatief gecontroleerd. Dit is geen fysieke telefoonproef. Niet iedere combinatie of alle vijf kaarten is al visueel geaccepteerd.
- 35/35 coverresponses gemeten: zes aangeboden optimizerbreedtes per editie en de rechtstreekse gecontroleerde M-kaartvariant. Alle werkelijk gelezen bodies waren maximaal 18.513 bytes. Dit is bewijs voor deze vijf edities en deze responsevarianten, geen structurele garantie voor alle toekomstige externe covers. De identiteit is afzonderlijk visueel onderzocht.

Lokale volledige receipts, oorspronkelijke HTML, bron- en bytebewijzen staan onder `outputs/catalog-400-20261130/`. Tokens staan daar niet in.

## Gevonden correcties

De aanvankelijk gekozen officiële retailbron voor The Joy Luck Club bevatte een ISBN-queryparameter die het bestaande bronbeleid niet toestaat. De goedgekeurde tekst werd daardoor niet geselecteerd. Een onafhankelijk geverifieerde queryvrije officiële productpagina van **dezelfde ISBN-editie** is op uitsluitend de twee eigen presentatieproefrijen toegepast, met volledige voor/na-receipt en replay nul. De bronvalidator is niet versoepeld. De oorspronkelijke bron blijft als bewijs bewaard. Herstelvolgorde: eerst deze bronpatch herstellen met zijn eerste receipt, daarna de oorspronkelijke 29 acties herstellen met hun eerste receipt.

De HTML-checker voor Het puttertje telde het native ‘Lees meer’-bedieningselement ten onrechte als onderbreking van de samenvatting. De checker negeert uitsluitend die bedieningstekst en controleert nog steeds de volledige inhoud buiten scripts en een echte bronanchor.

De eerste CI op `8323c0` faalde op twee bestaande byte-identieke renderercontracten. De uitbreiding is nu beperkt tot plannen die werkelijk de categorie-/aliasrelaties gebruiken. De vijf gerichte import-/compatibiliteitstests en alle 32 gerichte catalogus-/SEO-tests slagen lokaal. Een nieuwe definitieve CI-head is vereist; de mislukte CI wordt niet groen genoemd.

## Open herstel en volledige cohort

De officiële Supabase-bevestiging voor het schema-onafhankelijke rijherstel verliep zonder uitvoering. Readback bevestigt dat de bronpatch en de vijf proefboeken nog bestaan. Een read-only voorcontrole vond nul betrokken ratings, leesstatussen, revisies, snapshots, coverresolutions en smaaktestinventarisrijen; het herstel controleert bovendien alle inkomende FK's en volledige rijwaarden opnieuw binnen de transactie. Geen bewijslast is omzeild en er is geen globale cleanup uitgevoerd. Lokaal gecommitteerd herstel is bewezen; hosted gecommitteerd herstel blijft **open**.

Er zijn 25 NL- en 20 EN-samenvattingsconcepten, met aanvullende kandidaten in het bronregister. Dat zijn geen 45 goedgekeurde boeken. De gevraagde definitieve 200 NL + 200 andere EN Works zijn nog niet geleverd. Goedgekeurd voor release: **0 NL / 0 EN**.

GEO wordt behandeld als goede ontsluitbare inhoud: juiste Work-/editie-/auteursidentiteit, traceerbare bronnen, oorspronkelijke tekst in server-HTML, gewone interne links en overeenstemmende structured data. Dit bewijst geen opname of aanbeveling door een zoekmachine of AI-dienst. Geen nieuwe llms.txt, filterindexatie of parallelle schema-generator.
