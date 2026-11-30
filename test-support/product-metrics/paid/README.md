# Vijf betaalde tests: first-party meetpakket

Basis: `975b9dc749862f0f8e441e934ce805eb8743184e`. Geen wijziging aan Meta, budget, catalogus, accounts of beoordelingen. De vijf URL-tags zijn uitsluitend een voorstel; toepassing in Meta vereist het afzonderlijke specifieke akkoord van Rick. €44,18 blijft geblokkeerd.

## Wat wordt geteld?

- `paid_arrival`: een documententry met geldige, al actieve analysetoestemming en exact passende advertentietags. Herladen telt maximaal éénmaal per bestaande consentgrant/advertentie. Een nieuwe toestemming speelt een eerdere aankomst niet opnieuw af.
- `guest_round_started`: de eerste echte gastbeslissing (beoordelen **of overslaan**) in een gastvoorkeurenronde. `guest_round_completed`: tien geldige lokale voorkeurbeoordelingen; geen opgeslagen accountbeoordelingen. Voor betaalde herkomst maximaal één start/afronding per consentgrant/ad, onafhankelijk van herladen, taalwissel of herstart. Dit zijn consentvensters met een actie, geen personen of aantallen rondes.
- `taste_round_started/completed`: bestaande, bevestigde insert/completion-transities van accountrondes. Deze blijven rondes; niet optellen bij gastvensters als unieke bezoekers.
- `account_created`: uitsluitend een daadwerkelijke nieuwe `auth.users`-rij. Een mislukte/teruggedraaide transactie, bestaande login, bestaande-accountrespons, resend, herhaling of metadata-update telt niet als nieuw account.
- `account_email_confirmed`: de eerste bevestiging van dat nieuwe account binnen hetzelfde geldige, niet-ingetrokken meetvenster. Later of op een ander traject bevestigde accounts zijn onbekend voor deze advertentiemeting.

Een consentgrant duurt maximaal 30 minuten. Alleen vaste enums en de vijf ad-ID's worden bewaard. Er is geen permanent bezoekers-ID, fingerprint, marketing-SDK of koppeling met Meta-LPV. Laatste geldige advertentielanding in hetzelfde tabblad bepaalt herkomst. Het venster schuift niet op door een pageview. Afzonderlijke gebeurtenistypen bewijzen geen gekoppelde personenfunnel; percentages, unieke personen, consentdekking en historische conversies blijven onbekend.

## Beperkte registratiekoppeling

De server controleert eerst de bestaande toestemming en de geïnstalleerde capability via de bestaande consent-RPC (maximaal 300 ms; fout = registratie zonder meting). Alleen dan gaat een klein attributieobject mee met de signupaanvraag. Een BEFORE-trigger verwijdert dat object uit Auth-metadata en telt de werkelijke insert in dezelfde transactie. De nieuwe private tabel `product_metrics.pending_signups` bevat tijdelijk een onomkeerbaar afgeleid accountreceipt, de bestaande grant, vaste context en vervaltijd. Dit is een tijdelijke pseudonieme koppeling voor bevestiging, geen anonieme data of openbare gebruikerstoegang.

Intrekken verwijdert wachtende koppelingen. Logisch verval volgt de grant (maximaal 30 min). De bestaande PR51-cleanup verwerkt deze tabel in dezelfde begrensde batches. Fysieke verwijdering kan achterlopen wanneer die job faalt; geen nieuwe cron. Aggregaten/canonieke receipts houden het bestaande 90-dagenbeleid. Geen e-mail, naam, IP, account-ID, score of zoektekst in meetdimensies of openbare rapporten.

## Installatie en compatibiliteit

1. Controleer exacte codehead, CI, main, productiealias en manifest. Lees de vijf bestaande functiedefinities/ACL's terug. Stop bij drift. Leg bestaand Ready-deployment vast.
2. SQL **eerst**: de officiële Supabase-migratieroute op het exacte project; zet binnen de transactie `lumiscore.metrics.release_target` op dat project. De SQL controleert de bestaande hashes en ACL's. Nieuwe objecten: één private tabel met twee indexes plus PK, RLS/FORCE RLS/default deny; één owner-only triggerfunctie; één BEFORE-trigger op `auth.users`. Bestaande wijzigingen: `valid_context`, `record_event`, `record_product_event_v1`, `consent`, `cleanup`. Geen nieuwe privileges, exposed RPC's, policies, externe tracker, configuratie of scheduler.
3. Oude code werkt na installatie ongewijzigd en maakt geen betaald signupobject. Publiceer daarna uitsluitend de beoordeelde code. Controleer Ready/SHA/domein en normale gast-/accountflow zonder proefdata in productie. Code zonder installatie faalt voor betaalde signupmeting gesloten via de capabilitycontrole; normale registratie blijft beschikbaar.
4. Leg werkelijk code-actief-vanaf vast. Nieuwe native tags worden pas **afzonderlijk** door Social toegepast na specifiek Rick-akkoord. Leg ook per ad het werkelijke tag-actief-vanaf vast. Geen terugvulling van verkeer vóór die tijden.

Test gebruikt uitsluitend `hlvujbrmfdlrfxdjwsmb`; productie `qvplwejffhjvxaypmjut`. Test heeft al de drie validators van Draft-PR162. Daarom gebruikt de testpatch zijn eigen actuele uitgangshashes en behoudt hij die uitbreidingen. De productiepatch bevat PR162 niet.

## Rapportbron

`report.sql` is een read-only query voor de bestaande bevoegde operatorroute, geen publieke API/view. Gebruik een expliciet UTC-datumbereik en controleer de bestaande `monitor.sql` erbij. `scripts/report-paid-conversion.mjs` rendert een geautoriseerde aggregate-export met `readSucceeded`, `period`, `activatedAt`, `taggedAt` per ad, `rows` en eventueel `knownRejected`.

Ontbrekende activatie, ontbrekende tags of mislukte query = **null**, geen nul. Een echte nul vereist een geslaagde opslagquery én vastgelegd actief meetbereik. De bestaande opslag is per UTC-dag; geen exacte 09:00-CET-flightgrenzen uit deze totalen afleiden. Vergelijk kosten alleen over aantoonbaar overeenkomende periodes en populaties. Geen opt-in-acties delen door Meta-LPV alsof bezoekers zijn gekoppeld.

## Herstel

Publiceer bij een coderegressie het vastgelegde vorige Ready-deployment terug. Laat de compatibele meetinstallatie en cleanup staan. Stop native tagging afzonderlijk volgens de toepasselijke advertentiebevoegdheid; verander zelf geen advertentie.

Volledig schemaherstel: herstel **eerst de oude code**, laat lopende registratieverzoeken aflopen, en controleer opnieuw hashes/ACL's/trigger/tabel. Het gehashte restorebestand stopt bij latere wijzigingen of niet-lege wachtende attributie. Verwijder geen rijen om die guard te passeren. Laat bestaande cleanup logische vervallen koppelingen opruimen en lees daarna onafhankelijk terug. Restore verwijdert alleen de eigen lege tabel, trigger/functie en herstelt exact vijf bestaande functies. Geen CASCADE, ratings/accounts/counters verwijderen of nummering resetten. Reeds verzamelde aggregaten blijven bestaan; herstel draait die niet terug.

## Grenzen

Geen bewijs van livewerking vóór productiecontrole; geen terugwerkende conversieclaims. Consentweigering, privacyheaders, ongetagde bezoekers, verloren requests, verlopen vensters en late e-mailbevestiging blijven onbekend. De aanvullende registratiekoppeling en SQL-installatie moeten als concreet releaseonderdeel worden beoordeeld; niet stilzwijgend meeleveren met een andere PR.
