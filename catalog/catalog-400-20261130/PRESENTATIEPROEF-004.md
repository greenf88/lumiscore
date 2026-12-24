# Proef004 — veertig echte voorgestelde boeken

Status: **lokaal geslaagd; geen hosted import of acceptatie**.16NL en24EN, apart van eerdere proeven. TEST alleen: hlvujbrmfdlrfxdjwsmb. Geen productie-ID’s vastgelegd.

224 acties:40Works,40edities,24nieuwe auteurs en120 tekst-/cover-/categorierijen.14bestaande auteurs en35publieke Works blijven exact behouden. Alle224acties teruggelezen; herhaalimport0; gecommitteerd herstel en herhaald herstel geslaagd. Latere rijwijziging of afhankelijkheid stopt de volledige hersteltransactie. Geen accounts,ratings,voortgang of nummerreeksen gewijzigd.

De lokale proef gebruikt de bestaande importer en de werkelijke presentatie-/integriteitsmigraties in PGlite. Dit bewijst geen hosted schema- of browseracceptatie. De broncoversM/L zijn al daadwerkelijk gemeten,gedecodeerd en visueel beoordeeld. Alle aangeboden appvarianten,kaart/detail,HTML,zoekopdrachten,herladen en gecommitteerd hosted herstel volgen pas op test.

## Hashes

Manifest SHA256: ee18bea19878ac2a847d3fc0f97dcdc484cdc142a99c5f0c5bde8a0668fc6996

plan.json: 38c0bcd25ad7617fd12b4aac872cd2c07f8f671d063c0b0f0aca866933ec0567

apply.sql: fd8d8e17b7f2971afad403cc2649c1d39ee738b36c1a1102d867dc1bd0b336c5

dry-run.sql: e7336268024790918092e1393d5ac3bbda8bb9ce9b9f18e03b98175d5e65fcb4

restore.sql: 153484ff1cc3a35544364b581c99cb745a3517f9c082375f8d0b177c9585236c

## Volgorde en herstel

1. Actuele testvoorcontrole op Work/ISBN/auteur, exacte bestandshashes en bestaande35publieke rijen. Bij drift nieuw plan en geraakte proef.
2. Testimport via officiële route; eerste volledige gecommitteerde receipt bewaren, exact teruglezen en herhaalimport0bevestigen.
3. ExactePR-preview met testproject: alle40werkelijke boeken,zoekkaart/detail,allecovers≤300.000bytes,tekst/bron,scorestatus,SEO/broodkruimels,sitemap en representatieve flows.
4. ActueleCAS/FK-voorcontrole; gehashte restore uitsluitend met eerste receipt. Stop bij latere wijzigingen/afhankelijkheden. Teruglezing naar uitgangsstaat.

MargaretAtwood en TheaBeckman zijn uit deze testbatch gehouden wegens ambigue testauteur respectievelijk afhankelijkheid van eigen nog te herstellen vorige proef. Hun cataloguskandidaten blijven afzonderlijk onderzocht. Geen gedeelde fixture-ouders opruimen.

Zie [LOKALE-PROEF004.json](LOKALE-PROEF004.json) en [test-sample-004-selection.json](test-sample-004-selection.json). Geen releaseakkoord gevraagd.
