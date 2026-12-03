# Presentatieproef003 — twintig echte voorgestelde boeken

Status: **hosted presentatie geslaagd; gecommitteerd hosted herstel nog open**. Uitsluitend testproject hlvujbrmfdlrfxdjwsmb. Geen productie- of releaseakkoord.

Basis van het onderzoek: main975b9dc749862f0f8e441e934ce805eb8743184e. Onderzoekshead c79898d85b48a6453056ee8f86d2d743444e7eb4 heeft groene CI46693473983 en Ready Preview dpl_3SVTSRCgokRKHDVQ6JYm5qz6KW6d (https://lumiscore-k102ctphf-rgkgroeneveld-9102.vercel.app). Deze nieuwe proefbestanden vragen eigen CI. Runtimecode ongewijzigd.

## Afbakening en voorcontrole

15 Nederlandse en5 Engelse boeken,20 verschillende auteurs.113acties:13nieuwe auteurs,20Works,20edities,20samenvattingen,20editie-/coverbindings en20categoriekoppelingen. Zeven bestaande testauteurs en hun30publieke Works worden uitsluitend als volledige uitgangsstaat bewaakt. Geen reeksen, gebruikers, beoordelingen, voortgang, rechten of nummering gewijzigd.

Read-only TEST-voorcontrole 2026-12-01T16:50:07.981469+00:00: geen bestaande exacte bron-Work- of ISBN-match. Volledige productieselectie van400 is eerder op16:29:05UTC read-only gecontroleerd. De proef gebruikt de bestaande centrale import-/receiptvoorziening en de actuele redactionele fingerprints.

De keizer van Gladness is buiten deze batch gehouden om geen nieuwe afhankelijkheid te maken van de nog te herstellen eigen Vuong-testauteur. The Gods Themselves blijft in de400-selectie maar buiten deze batch: de gedeelde Asimov-testautoriteit heeft nog geen bron-ID. Geen fixture-ouder bijgewerkt of dubbel aangemaakt. Zij zijn in de proef vervangen door De donkere kant van de maan en Storing; de400-selectie zelf is ongewijzigd.

## Bewezen en nog niet bewezen

- Alle20: identiteit, brongebonden oorspronkelijke tekst, editie, categorie, bibliografische vorm en geen te importeren reeksverband beoordeeld.
-40werkelijke M/L-bronresponses: bytes, hash, decode en visuele broncontrole eerder vastgelegd; hergebruikt via de exact-ISBN-gebonden selectie. Dit zijn geen40hosted applicatievarianten en geen aanvullende rechtenverklaring.
- Lokale PostgreSQL-proef:113gecommitteerde acties,113/113velden en rijen exact teruggelezen, herhaalimport0.
- Gecommitteerd lokaal herstel en herhaald herstel geslaagd; bestaande publieke rijen behouden. Herstel stopt bij een latere rijwijziging én bij een nieuwe FK-afhankelijkheid.
- Hosted import op 1 december 17:21:01 UTC:113 acties. Exacte teruglezing113/113, herhaalimport0; eerste receipt SHA256 8cf26284aca27e7b9fc95807a2a5bfbcd22f9d67ee8292cc5d40eb135d441698.
- Exacte Preview-head aaea56f7b3e2bdd4e3b99488eae41c9466356188:120/120 oorspronkelijke-HTML/zoekcontroles; alle20 echte kaart/detailcovers en herladen samenvattingen/bronnen zichtbaar.160 aangeboden beeldresponses daadwerkelijk gemeten en gedecodeerd, maximaal70.690bytes;20 juiste sitemap-URL’s,geen verkeerde taalvariant. NL/EN, Paper/Ink,320px/desktop en zoeken-terug representatief gecontroleerd. Preview-noindex afzonderlijk.
- Gecommitteerd hosted herstel: **niet uitgevoerd**; bevestiging verlopen.113 eigen rijen staan nog op test. Geen van deze20als volledig geaccepteerd geteld. Zie HOSTED-PROEF003.json voor exacte bewijsbinding.

## Exacte proefselectie

| Taal | Titel | Auteur | ISBN |
|---|---|---|---|
| NL | Een goede vriend | Bart Koubaa | 9789021403434 |
| NL | Bult | Marieke De Maré | 9789460018459 |
| NL | De nachtstemmer | Maarten 't Hart | 9789029540377 |
| NL | J.B.W.P. Het leven van Johan Polak | Koen Hilberdink | 9789028261846 |
| NL | Yeva's dagboek | Yeva Skaljetska | 9789401618076 |
| NL | De val van de Vredeborch | Thea Beckman | 9789060699201 |
| NL | Virus | Mirjam Mous | 9789000340330 |
| NL | Kerkhofblommenstraat | Lara Taveirne | 9789044632408 |
| NL | Slaap zacht, Johnny Idaho | Auke Hulst | 9789041424839 |
| NL | Bittere bloemen | Jeroen Brouwers | 9789045082813 |
| NL | Waanzin | Mel Wallis de Vries | 9789044333824 |
| NL | De donkere kant van de maan | Martin Suter | 9789056722319 |
| NL | Bij nader inzien | J.J. Voskuil | 9789028205871 |
| NL | Gevangenis met een open deur | Jan Terlouw | 9789060696361 |
| EN | The Total Money Makeover | Dave Ramsey | 9780785263265 |
| EN | The Miraculous Journey of Edward Tulane | Kate DiCamillo | 9780763647834 |
| EN | Zodiac | Neal Stephenson | 9780802143150 |
| EN | The Blue Umbrella | Ruskin Bond | 9788131948576 |
| NL | Storing | Marga Minco | 9789023414919 |
| EN | Nine Stories | J. D. Salinger | 9780316767729 |

## Bestanden en hashes

Lokale pakketmap: outputs/catalog-400-20261130/test-sample-003/. De JSON-selectie staat in versiebeheer. Geen productiemanifest.

| Bestand | SHA256 |
|---|---|
| plan.json | d6aba2ef0e615ee978c7fc4376e0848c0fceab74a905b860aeb2c8805fb099ea |
| apply.sql | 6942e67adf95481e99405b2be63e7cf5e1da7e035e2030b73cad96dd34e173b7 |
| dry-run.sql | 40889228ffa176b2a149947e46082e6107515f24a89b69e0f2306c7006947bec |
| restore.sql | 4ea0765bfba590d9cbc63053087c972116f85ea850e1061a4b09ab07d9aa1777 |
| manifest.json | ca4e0c14a795e49679456a6efda7a12523b7f277b1682e3c2731162da6f36724 |

Voorbereiding: node scripts/catalog400-prepare-reviewed-sample.mjs 003.
Lokale verificatie: node scripts/verify-catalog400-test-sample.mjs 003.

## Hosted uitvoeringsvolgorde en herstel

Eerst actuele preflight opnieuw vergelijken en alle pakket-/selectiehashes controleren. Bij drift stoppen en opnieuw beoordelen; geen nieuwe of gewijzigde gedeelde testauteur stilzwijgend accepteren. Pas via de officiële testbevestiging de afgebakende apply.sql uitvoeren. Het eerste volledige niet-lege commitreceipt onveranderlijk bewaren; daarna113rijen teruglezen en herhalen met0wijzigingen.

Gebruik de echte toegewezen test-ID's voor titel-/auteur-/ISBN-zoeken, originele HTML, bron, scorestatus, sitemap/canonical/robots/hreflang en BreadcrumbList. Controleer alle werkelijk aangeboden covervarianten, decode en identiteit op kaart/detail; mobiel320px/desktop, NL/EN, Paper/Ink, reload/terug. Preview-noindex blijft afzonderlijk.

Na acceptatie uitsluitend deze113acties herstellen met dit gehashte restore.sql en het eerste hostedreceipt, met actuele CAS/FK-controles. Stop bij latere wijzigingen of afhankelijkheden. Geen globale cleanup, gedeelde ouders verwijderen of sequenties terugzetten. Lokale herstelbewijzen zijn geen bewijs dat de hostedtest al is uitgevoerd.
