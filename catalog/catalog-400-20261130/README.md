# Catalogusuitbreiding: 200 NL + 200 andere EN Works

**Draft PR167. Selectie en acceptatie in uitvoering; niet releaseklaar. Geen productie-import.**

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. PR166 blijft afzonderlijk aangehouden. Monitors blijven uit; geen GSC- of socialhandeling. Laatste inhoudelijke beoordeling: 1 december 2026.

| Onderdeel | Aantal | Bewijs en beperking |
|---|---:|---|
| Geselecteerde conceptdossiers | 200 NL + 200 andere EN | 400 verschillende kandidaat-Work-ID's, geen automatisch importakkoord |
| Identiteit en brongebonden tekst beoordeeld | 400 | Dossierhash en vergeleken auteurscorpus vastgelegd |
| Bibliografische vorm beoordeeld | 400 | Bestaand model; geen fictieve romanclassificatie voor non-fictie |
| Publieke bronvermelding beoordeeld | 395 | Overige bronnen blijven expliciet geblokkeerd |
| Editiedossiers | 400 | Waarvan 345 met onafhankelijke bindingsbevestiging zonder vastgelegd editieconflict; covers/drukken afzonderlijk |
| Hosted presentatieproef | 5 | Werkelijke voorgestelde boeken, uitsluitend op test |
| Hosted gecommitteerd herstel | 0 | Officiële bevestiging verliep zonder uitvoering |
| Volledig vrijgegeven | 0 / 400 | Gedeeltelijk bewijs wordt niet als volledig geslaagd aangemerkt |

[ACCEPTATIE-STATUS.json](ACCEPTATIE-STATUS.json) bevat per boek ISBN, taal, bron en resterende acceptatiepunten. De voorraad bevat 5.756 kandidaten. Het ronde aantal 400 is geen reden een twijfelgeval vrij te geven.

## Selectie en identiteit

De volledige read-only productiecontrole op **2026-12-01 16:29:05 UTC** vindt nul exacte bron-Work-/ISBN-conflicten in de aangepaste selectie. Productie bevat 10.465 Works, 11.321 edities en 5.770 auteurs. Dit is geen HTTP-steekproef en bewijst niet zelfstandig dat vertalingen of samengestelde boeken ontbreken.

Vier vervangingen staan met bron en reden in [selection-exclusions.json](selection-exclusions.json). Alle oorspronkelijke teksten en bibliografische bevindingen blijven bewaard:

- **Gone / Verlaten** blijkt bestaand Work9380: vervangen door Pardalita (Joana Estrela, NL9789045128559).
- **Eros ontwortelt mijn hart**: onzekere selectie-/heruitgave-identiteit, vervangen door De Stem (Jessica Durlacher, NL9789029541930).
- **How to Talk to Anyone**: mogelijke revisie van bestaand Work6948, vervangen door Evicted (Matthew Desmond, EN9780553447453).
- **The Lorax**: overlap met bestaande bundel Work8857, conservatief buiten deze groei gehouden en vervangen door A Memory Called Empire (Arkady Martine, EN9781250186430). Een zelfstandig verhaal is niet automatisch hetzelfde Work als zijn omnibus; de modelvraag blijft apart.

De eerdere vier vervolgdossiers voor bestaande Works8564,9145,7165 en70 blijven afzonderlijk in [existing-work-edition-followups.json](existing-work-edition-followups.json).

De bibliotheektitel De griezelbus matcht Work1131, maar diens editie is deel7; het voorstel betreft deel2. Die signalen blijven zichtbaar en geblokkeerd tot de exacte reeksbinding is beoordeeld. Geen wijziging aan Work1131. Een verkeerde bestaande auteurscredit bij Piper Perish6254 is eveneens alleen als apart onderzoekspunt vastgelegd.

Nergens ergens is een titelvariant van Neem mij terug, Suriname, geen extra Work. De Moederskind-bundel staat niet in de actuele catalogus; Dochter van Eva blijft één afzonderlijk verhaal. Borges' essaybundel is inhoudelijk onderscheiden van Labyrinths; de exacte druk blijft onzeker. Niet-bevestigde datums blijven leeg.

## Inhoud, SEO en GEO

Samenvattingen zijn oorspronkelijk geformuleerd op basis van de genoemde inhoudsbron. Een bibliografische ISBN-vermelding is niet automatisch bewijs voor een synopsis. Auteurs, illustratoren, vertalers en redacteuren worden onderscheiden. Geen opvultekst, fictieve leeservaring, fictieve score of minimumwoordenaantal als indexatieregel.

De applicatiecode voor editiebeleid, sitemap, canonical, hreflang, schema en broodkruimels blijft ongewijzigd. De lokale projectietest gebruikt exact de actuele 400 kandidaten, met hun echte titel/ISBN. Hij controleert centrale taalgeschiktheid, Work/edition/Person/WebPage-ID's, geen fictieve ratings, en BreadcrumbList met posities1–3 naar home/Browse/het boek. Onopgeloste auteursrollen worden als blokkade getest, niet als geaccepteerd Person-schema.

Deze lokale projecties zijn geen 400 HTTP-tests, geen hosted acceptatie en geen Google-indexering. Hosted bewijs moet per boek ook oorspronkelijke HTML, bronvermelding, zoeken, echte cover en navigatie aantonen. Preview-headernoindex blijft apart van applicatiebeleid.

Lokale validatie van dit checkpoint: **466 gerichte tests geslaagd, 0 mislukt, 0 overgeslagen**. TypeScript, lint van de catalog400-scripts, secretscan van117 clientbestanden en diffcontrole slagen. De testmatrix omvat de actuele400selectie, uitsluiting zonder bronverlies, import/herstel, titelaliassen, bronbinding en covergrenzen. GitHub-CI wordt afzonderlijk aan de nieuwe head gekoppeld.

## Covers en bestaand hosted bewijs

Bronproeven012 en013 controleren elk20 werkelijke M/L-responses voor10 verschillende edities. Maximaal51.417 respectievelijk68.017bytes. Browserdecode en visuele beoordeling zijn vastgelegd; proef013 houdt twee kwaliteitsvragen open. Dit bewijst geen nieuw gebruiksrecht voor duurzame herpublicatie en geen algemene applicatielimiet. Geen nieuwe proxy/cache.

Hosted sample001: McCurdy NL8800348, Tartt NL8800349, Vuong EN8800350, Tan EN8800351 en Henry EN8800352 — uitsluitend test-ID's. 29acties, teruglezing29/29, herhaling0; aparte bronpatch op twee eigen rijen. Dertig HTML-/zoekcontroles, vijf echte kaart-/detailcovers en40 aangeboden beeldresponses tot44.643bytes. NL/EN, Paper/Ink, 320px en desktop, werkelijke TEST-sitemaps en uitgesloten locales gecontroleerd. Geen fysieke-telefoonclaim.

Laatste exacte onderzoekshead met Ready Preview en twee extra HTML-steekproeven: `da50d3e5a4d291db8edfd3f12b1504ccb3f98f8e`, deployment `dpl_Dyi4P3RfA5psde2HsjE8efDTZwyc`, https://lumiscore-kyfvuje11-rgkgroeneveld-9102.vercel.app. CI46683073832 geslaagd. Latere onderzoekswijzigingen vragen eigen CI; ongewijzigde runtime maakt het bestaande vijfboekbewijs herbruikbaar.

Sample002 bevat zes andere boeken/36acties, lokaal gecommitteerd, teruggelezen, herhaald met0wijzigingen en gecommitteerd hersteld. Geen hosted bewijs voor die zes.

[Presentatieproef003](PRESENTATIEPROEF-003.md) voegt een voorbereide testbatch met twintig andere boeken toe (15 NL/5 EN). Lokaal: 113 gecommitteerde acties, 113 exacte teruglezingen, herhaalimport nul, gecommitteerd en herhaald herstel geslaagd. Latere wijzigingen en FK-afhankelijkheden blokkeren herstel. Geen hosted import voor deze twintig; zeven bestaande testauteurs blijven volledig bewaakt en ongewijzigd.

[contributor-review.json](contributor-review.json) werkt alle 25 auteursrolblokkades afzonderlijk uit: 47 auteurscredits en 12 andere bijdragen. Illustratoren, vertalers, redacteuren en oorspronkelijke-ideecredits worden onderscheiden. Dit is een bindingsvoorstel voor de bestaande centrale voorziening, geen nieuwe runtime-auteurslijst en geen importgoedkeuring.

Bronproef014: vier vervangende titels, acht werkelijke M/L-responses gedecodeerd en visueel gecontroleerd, maximaal 66.100 bytes. De druk-/imprintvraag bij Evicted blijft open.

Onderzoekshead `c79898d85b48a6453056ee8f86d2d743444e7eb4` heeft inmiddels volledige groene CI46693473983 en een exacte Ready Preview: https://lumiscore-k102ctphf-rgkgroeneveld-9102.vercel.app, deployment `dpl_3SVTSRCgokRKHDVQ6JYm5qz6KW6d`. Twee aanvullende oorspronkelijke-HTML-steekproeven slagen. De daaropvolgende proef003-tooling vraagt eigen CI; actuele head en links staan in de PR-beschrijving. De applicatiecode blijft ongewijzigd.

## Aanvullende omslagacceptatie

Bronproeven015/016 controleren nog40 verschillende Engelse boeken:80 werkelijke M/L-responses, maximaal74.546/67.486bytes, alle80 in Edge gedecodeerd en visueel beoordeeld.37boeken slagen voor deze beperkte broncontrole; Fun Home is een volledige stofomslagspreiding, The Bone Clocks en The Untethered Soul leveren te kleine detailbronnen. Dit zijn geen nieuwe hosted acceptaties.

Ook de eerder vastgelegde open omslagvragen uit proeven011/013 zijn nu expliciet doorgegeven aan de centrale dossierblokkades. Een bron die decodeert maar onleesbaar, te klein of de verkeerde uitsnede is, wordt niet alleen op basis van HTTP200 goedgekeurd.

Head1752f085ed0646dad4ff01727162ef9b0c7ae6fe heeft groene CI46697189733 en Ready deployment dpl_Bz2xm6qfCZX29NphU3ur7UxALu5s (https://lumiscore-nxsh2f8lo-rgkgroeneveld-9102.vercel.app). Twee exacte-head oorspronkelijke-HTML-steekproeven slagen. De aanvullende kwaliteitsblokkades wijzigen geen applicatiecode; nieuwe hoofdcommit/CI staat in de PR-beschrijving.

## Herstel en uitvoeringsvolgorde

Alle testwrites uitsluitend op `hlvujbrmfdlrfxdjwsmb`; productie `qvplwejffhjvxaypmjut` read-only. Vijf eigen proefboeken en bronpatch staan nog op test. De herstelbevestiging verliep zonder uitvoering; geen identieke retry zonder nieuwe beschikbaarheidsbevestiging.

Herstel eerst de eigen tweerijige bronpatch met diens eerste volledige receipt, daarna de oorspronkelijke29acties met het eerste importreceipt. Vooraf actuele rijen/FK's vergelijken; stop bij latere wijzigingen of afhankelijkheden. Geen gedeelde fixture-ouders verwijderen, geen nummering terugzetten, geen accounts/ratings/voortgang wijzigen. Lokale herstelproeven slagen; hosted herstel staat open.

Vervolg: bronrollen, editie-/drukvragen en reeksbindingen afronden, vervolgens de exact beoordeelde boeken in begrensde testbatches accepteren. Pas na volledige400acceptatie ontstaat een productie-importmanifest. Geen releaseakkoord gevraagd voor deze onvolledige acceptatie.

Alle receipts/meetbestanden: `outputs/catalog-400-20261130/`. `sources/` blijft ongewijzigd. Het checkpoint-hashbestand betreft onderzoeksbestanden, geen vrijgegeven productie-import.
