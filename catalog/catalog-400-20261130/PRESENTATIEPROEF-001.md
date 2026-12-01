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
- Mobiele viewport van 320 pixels: juiste vijf detailcovers visueel gezien na lading, met positieve natuurlijke afmetingen; geen horizontale overflow in de gecontroleerde toestand. Alle vijf echte kaarten zijn ook geladen en visueel bekeken. NL/EN, Paper/Ink, doorklik, herladen en terugnavigatie representatief gecontroleerd, niet iedere mogelijke combinatie. Dit is geen fysieke telefoonproef.
- 40/40 coverresponses gemeten: zes aangeboden optimizerbreedtes per editie, de rechtstreekse M-kaartvariant en de L-bron die de echte kaart-srcset voor 2x-schermen aanbiedt. De eerste 35 optimizer/M-metingen hadden een maximum van 18.513 bytes. De aanvullende vijf 2x/origineelmetingen geven een totaalmaximum van **44.643 bytes**. Dit is bewijs voor deze vijf edities en deze responsevarianten, geen structurele garantie voor alle toekomstige externe covers. De identiteit is afzonderlijk visueel onderzocht.
- Op de opvolgende Ready Preview `dpl_8kD9X9DioruYcW6arXDoebDBuLDd` / commit `6d881e38cb7201e854b75a1dc228f3200e605382` zijn de overige kaarten en navigatie gecontroleerd. De gewijzigde bestanden sinds de eerste Preview betreffen uitsluitend onderzoek/documentatie/importvoorbereiding; applicatiecode is gelijk. Werkelijke test-XML telt 1.513 NL- en 710 EN-boekroutes. Alle vijf proefboeken staan uitsluitend in hun bedoelde taalsitemap. De vijf andere taalroutes geven 200/noindex-follow zonder canonical, hreflang of Book-schema. Dit zijn testcatalogusaantallen, geen productieaantallen.

Lokale volledige receipts, oorspronkelijke HTML, bron- en bytebewijzen staan onder `outputs/catalog-400-20261130/`. Tokens staan daar niet in.

## Gevonden correcties

De aanvankelijk gekozen officiële retailbron voor The Joy Luck Club bevatte een ISBN-queryparameter die het bestaande bronbeleid niet toestaat. De goedgekeurde tekst werd daardoor niet geselecteerd. Een onafhankelijk geverifieerde queryvrije officiële productpagina van **dezelfde ISBN-editie** is op uitsluitend de twee eigen presentatieproefrijen toegepast, met volledige voor/na-receipt en replay nul. De bronvalidator is niet versoepeld. De oorspronkelijke bron blijft als bewijs bewaard. Herstelvolgorde: eerst deze bronpatch herstellen met zijn eerste receipt, daarna de oorspronkelijke 29 acties herstellen met hun eerste receipt.

De HTML-checker voor Het puttertje telde het native ‘Lees meer’-bedieningselement ten onrechte als onderbreking van de samenvatting. De checker negeert uitsluitend die bedieningstekst en controleert nog steeds de volledige inhoud buiten scripts en een echte bronanchor.

De eerste CI op `8323c0` faalde op twee bestaande byte-identieke renderercontracten. De uitbreiding is beperkt tot plannen die werkelijk de categorie-/aliasrelaties gebruiken. De daaropvolgende CI op `6d881e38cb7201e854b75a1dc228f3200e605382` slaagt: [run 46593365616](https://github.com/greenf88/lumiscore/actions/runs/46593365616). De nu uitgebreide lokale selectie van 69 gerichte import-, bron-, identiteit- en SEO-regressietests slaagt ook. Een nieuwe commit vereist eigen CI; de oudere mislukte CI wordt niet groen genoemd. Samengestelde auteursnamen worden niet als één geldige Person geaccepteerd: onopgeloste rollen blokkeren de betreffende dossiers.

## Open herstel en volledige cohort

De officiële Supabase-bevestiging voor het schema-onafhankelijke rijherstel verliep zonder uitvoering. Readback bevestigt dat de bronpatch en de vijf proefboeken nog bestaan. Een read-only voorcontrole vond nul betrokken ratings, leesstatussen, revisies, snapshots, coverresolutions en smaaktestinventarisrijen; het herstel controleert bovendien alle inkomende FK's en volledige rijwaarden opnieuw binnen de transactie. Geen bewijslast is omzeild en er is geen globale cleanup uitgevoerd. Lokaal gecommitteerd herstel is bewezen; hosted gecommitteerd herstel blijft **open**.

De inhoudelijke voorbereiding is inmiddels uitgebreid tot 133 NL- en 141 EN-samenvattingsconcepten, met aanvullende kandidaten in het bronregister en 205 afzonderlijke editiebronrecords. Dat zijn geen 274 goedgekeurde boeken. De gevraagde definitieve 200 NL + 200 andere EN Works zijn nog niet geleverd. Goedgekeurd voor release: **0 NL / 0 EN**.

CI op checkpoint `057b12686954834613b1ff850442ed60771d925f` slaagt volledig: 3.828 unitchecks geslaagd, 22 overgeslagen en nul mislukkingen, plus Auth/SSR/Browse, typecheck, lint, build en secretscan. [CI 46601170168](https://github.com/greenf88/lumiscore/actions/runs/46601170168). De beschermde exacte-head Preview `https://lumiscore-a90e2nxx5-rgkgroeneveld-9102.vercel.app` is Ready; de twee nieuwe oorspronkelijke-HTML-steekproeven voor NL8800348 en EN8800351 slagen. De applicatiecode is sinds de eerdere 30 HTML-/zoekcontroles en 40 beeldresponses ongewijzigd. Nieuwere onderzoekscommits vereisen eigen CI; dit bewijs is geen acceptatie van de overige conceptboeken.

GEO wordt behandeld als goede ontsluitbare inhoud: juiste Work-/editie-/auteursidentiteit, traceerbare bronnen, oorspronkelijke tekst in server-HTML, gewone interne links en overeenstemmende structured data. Dit bewijst geen opname of aanbeveling door een zoekmachine of AI-dienst. Geen nieuwe llms.txt, filterindexatie of parallelle schema-generator.
