# Nederlandse introducties voor 33 reeks- en collectiepagina’s

Bij proef 014 toonden 33 Nederlandse pagina’s een generieke introductie. De route verving de opgeslagen beschrijving voor iedere Nederlandse collectie. Voor 31 gevallen bestond al een beoordeelde Nederlandse tekst. De twee reeksen van Raymond E. Feist hadden alleen een Engelse versie. [Officieel reeksoverzicht van Raymond E. Feist](https://www.crydee.com/raymond-feist/book-series)

De wijziging geeft 26 reeksen en zeven verhaalwerelden een Nederlandse introductie met bronlinks. De tekst noemt per collectie de relevante hoofdpersonen, delen of samenhang. Een controle op taal, slug, naam, type en oorspronkelijke opgeslagen beschrijving zorgt dat de tekst bij de juiste collectie blijft horen. Dezelfde informatie komt in de zichtbare pagina, metabeschrijving en de passende CollectionPage- en BookSeries-gegevens. Andere redactionele gidsen houden voorrang.

De bestaande keuzes voor canonical, hreflang, sitemap en indexering komen nog steeds uit de beschikbaarheid van de boeken en het bestaande beleid. De nieuwe teksten zijn geen reden om een andere taalvariant toe te voegen. Reeksen met één beschikbaar boek kregen geen extra titels of fictieve delen.

Het gerichte testherstel van proef 014 is uitgevoerd vóór het codewerk. De teruglezing bevestigt dat alle 1.316 eigen proefrijen zijn verwijderd en de bestaande auteurs, Works en collecties behouden zijn. [Testimport en herstel](TEST-BATCH-014-20261221.md)

De lokale HTTP-test gebruikt de echte app op loopback met de 33 opgeslagen collectiedefinities als fixture. Alle Nederlandse routes hebben de eigen introductie en bronlinks in de oorspronkelijke HTML. De test controleert metadata, broodkruimels, boeklinks, schema en sitemap. De 33 Engelse controles behouden hun bedoelde noindexstatus bij ontbrekende Engelse edities. Een onbekende collectie geeft 404. De bestaande generieke Nederlandse fallback blijft beschikbaar voor collecties zonder een beoordeelde tekst.

De acht Edge-controles voor Reders & Reders en The Serpentwar Saga zijn geslaagd op 320 en 1280 pixels in Paper en Ink. Intro’s en bronlinks waren zichtbaar zonder horizontale overloop. Het getoonde aantal boeken komt uit de loopbackfixture. De 712 regressietests, TypeScript, de gerichte lintcontrole en de lokale productiebuild zijn geslaagd.

`node scripts/test-reviewed-dutch-series-http.mjs` voert de controle opnieuw uit. Het bewijs staat onder `outputs/catalog-400-20261130/dutch-series-20261221/`. Voor het terugdraaien van de introducties volstaat het terugzetten van de code en de tekstgegevens van deze wijziging. Er is geen databasemigratie.
