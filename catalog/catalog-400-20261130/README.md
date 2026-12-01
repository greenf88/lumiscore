# Catalogusuitbreiding: werkpakket 200 NL + 200 andere EN Works

**Werk in uitvoering. Geen releaseadvies en geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 en diens productie-installatie staan hier los van.

De cumulatieve lokale onderzoeksregistratie bevat 5.756 kandidaten. ISBN- en auteursgegevens zijn beschikbaar voor een werkvoorraad van 684 NL- en 375 EN-kandidaten. Een ontbrekende match is geen goedkeuring voor een nieuw Work. Negentien aanvullende bibliografische identiteitsignalen zijn apart gemarkeerd; dubbelen binnen de kandidaten worden ook gecontroleerd.

Er zijn 52 Nederlandse en 63 Engelse oorspronkelijke samenvattingsconcepten voorbereid: 115 verschillende kandidaatdossiers. Daarvan worden 21 bestaande Nederlandse concepten met bronverwijzing hergebruikt, waarbij latere bron- en auteursrolcorrecties voorrang krijgen. Veertig dossiers hebben aanvullende onafhankelijke editiegegevens; ook daar kunnen druk-, rol- of covervragen openstaan. Deze aantallen zijn **geen aantallen volledig goedgekeurde of hosted geaccepteerde boeken**. Nederlandse/Vlaamse auteurs krijgen afzonderlijke aandacht; onder meer Dorrestein, Taveirne, Hulst, Brouwers, Deen, Goldewijk, Scherder, Waterdrinker, Beckman, Van Loon, Brijs, Bervoets, Roemer, Koubaa en Februari zijn onderzocht.

De volledige beschikbare KB-vergelijking voor de 684 NL-kandidaten bevestigt bij 332 een Nederlandstalig exact-ISBN-record. Bij 351 ontbreekt zo'n record; dit blijft onbekend en is geen afwijzing. Eén vermeende NL-editie (Quatuor, ISBN 9782330057961) is volgens KB Frans en blijft buiten de goedgekeurde NL-selectie totdat een echte passende editie is bewezen. Deze telling betreft bibliografische selectie, geen HTTP-steekproef en geen import.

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

Werkelijk uitgevoerd: gecommitteerde testimport van 29 acties, volledige teruglezing 29/29 gelijk en herhaalimport nul wijzigingen. Het eerste volledige hosted receipt is apart bewaard. Een bronlinkcorrectie op twee eigen proefrijen heeft een eigen eerste receipt en replay nul. Lokale PostgreSQL-proef bewees gecommitteerd herstel en herhaald herstel. De 30 hosted HTML-/zoekcontroles slagen; alle vijf kaart- en detailcovers zijn werkelijk gezien. Alle 40 aangeboden beeldresponses (zes optimizerbreedtes, M 1x en L 2x/origineel per boek) blijven binnen 300.000 bytes; maximum 44.643 bytes. De twee werkelijke test-sitemaps en vijf uitgesloten taalvarianten slagen ook. Hosted herstel blijft open. Zie [het precieze proefverslag](PRESENTATIEPROEF-001.md).

## Bron- en identiteitszorg

- Onafhankelijke exacte editiegegevens staan in `primary-edition-facts.json`; synopsis- en editiebronnen worden onderscheiden. Een ebookpagina bewijst niet de gekozen hardcover.
- Extra OL-creatornamen bij McCurdy, Tartt en Tan zijn niet automatisch auteurs. De publisher van Tan vermeldt Jessica Hische als illustrator/ontwerper.
- Een geldige 13-cijferige ISBN stond bij Beach Read in het provider-veld `isbn_10`. De voorbereiding normaliseert dat naar `isbn_13` en laat een onbekende ISBN-10 leeg.
- Hersenen willen lezen heeft meerdere verschillende ISBN's in één providerrecord. De voorbereiding koppelt alleen een werkelijk equivalente ISBN-10 aan de gekozen ISBN-13; de exacte omslagdruk blijft aangehouden. Een geldige checksum lost een editieconflict niet op.
- Gecontroleerde bronlinks moeten door het bestaande presentatiebeleid worden geaccepteerd. The Joy Luck Club gebruikt nu de onafhankelijk geverifieerde queryvrije officiële productpagina van dezelfde editie; de bronvalidator is niet versoepeld.
- Taalkracht is een geredigeerde bundel. Redacteuren, inleiders en bijdragers worden niet zonder rolcontrole tot één auteur of gelijkwaardige coauteurs gemaakt. Ook de onvolledige providercredit voor The Millionaire Next Door blijft aangehouden.
- Originele Work-jaren worden niet uit een willekeurige herdrukdatum afgeleid. Onbekend blijft onbekend.
- Een tegenstrijdige auteursverwijzing bij een Henk van Straten-bron blijft afzonderlijk aangehouden.
- The Tao of Pooh blijkt van Benjamin Hoff, terwijl het kandidaatrecord A.A. Milne noemt. Modern Romance mist Aziz Ansari en Factfulness vereist drie auteurs. Deze dossiers zijn herkenbaar aangehouden; de bestaande auteursrollen en identiteit worden niet automatisch overschreven.
- De geselecteerde Captain Underpants-ISBN hoort volgens Scholastic bij een paperback, ondanks het providerlabel hardcover. De editievoorbereiding kiest uitsluitend het beoordeelde ISBN, ook wanneer een record meerdere ISBN's bevat. Bewust onbekende drukdatums blijven leeg. De duplicatecontrole wordt na broncorrecties opnieuw met dezelfde centrale matcher uitgevoerd.
- De hergebruikte officiële bibliografische dumps zijn tegen hun vaste checksums gecontroleerd; er is geen nieuwe bulkdownload gestart. `sources/` blijft ongewijzigd.

## Covers en rechten

De bestaande Open Library-presentatie wordt hergebruikt. Zes verschillende broncovers zijn visueel gecontroleerd; gedownloade varianten zijn werkelijk gedecodeerd. Enkele beelden worden door Open Library via twee officiële archiefhops geleverd. Het lokale onderzoeksprogramma volgt uitsluitend dezelfde cover-ID/variant in hetzelfde zipbestand, met maximaal drie hops en 300.000 responsebodybytes.

Dit onderzoeksprogramma is **geen applicatieproxy, nieuwe cache of structurele productielimiet**. Bronbeelden en lokale kopieën zijn geen bewijs dat alle browseroptimizer-varianten voldoen; dat wordt op de echte Preview per boek gecontroleerd. Publieke cover-URL's blijven naar de bestaande voorziening wijzen. Er wordt geen nieuw recht op duurzame republicatie verondersteld. PR99 blijft afzonderlijk.

Een aanvullende lokale bronproef controleerde acht extra kandidaatcovers: zestien M/L-responses werkelijk gedecodeerd, maximaal 84.843 bytes. Twee scans hebben een barcode of winkelsticker en blijven apart voor een betere coverkeuze. Deze proef is geen hosted acceptatie en vervangt de browservariantcontrole niet.

## Import en SEO

De bestaande receipt-importer is beperkt uitgebreid met `work_catalog_categories` en `catalog_work_title_aliases`. Volledige samengestelde sleutels zijn verplicht. Geen nieuwe tabellen, rechten, account- of scorewijzigingen. Locks, volledige rijvergelijking, eerste-commit-receipt en herstelweigering bij latere wijzigingen/afhankelijkheden blijven gelden. Gedeelde categorie-definities worden niet gewijzigd.

De bestaande centrale editie-, lifecycle-, sitemap- en schemacode blijft de bron. Lokale regressieproeven gebruiken echte onderzochte titels en ISBN's om te controleren op taalgeschiktheid, stabiele Work/edition/Person/WebPage-ID's, afwezige verzonnen ratings, enkelvoudige taalvarianten en overeenkomstige BreadcrumbList-posities en bestemmingen. Dit is geen Google-crawl of hosted HTTP-bewijs.

## Hervatten en vrijgave

Het actuele cumulatieve bewijs staat lokaal onder `outputs/catalog-400-20261130/`, inclusief `RESUME.txt`, `dossiers-review.json`, bronhashes, fouten, coverresponsen en `test-sample-001/FIRST-HOSTED-COMMIT-RECEIPT.json`.

Vervolg: gericht gecommitteerd herstel bewijzen zodra de officiële testbevestiging beschikbaar is, overige kandidaten inhoudelijk beoordelen en vervangen waar nodig. Een verlopen bevestiging heeft geen herstel uitgevoerd; de vijf eigen proefboeken blijven voorlopig op test. De 69 huidige gerichte regressietests slagen lokaal. CI op `6d881e3` is groen; latere commits krijgen een eigen CI. Pas na volledige acceptatie: 200 NL + 200 verschillende EN, exacte manifests/hashes, groene definitieve CI en releaseadvies. Geen productie-import, merge of publicatie in deze opdracht.
