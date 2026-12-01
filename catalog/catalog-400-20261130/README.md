# Catalogusuitbreiding: 200 NL + 200 andere EN Works

**Draft PR167. Selectie en acceptatie in uitvoering; niet releaseklaar. Geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 en diens productie-installatie blijven afzonderlijk aangehouden. Automatische monitors blijven uit; geen GSC- of socialhandeling.

## Huidige stand op 1 december 2026

| Onderdeel | Aantal | Betekenis |
|---|---:|---|
| Oorspronkelijke conceptdossiers | 400: 200 NL + 200 EN | Niet automatisch 400 unieke nieuwe, geschikte Works |
| Identiteit en brongebonden tekst beoordeeld | 323 | Aan inhoudelijke dossierhash gekoppeld; overige controles blijven gelden |
| Bibliografische aanvullingen | 345 | Waar nodig expliciete druk-, bindings- en rolvragen; onbekend blijft onbekend |
| Bibliografische vorm beoordeeld | 234 | Geen fictieve romanclassificatie voor memoires/prentenboeken/non-fictie |
| Publieke bronvermelding beoordeeld | 234 | Verifieerbare bronrol; een winkel wordt geen uitgever genoemd |
| Hosted presentatieproef | 5 | Werkelijke voorgestelde boeken, uitsluitend op test |
| Hosted gecommitteerd herstel | 0 | Bevestiging verliep zonder uitvoering |
| Volledig vrijgegeven | 0 / 400 | Geen gedeeltelijk bewijs als volledig geslaagd aangemerkt |

[ACCEPTATIE-STATUS.json](ACCEPTATIE-STATUS.json) bevat per kandidaat ISBN, taal, bron en resterende acceptatiepunten. De 5.756 onderzochte kandidaten blijven een voorraad voor eventuele vervanging. Het ronde aantal 400 is geen reden om een twijfelgeval goed te keuren.

## Ondubbeling en inhoud

De volledige read-only vergelijking met productie op **2026-12-01 15:28:42 UTC** vindt voor de 400 concepten nul exacte bron-Work-/ISBN-conflicten; productie bevat 10.465 Works, 11.321 edities en 5.770 auteurs. Dit is een volledige selectievergelijking, geen HTTP-proef en geen bewijs tegen alle vertaalde of samengestelde dubbelen.

De inhoudelijke beoordeling gebruikt auteurscorpora, oorspronkelijke titels, KB/LC-bibliografie en primaire boekinformatie. Onder meer De zegeningen van het moederschap (bestaand Work8564), Bevroren (9145), Bob de straatkat (7165) en Een kamer met uitzicht (70) blijven buiten de 400 nieuwe Works. Hun eventuele editievragen staan apart in [existing-work-edition-followups.json](existing-work-edition-followups.json), zonder importopdracht.

Bewezen bronvalkuilen blijven herkenbaar: Op de rug gezien is in de onderzochte editie alleen het titelverhaal; de huidige De huismeester-pagina beschrijft een los verhaal en gebruikt tekst over een andere bundel. Die voorstellen worden niet als volledige nieuwe bundels geïmporteerd. De geschiedenis van de eeuwigheid vraagt nog inhoudelijke vergelijking met Labyrinths. The Lorax, Eros ontwortelt mijn hart, Dochter van Eva en Neem mij terug, Suriname hebben expliciete onderliggende Work-/verzamelwerkvragen.

Samenvattingen zijn oorspronkelijk geformuleerd en gekoppeld aan de werkelijke inhoudsbron. De synopsisbron is niet automatisch bewijs voor het ISBN van een andere druk. Geen recepten, fictieve leeservaringen, verzonnen scores of minimumwoordenaantal als indexatieregel. Auteurs, vertalers, illustratoren en redacteuren worden onderscheiden. Reeksposities blijven open wanneer bronbewijs of bestaande relatiebinding ontbreekt.

De matcher gebruikt nu ook beoordeelde titelaliassen. Een gewijzigde alias maakt oud dossierbewijs ongeldig. De twee al geteste aliassen van McCurdy en Tartt zijn uitsluitend opnieuw gebonden nadat de eerste gecommitteerde testreceipt, alle oorspronkelijke bewijsbestanden en alle overige dossierwaarden exact overeenkwamen. Dit is bewijshergebruik, geen nieuwe hosted test.

## Covers en daadwerkelijke presentatie

De bestaande Open Library-route blijft behouden. Bronproeven bewaren de werkelijk ontvangen M/L-responsebody, hash, decode-uitkomst en visuele beoordeling. Nieuwe proef012: tien verschillende NL-edities, twintig werkelijk gedecodeerde beelden, grootste response51.417bytes. Alle tien tonen de bedoelde titel/auteur. Eerdere proeven en expliciete kwaliteitsproblemen blijven bewaard.

Bron-QA bewijst geen gebruiksrecht voor nieuwe duurzame republicatie en geen structurele applicatielimiet. Geen nieuwe proxy of cache. Hosted acceptatie vereist per boek alle acht werkelijk aangeboden beeldvarianten, juiste editie, echte decode, leesbaarheid en maximaal300.000bytes per response. Een placeholder is geen omslag.

De eerdere hosted proef bevat vijf boeken: McCurdy NL8800348, Tartt NL8800349, Vuong EN8800350, Tan EN8800351 en Henry EN8800352. Dit zijn uitsluitend test-ID’s. Bewijs: 29catalogusacties, teruglezing29/29, herhaling0; aparte broncorrectie op twee eigen rijen met eigen eerste receipt. Dertig HTML-/zoekcontroles, vijf echte kaart-/detailcovers en veertig beeldresponses tot44.643bytes. NL/EN, Paper/Ink, 320px en desktop zijn gecontroleerd. De werkelijke testsitemaps en vijf uitgesloten taalvarianten zijn gecontroleerd. Geen fysieke-telefoonclaim.

Een tweede plan bevat zes boeken/36acties, lokaal gecommitteerd, teruggelezen, herhaald met0wijzigingen en gecommitteerd hersteld. Dit is geen hosted bewijs.

## SEO/GEO en integriteit

De centrale editie-, lifecycle-, sitemap- en schemacode blijft ongewijzigd. Bestaande lokale projectietests controleren echte onderzochte dossiers op taalgeschiktheid, stabiele Work/edition/Person/WebPage-ID’s, afwezigheid van fictieve ratings en correcte BreadcrumbList-posities en doelen. Oorspronkelijke Preview-HTML en app-indexbeleid worden apart van Preview-headernoindex beoordeeld. Nagebootste Googlebot is geen Google-bezoek.

Actuele lokale controle: **400 gerichte tests geslaagd**, inclusief import/CAS/herstel, aliasontdubbeling, expliciete beoordeling van gelijknamige werken, bronbinding, begrensde coverresponses en SEO-/broodkruimelprojecties. Het testaantal is geen aantal geaccepteerde boeken. TypeScript, lint van de catalog400-scripts, secretscan en diffcontrole slagen. Geen runtime-applicatiecode gewijzigd in dit vervolg; definitieve GitHub-CI/Preview horen bij de uiteindelijke checkpoint-SHA.

## Herstel, volgorde en open werk

Uitsluitend testproject `hlvujbrmfdlrfxdjwsmb`; productie `qvplwejffhjvxaypmjut` read-only. Eerste volledige receipts blijven onveranderd. De vijf eigen proefboeken staan nog op test: de officiële herstelbevestiging is verlopen zonder uitvoering. Geen verlopen bevestiging blind opnieuw gestart.

Herstelvolgorde: eerst de eigen tweerijige bronpatch met diens eerste receipt, daarna de oorspronkelijke29acties met het eerste importreceipt. Vooraf actuele rijen/FK’s vergelijken; stop bij latere wijzigingen of afhankelijkheden. Geen gedeelde fixture-ouders verwijderen, geen automatische nummering terugzetten, geen accounts/ratings/voortgang wijzigen. Lokale herstelproeven zijn geslaagd; hosted herstel staat expliciet open.

Vervolg: resterende 77 identiteiten en inhoudsbronnen beoordelen, onzekere edities/rollen/series oplossen of gericht vervangen, hosted acceptatie uitbreiden en gecommitteerd herstel afronden. Pas daarna kan een exacte 200+200releasebatch worden vastgesteld. Geen releaseakkoord gevraagd voor deze onvolledige acceptatie.

Lokale receipts en bronnen: `outputs/catalog-400-20261130/`. `sources/` blijft ongewijzigd. Het manifest `checkpoint-400-file-hashes.json` bindt deze conceptbestanden; dit is geen productie-importmanifest.
