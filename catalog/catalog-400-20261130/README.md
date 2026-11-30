# Catalogusuitbreiding: werkpakket 200 NL + 200 andere EN Works

**Werk in uitvoering. Geen releaseadvies en geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 en diens productie-installatie staan hier los van.

De cumulatieve lokale onderzoeksregistratie bevat 5.756 kandidaten. ISBN- en auteursgegevens zijn beschikbaar voor een werkvoorraad van 684 NL- en 375 EN-kandidaten. Een ontbrekende match is geen goedkeuring voor een nieuw Work. Negentien aanvullende bibliografische identiteitsignalen zijn apart gemarkeerd; dubbelen binnen de kandidaten worden ook gecontroleerd.

Er zijn 25 Nederlandse en 20 Engelse oorspronkelijke samenvattingsconcepten voorbereid. Daarvan worden 21 bestaande Nederlandse concepten met bronverwijzing hergebruikt. Deze aantallen zijn **geen aantallen volledig goedgekeurde of hosted geaccepteerde boeken**. Nederlandse/Vlaamse auteurs krijgen afzonderlijke aandacht; onder meer Dorrestein, Taveirne, Hulst en Brouwers zijn onderzocht.

## Eerste geïsoleerde presentatieproef

Vijf echte voorgestelde boeken, uitsluitend op testproject `hlvujbrmfdlrfxdjwsmb`:

| Boek | Taal | ISBN | Test-Work-ID |
|---|---|---|---|
| Ik ben blij dat mijn moeder dood is — Jennette McCurdy | NL | 9789000387823 | 8800348 |
| Het puttertje — Donna Tartt | NL | 9789023484912 | 8800349 |
| On Earth We're Briefly Gorgeous — Ocean Vuong | EN | 9780525562023 | 8800350 |
| The Joy Luck Club — Amy Tan | EN | 9780143124849 | 8800351 |
| Beach Read — Emily Henry | EN | 9780241989524 | 8800352 |

Dit zijn normaal toegewezen **test-ID's**. Ze worden niet overgenomen als productie-ID's.

Werkelijk uitgevoerd: gecommitteerde testimport van 29 acties, volledige teruglezing 29/29 gelijk en herhaalimport nul wijzigingen. Het eerste volledige hosted receipt is apart bewaard. Lokale PostgreSQL-proef met exact deze bibliografische en inhoudelijke records bewees ook gecommitteerd herstel en herhaald herstel. Hosted presentatie en hosted herstel zijn nog niet als geslaagd geregistreerd.

## Bron- en identiteitszorg

- Onafhankelijke exacte editiegegevens staan in `primary-edition-facts.json`; synopsis- en editiebronnen worden onderscheiden. Een ebookpagina bewijst niet de gekozen hardcover.
- Extra OL-creatornamen bij McCurdy, Tartt en Tan zijn niet automatisch auteurs. De publisher van Tan vermeldt Jessica Hische als illustrator/ontwerper.
- Een geldige 13-cijferige ISBN stond bij Beach Read in het provider-veld `isbn_10`. De voorbereiding normaliseert dat naar `isbn_13` en laat een onbekende ISBN-10 leeg.
- Originele Work-jaren worden niet uit een willekeurige herdrukdatum afgeleid. Onbekend blijft onbekend.
- Een tegenstrijdige auteursverwijzing bij een Henk van Straten-bron blijft afzonderlijk aangehouden.
- De hergebruikte officiële bibliografische dumps zijn tegen hun vaste checksums gecontroleerd; er is geen nieuwe bulkdownload gestart. `sources/` blijft ongewijzigd.

## Covers en rechten

De bestaande Open Library-presentatie wordt hergebruikt. Zes verschillende broncovers zijn visueel gecontroleerd; gedownloade varianten zijn werkelijk gedecodeerd. Enkele beelden worden door Open Library via twee officiële archiefhops geleverd. Het lokale onderzoeksprogramma volgt uitsluitend dezelfde cover-ID/variant in hetzelfde zipbestand, met maximaal drie hops en 300.000 responsebodybytes.

Dit onderzoeksprogramma is **geen applicatieproxy, nieuwe cache of structurele productielimiet**. Bronbeelden en lokale kopieën zijn geen bewijs dat alle browseroptimizer-varianten voldoen; dat wordt op de echte Preview per boek gecontroleerd. Publieke cover-URL's blijven naar de bestaande voorziening wijzen. Er wordt geen nieuw recht op duurzame republicatie verondersteld. PR99 blijft afzonderlijk.

## Import en SEO

De bestaande receipt-importer is beperkt uitgebreid met `work_catalog_categories` en `catalog_work_title_aliases`. Volledige samengestelde sleutels zijn verplicht. Geen nieuwe tabellen, rechten, account- of scorewijzigingen. Locks, volledige rijvergelijking, eerste-commit-receipt en herstelweigering bij latere wijzigingen/afhankelijkheden blijven gelden. Gedeelde categorie-definities worden niet gewijzigd.

De bestaande centrale editie-, lifecycle-, sitemap- en schemacode blijft de bron. Lokale regressieproeven gebruiken echte onderzochte titels en ISBN's om te controleren op taalgeschiktheid, stabiele Work/edition/Person/WebPage-ID's, afwezige verzonnen ratings, enkelvoudige taalvarianten en overeenkomstige BreadcrumbList-posities en bestemmingen. Dit is geen Google-crawl of hosted HTTP-bewijs.

## Hervatten en vrijgave

Het actuele cumulatieve bewijs staat lokaal onder `outputs/catalog-400-20261130/`, inclusief `RESUME.txt`, `dossiers-review.json`, bronhashes, fouten, coverresponsen en `test-sample-001/FIRST-HOSTED-COMMIT-RECEIPT.json`.

Vervolg: eerste vijf werkelijk hosted controleren, gericht gecommitteerd herstel bewijzen, overige kandidaten verder inhoudelijk beoordelen en vervangen waar nodig. Pas na volledige acceptatie: 200 NL + 200 verschillende EN, exacte manifests/hashes, groene definitieve CI en releaseadvies. Geen productie-import, merge of publicatie in deze opdracht.
