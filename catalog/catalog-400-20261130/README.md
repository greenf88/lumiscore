# Catalogusuitbreiding: werkpakket 200 NL + 200 andere EN Works

**Werk in uitvoering. Geen releaseadvies en geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 en diens productie-installatie staan hier los van.

De cumulatieve lokale onderzoeksregistratie bevat 5.756 kandidaten. ISBN- en auteursgegevens zijn beschikbaar voor een werkvoorraad van 684 NL- en 375 EN-kandidaten. Een ontbrekende match is geen goedkeuring voor een nieuw Work. Negentien aanvullende bibliografische identiteitsignalen zijn apart gemarkeerd; dubbelen binnen de kandidaten worden ook gecontroleerd.

Er zijn 133 Nederlandse en 141 Engelse oorspronkelijke samenvattingsconcepten voorbereid: 274 verschillende kandidaatdossiers. Daarvan worden 21 bestaande Nederlandse concepten met bronverwijzing hergebruikt, waarbij latere bron- en auteursrolcorrecties voorrang krijgen. Er zijn 205 aanvullende onafhankelijke editiebronrecords; ook daar kunnen bindwijze-, druk-, rol- of covervragen openstaan. Deze aantallen zijn **geen aantallen volledig goedgekeurde of hosted geaccepteerde boeken**. Nederlandse/Vlaamse auteurs krijgen afzonderlijke aandacht; onder meer Dorrestein, Taveirne, Hulst, Brouwers, Deen, Goldewijk, Scherder, Waterdrinker, Beckman, Van Loon, Brijs, Bervoets, Roemer, Koubaa, Februari, Van Dis en Tammes zijn onderzocht.

De volledige beschikbare KB-vergelijking voor de 684 NL-kandidaten bevestigt bij 332 een Nederlandstalig exact-ISBN-record. Bij 351 ontbreekt zo'n record; dit blijft onbekend en is geen afwijzing. Eén vermeende NL-editie (Quatuor, ISBN 9782330057961) is volgens KB Frans en blijft buiten de goedgekeurde NL-selectie totdat een echte passende editie is bewezen. Deze telling betreft bibliografische selectie, geen HTTP-steekproef en geen import.

De 896 ISBN's uit de 375 EN-kandidaten zijn aanvullend read-only bij de officiële Library of Congress SRU opgevraagd: 90 begrensde queries, nul aanvraagfouten, 227 MARC-records. Voor 185 kandidaten zijn exacte actieve ISBN-verwijzingen gevonden; 190 hebben daar geen record en blijven onbekend. Er zijn 258 kandidaat-/editierecordrelaties, omdat één MARC-record meerdere ISBN's kan bevatten. Dit is geen goedkeuring van alle talen, auteursrollen, bindingsvormen of drukken. Geannuleerde ISBN's tellen niet mee. XML wordt zonder DTD of externe entiteiten verwerkt. Bronresponses en hashes blijven in het lokale onderzoeksbewijs; bronsamenvattingen worden niet rechtstreeks geïmporteerd.

De bestaande centrale identiteitscontrole gebruikt nu ook de bibliotheektitels: 27 aanvullende signalen (19 NL en acht EN) vereisen beoordeling, onder meer bij verzamelwerken en Sandman-deelnamen. Dit zijn geen 27 bewezen dubbelen. Daarnaast geeft de beperkte titelvariantcontrole een expliciet signaal voor Narziss en/und/& Goldmund bij dezelfde auteur: bestaand Work 4838, dus geen nieuw Work tellen. Reeksnummers blijven significant. Bij De Griezelbus 2 lijkt een algemene titel op bestaand Work 1131; diens huidige editie betreft deel 7. De specifieke deelidentiteit moet worden beoordeeld, zonder het bestaande Work in deze opdracht te wijzigen.

184 Work-identiteiten en oorspronkelijke teksten zijn afzonderlijk inhoudelijk beoordeeld en aan een dossierhash gekoppeld. Daarvan hebben 97 ook een expliciete beoordeling van bibliografische vorm en bronvermelding. Een gewijzigde editie, auteur, tekst, bron of omslag maakt eerder acceptatiebewijs ongeldig. Onbekende datums blijven leeg; mangaboeken, prentenboeken en memoires krijgen geen verzonnen romanclassificatie.

De read-only productievoorcontrole van 1 december 2026 om 13:31 UTC vindt bij de 274 concepten nul exacte bron-Work-/ISBN-conflicten (10.465 Works, 11.321 edities, 5.770 auteurs). Dit vervangt de inhoudelijke ontdubbeling niet. Een onderzoeksfout in het auteurscorpus van de laatste 15 EN-dossiers is hersteld: Unicode-namen blijven behouden en lege namen kunnen niet matchen. De correcte auteurscorpora zijn opnieuw beoordeeld; het betrof uitsluitend onderzoek, geen catalogusmutatie.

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

Een tweede proefplan bevat zes individueel beoordeelde boeken en 36 acties. Lokaal zijn de gecommitteerde import, teruglezing, herhaling met nul wijzigingen en gericht gecommitteerd herstel bewezen. Dit plan is nog niet op hosted test uitgevoerd en wordt niet als hosted acceptatie geteld.

## Bron- en identiteitszorg

- Onafhankelijke exacte editiegegevens staan in `primary-edition-facts.json`; synopsis- en editiebronnen worden onderscheiden. Een ebookpagina bewijst niet de gekozen hardcover.
- Een bibliografische ISBN-lijst wordt niet automatisch de publieke bron van de samenvatting. De voorbereiding bewaart de daadwerkelijke inhoudsbron afzonderlijk en neemt ook aanvullende editiebronnen mee. Een expliciete niet-ondersteunde bron blijft geblokkeerd.
- Extra OL-creatornamen bij McCurdy, Tartt en Tan zijn niet automatisch auteurs. De publisher van Tan vermeldt Jessica Hische als illustrator/ontwerper.
- Een geldige 13-cijferige ISBN stond bij Beach Read in het provider-veld `isbn_10`. De voorbereiding normaliseert dat naar `isbn_13` en laat een onbekende ISBN-10 leeg.
- Hersenen willen lezen heeft meerdere verschillende ISBN's in één providerrecord. De voorbereiding koppelt alleen een werkelijk equivalente ISBN-10 aan de gekozen ISBN-13; de exacte omslagdruk blijft aangehouden. Een geldige checksum lost een editieconflict niet op.
- Gecontroleerde bronlinks moeten door het bestaande presentatiebeleid worden geaccepteerd. The Joy Luck Club gebruikt nu de onafhankelijk geverifieerde queryvrije officiële productpagina van dezelfde editie; de bronvalidator is niet versoepeld.
- Taalkracht is een geredigeerde bundel. Redacteuren, inleiders en bijdragers worden niet zonder rolcontrole tot één auteur of gelijkwaardige coauteurs gemaakt. Ook de onvolledige providercredit voor The Millionaire Next Door blijft aangehouden.
- Originele Work-jaren worden niet uit een willekeurige herdrukdatum afgeleid. Onbekend blijft onbekend.
- De nieuwe LC-vergelijking toont verschillende druk- of versiegegevens voor Maniac Magee, A New Earth en Stuart Little. De voorgestelde precieze datums blijven leeg en deze dossiers zijn aangehouden totdat druk, eventuele extra inhoud en omslag samen kloppen. Publicatie- en copyrightvermeldingen blijven afzonderlijk.
- De officiële auteursbiografie koppelt de huidige naamkop Hendrik Anna van Straten aan Henk van Straten (1980) en diens memoires. Dit is geen tweede auteur. De editiecredit en bestaande authority moeten gericht worden afgestemd; er wordt geen nieuwe dubbele persoon aangemaakt.
- The Tao of Pooh blijkt van Benjamin Hoff, terwijl het kandidaatrecord A.A. Milne noemt. Modern Romance mist Aziz Ansari en Factfulness vereist drie auteurs. Deze dossiers zijn herkenbaar aangehouden; de bestaande auteursrollen en identiteit worden niet automatisch overschreven.
- De geselecteerde Captain Underpants-ISBN hoort volgens Scholastic bij een paperback, ondanks het providerlabel hardcover. De editievoorbereiding kiest uitsluitend het beoordeelde ISBN, ook wanneer een record meerdere ISBN's bevat. Bewust onbekende drukdatums blijven leeg. De duplicatecontrole wordt na broncorrecties opnieuw met dezelfde centrale matcher uitgevoerd.
- De hergebruikte officiële bibliografische dumps zijn tegen hun vaste checksums gecontroleerd; er is geen nieuwe bulkdownload gestart. `sources/` blijft ongewijzigd.

## Covers en rechten

De bestaande Open Library-presentatie wordt hergebruikt. Zes verschillende broncovers zijn visueel gecontroleerd; gedownloade varianten zijn werkelijk gedecodeerd. Enkele beelden worden door Open Library via twee officiële archiefhops geleverd. Het lokale onderzoeksprogramma volgt uitsluitend dezelfde cover-ID/variant in hetzelfde zipbestand, met maximaal drie hops en 300.000 responsebodybytes.

Dit onderzoeksprogramma is **geen applicatieproxy, nieuwe cache of structurele productielimiet**. Bronbeelden en lokale kopieën zijn geen bewijs dat alle browseroptimizer-varianten voldoen; dat wordt op de echte Preview per boek gecontroleerd. Publieke cover-URL's blijven naar de bestaande voorziening wijzen. Er wordt geen nieuw recht op duurzame republicatie verondersteld. PR99 blijft afzonderlijk.

Een aanvullende lokale bronproef controleerde acht extra kandidaatcovers: zestien M/L-responses werkelijk gedecodeerd, maximaal 84.843 bytes. Twee scans hebben een barcode of winkelsticker en blijven apart voor een betere coverkeuze. Deze proef is geen hosted acceptatie en vervangt de browservariantcontrole niet.

Een volgende proef controleerde zeven andere editiebeelden en een schonere Benedict-omslag: zestien gedecodeerde M/L-responses, maximaal 73.708 bytes. Het schone alternatief voor The Mysterious Benedict Society staat bij dezelfde exacte editie en wordt als voorkeur voorbereid. Een willekeurige cover-ID of een ID uit een andere editie wordt geweigerd. Ook dit blijft bron-QA; pas browsercontrole van alle aangeboden varianten kan hosted acceptatie leveren.

Aanvullende bronproeven 004–009 leggen de werkelijk gedecodeerde M/L-responses met hashes per editie vast. De laatste proef omvat twaalf boeken en 24 responses, maximaal 70.690 bytes. Meisje vermist heeft slechts een 143-pixelbron; detailleesbaarheid blijft open. Onder meer een Shield of Sparrows-mockup en onleesbare tekst op een andere broncover blijven expliciet aangehouden. Deze bronproeven zijn geen rechtenverklaring of hosted acceptatie van alle aangeboden browservarianten.

## Import en SEO

De bestaande receipt-importer is beperkt uitgebreid met `work_catalog_categories` en `catalog_work_title_aliases`. Volledige samengestelde sleutels zijn verplicht. Geen nieuwe tabellen, rechten, account- of scorewijzigingen. Locks, volledige rijvergelijking, eerste-commit-receipt en herstelweigering bij latere wijzigingen/afhankelijkheden blijven gelden. Gedeelde categorie-definities worden niet gewijzigd.

De bestaande centrale editie-, lifecycle-, sitemap- en schemacode blijft de bron. Lokale regressieproeven gebruiken echte onderzochte titels en ISBN's om te controleren op taalgeschiktheid, stabiele Work/edition/Person/WebPage-ID's, afwezige verzonnen ratings, enkelvoudige taalvarianten en overeenkomstige BreadcrumbList-posities en bestemmingen. Dit is geen Google-crawl of hosted HTTP-bewijs.

## Hervatten en vrijgave

Het actuele cumulatieve bewijs staat lokaal onder `outputs/catalog-400-20261130/`, inclusief `RESUME.txt`, `dossiers-review.json`, bronhashes, fouten, coverresponsen, `loc-evidence-manifest.json`, `loc-review-context.json` en `test-sample-001/FIRST-HOSTED-COMMIT-RECEIPT.json`.

Vervolg: gericht gecommitteerd herstel bewijzen zodra de officiële testbevestiging beschikbaar is, overige kandidaten inhoudelijk beoordelen en vervangen waar nodig. Een verlopen bevestiging heeft geen herstel uitgevoerd; de vijf eigen proefboeken blijven voorlopig op test. Vorige checkpoint `d70922d6ae8858615e6ce3fd9db233dee351b1b7` heeft groene CI: 3.854 unitchecks geslaagd, 22 overgeslagen, nul mislukkingen, plus Auth/SSR/Browse, typecheck, lint, build en secretscan. De nieuwe onderzoekscommit vereist eigen CI; oude groene CI is geen bewijs voor een nieuwe head. Pas na volledige acceptatie: 200 NL + 200 verschillende EN, exacte manifests/hashes, groene definitieve CI en releaseadvies. Geen productie-import, merge of publicatie in deze opdracht.
