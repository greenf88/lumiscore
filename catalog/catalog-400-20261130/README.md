# Catalogusuitbreiding: 200 NL + 200 andere EN Works

**Draft PR #167 — selectie en acceptatie in uitvoering. Geen productie-import of releaseakkoord.**

Bijgewerkt op 21 december 2026. De [testimport van 200 boeken](TEST-BATCH-014-20261221.md) is gecommitteerd op `hlvujbrmfdlrfxdjwsmb`. Het eerste volledige commitbewijs is bewaard. Alle 1.316 acties komen overeen en de herhaalimport geeft nul wijzigingen. De actuele Draft PR #167 staat op `5acf5376e5c85973363748871ef275eb31a79ac8`.

| Onderdeel | Aantal | Bewijs en betekenis |
|---|---:|---|
| Conceptselectie | 200 NL + 200 andere EN | 400 unieke voorstellen; eerdere dubbele voorstellen zijn vervangen |
| Identiteit en oorspronkelijke tekst beoordeeld | 400 | Dit sluit resterende editie-, reeks- en covervragen niet af |
| Publieke bronvermelding beoordeeld | 398 | Twee concrete bronvragen blijven open |
| Editie zonder vastgelegd bibliografisch conflict | 395 | Geen zelfstandige hosted acceptatie |
| Volledig op test geaccepteerd vóór proef 014 | 192 | 116 NL en 76 EN, inclusief gecommitteerd herstel |
| Proef 014 | 200 | 77 NL en 123 EN. Oorspronkelijke HTML, zoeken en sitemaps geslaagd. Zie het testverslag voor browser- en herstelstatus |
| Productie-import / releasegoedkeuring | 0 | Geen productiegegevens gewijzigd |

[ACCEPTATIE-STATUS.json](ACCEPTATIE-STATUS.json) bevat per boek titel, auteur, ISBN, taal, bron en resterende voorwaarden. Proef 014 houdt de eerste 192 boeken apart. Ook zijn acht aanvullende dossiers aangehouden. De geverifieerde oorspronkelijke publicatiejaren staan in [het jaaronderzoek](first-publication-followup-20261221.json).

## Hosted bewijs en herstel

| Proef | Boeken | Acties | HTML / zoeken | Gedecodeerde coverbodies | Grootste body | Gericht herstel |
|---|---:|---:|---:|---:|---:|---|
| 001 | 5 | 29 + afzonderlijke bronpatch 2 | 30 | 40 | 44.643 bytes | Geslaagd, patch eerst |
| 002 | 6 | 36 | 36 | 48 | 68.834 bytes | Geslaagd |
| 003 | 20 | 113 | 120 | 160 | 70.690 bytes | Geslaagd |
| 004 | 40 | 224 | 240 | 320 | 74.546 bytes | Geslaagd |
| 005 | 40 | 227 | 248 | 320 | 96.554 bytes | Geslaagd |
| 006 | 37 | 203 | 222 | 296 | 85.497 bytes | Geslaagd |
| 007 | 11 | 63 | 66 | 88 | 47.941 bytes | Geslaagd |
| 008 | 14 | 76 | 84 | 112 | 66.225 bytes | Geslaagd |
| 009 | 3 | 18 | 18 | 24 | 60.730 bytes | Geslaagd |
| 010 | 13 | 75 | 78 | 104 | 84.843 bytes | Geslaagd |
| 011 | 3 | 18 | 22 | 24 | 47.893 bytes | Geslaagd op 21 december |

Alle eerste volledige commitreceipts blijven bewaard. Alle acties zijn teruggelezen en herhaalimports wijzigen nul rijen. Bij proeven 001–010 zijn alleen eigen rijen hersteld met vergelijking van volledige rijen en controle op latere afhankelijkheden. Bestaande auteurs en Works zijn behouden. Geen accounts, ratings of voortgang gewijzigd. Normale nummering gebruikt; sequences niet teruggezet.

Proef 011 betreft Modern Romance, The Guernsey Literary and Potato Peel Pie Society en Factfulness. De drie pagina’s, zeven auteurszoekopdrachten, samenvattingen en bronnen zijn gecontroleerd. Op 21 december is het gerichte herstel gecommitteerd. Alle 18 rijen zijn teruggelezen en komen overeen met de oorspronkelijke toestand. Zie [HOSTED-PROEF011.json](HOSTED-PROEF011.json).

Zie [actueel checkpoint](CHECKPOINT-070.json), [herstel van 001 en 003](HERSTELBEWIJS-058.json) en HOSTED-PROEF002.json t/m HOSTED-PROEF011.json. Historische vermeldingen van open herstel bij 001–010 zijn opgevolgd door de gedateerde herstelbewijzen in het checkpoint. Een oud bewijsbestand wordt niet achteraf herschreven als nieuwe waarneming.

Proef 014 draait op applicatiehead `5acf5376e5c85973363748871ef275eb31a79ac8` op de [Ready test-Preview](https://lumiscore-amp1u2x25-rgkgroeneveld-9102.vercel.app). De latere selectie- en testwijzigingen staan lokaal. De uiteindelijke bewijshead krijgt een eigen CI-resultaat.

SEO-controles omvatten oorspronkelijke HTML, canonical in de head, robots, taalalternatieven, één H1, Book/Person/WebPage en BreadcrumbList, en juiste test-sitemapselectie. Preview-headernoindex blijft apart van applicatiebeleid. Bij eerdere proeven 004 en 006 is de sitemapselectie via een verse cachekey bewezen; dat is geen claim dat de gewone sitemap-URL toen ververst was. Bij latere proeven staat de precieze cachewaarneming in het eigen verslag. Gesimuleerde Googlebot-UA's zijn geen echte Google-crawls. Mobiele viewporttests zijn geen fysieke telefoonproeven.

## Nieuwe broncontrole en lokale proeven

[EDITIECONTROLE-068.json](EDITIECONTROLE-068.json) heropent de fysieke binding van De macht van een koopmansprins: uitgever/auteur en fysieke boekhandelsrecords spreken elkaar tegen. Formaat en drukdatum blijven onbekend. De kleine broncover is niet geaccepteerd voor detail.

[EDITIECONTROLE-069.json](EDITIECONTROLE-069.json) bevestigt de exacte hardcovers Dubbelliefde en Dagboek voor mijn dochter met brongegevens en onafhankelijke coververgelijking. Bij De blinde fotograaf is de geselecteerde e-bookcover aantoonbaar verkeerd voor de paperback; deze cover is afgekeurd. Het jaarconflict blijft open. Ratten blijft aangehouden wegens een onopgeloste druk en een inmiddels verdwenen bronpagina.

[EDITIECONTROLE-070.json](EDITIECONTROLE-070.json) kiest voor twee ongewijzigde Work-identiteiten beter onderbouwde Engelse paperbackedities: The Blue Castle (9780735265233) en When You Are Engulfed in Flames (9780316154680). De laatste blijft aangehouden voor onafhankelijke bevestiging van het historische coverontwerp. Drie aanvullende Feist-reeksposities zijn brongebonden vastgesteld. Klauw van de Zilverhavik en Dochter van het Keizerrijk blijven vanwege te kleine detailbeelden aangehouden. De kaarttekst Book 5 op Boekanier des konings hoort bij een bredere reeks; de voorgestelde relatie betekent uitdrukkelijk Krondors Sons 2, geen universele leesvolgorde.

COVERCONTROLE-023/024/025.json bewaren de gemeten bronbodies en visuele besluiten. Nieuwe uitgeversbeelden worden alleen als lokaal vergelijkingsbewijs gebruikt. Geen nieuwe hergebruikrechten of app-opslag geclaimd.

| Lokale proef | Echte voorgestelde boeken | Acties | Resultaat |
|---|---|---:|---|
| 012 | De schaduw van een duistere koningin; Dubbelliefde; Dagboek voor mijn dochter | 18 | Volledig teruggelezen, herhaalimport nul, gecommitteerd herstel en herhaald herstel geslaagd |
| 013 | Boekanier des konings; The Blue Castle | 12 | Dezelfde controles geslaagd; bestaande auteurs behouden |

[LOKALE-PROEF-012.json](LOKALE-PROEF-012.json) en [LOKALE-PROEF-013.json](LOKALE-PROEF-013.json) zijn expliciet lokale PostgreSQL-proeven. Ze bewijzen geen hosted presentatie. De bestaande importer ondersteunt nu alleen na expliciete keuze toevoegingen aan collections en collection_books, met volledige rijguards, normale IDs en herstel dat bij latere CASCADE-kinderen stopt. Geen DDL of wijzigingen aan bestaande relaties. De nieuwe collectiepagina's, taalpresentatie, navigatie, BookSeries en geschiktheid voor de smaaktest moeten vóór release nog hosted worden beoordeeld. Geen massale nieuwe indexeerbare hubs.

## Tests en vervolg

548 gerichte tests slagen, inclusief de 400 lokale SEO- en broodkruimelprojecties, reeksbindingen, importerherstel en afwijzing van verkeerde editiecovers. Lint, typecheck en volledige CI voor de uiteindelijke bewijshead worden afzonderlijk vastgelegd.

De volledige read-only productiecontrole van 1 december vond nul exacte bron-Work-/ISBN-conflicten bij 10.465 Works en 11.321 edities. De twee nieuwe alternatieve ISBN's zijn opnieuw read-only gecontroleerd op 3 december: geen match. Dit vervangt geen verse integrale voorcontrole vlak vóór een eventuele productie-import.

Het [verslag van proef 014](TEST-BATCH-014-20261221.md) vermeldt de actuele acceptatiepunten. Het gerichte herstel van de proef gebruikt het eerste commitbewijs en stopt bij latere wijzigingen of afhankelijkheden.

De opvolging voor de [33 Nederlandse reeks- en collectieintroducties](NEDERLANDSE-REEKSINTRODUCTIES.md) beschrijft de afgebakende codewijziging en de lokale HTML-controle.
