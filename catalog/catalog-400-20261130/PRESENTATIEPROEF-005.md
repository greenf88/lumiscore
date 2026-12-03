# Proef005 — veertig aanvullende echte boeken

**Lokaal geslaagd; geen hosted import of acceptatie.**21NL en19EN; de volledige selectie blijft200NL+200andereEN. Geen overlap met de eerdere proeven. Alleen TEST hlvujbrmfdlrfxdjwsmb wordt voorbereid.

227acties:40Works,40edities,25auteurs,120tekst-/cover-/categorierijen en2titelaliassen. 13bestaande auteurs en37publieke Works exact behouden. Alle227acties teruggelezen,herhaalimport0,gecommitteerd herstel en herhaald herstel geslaagd. Latere rijwijzigingen en afhankelijkheden stoppen herstel. Geen accounts,ratings,voortgang of nummerreeksen gewijzigd.

De echte lokale proef vond de ongeldige opslagwaarde mass_market_paperback. De bestaande formaatfunctie zet die expliciete paperbackvorm nu om naar paperback; de precieze bibliografische vorm blijft in het dossier. Geen schemawijziging en geen wijziging aan editie-/indexatiebeleid. Proef004 bleef na regeneratie byte-identiek.

Gedeelde testauteurs met dubbele of ontbrekende bron-ID’s zijn niet aangepast. De betrokken boeken blijven in de400en vragen eigen autoriteitscontrole. TheaBeckman is in deze batch vermeden wegens een eigen eerdere test-Work die nog hersteld moet worden.

## Hashes

ManifestSHA256:b3fd0938c26489d03e380e02352e887c0d383bcb6c449d7db067cb6eacd5367c

plan.json: 3af60ce3cc2aa547939e935d6d6b48384a4aaa2a78c3557f6e680c92cb9cde8a

apply.sql: b7f4614c56b9f439c1ef626f673e42240f9e33a96ffa42a39e7cd98002b1e071

dry-run.sql: 3075d399fc4945ac517bf9043fce0173c4864eedb44cfcb02e555119f0e478f4

restore.sql: 94e49c3bba287a42d2d203bf443b2616cdc5401c51d6ce2b3f70c5b92c4d704f

## Volgorde en herstel

1. Eerst eerder gerichte hosted herstel afronden. Daarna verse duplicate-/auteur-/CAS-voorcontrole en hashes.
2. Officiële testimport; eerste volledige gecommitteerde receipt bewaren,227acties teruglezen,herhaalimport0.
3. Alle40werkelijke boekpagina’s op exactePRPreview:zoeken,kaart/detail,allecovers≤300.000bytes,tekst/bron,scorestatus,SEO,broodkruimels,sitemap en flows. De lokale80broncoverresponses zijn geen vervanging hiervoor.
4. VerseCAS/FK-controle en uitsluitend receiptgebonden gehashte restore. Stop bij latere wijzigingen/afhankelijkheden; teruglezing uitgangsstaat.

Geen productie-ID’s of releaseakkoord. Zie [LOKALE-PROEF005.json](LOKALE-PROEF005.json),[FORMAATCONTROLE-054.json](FORMAATCONTROLE-054.json) en [test-sample-005-selection.json](test-sample-005-selection.json).
