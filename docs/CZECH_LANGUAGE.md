# Češki jezik (`cs`) – faza 1

Stanje: implementirano na grani `faza1-ceski-jezik`, **nije spojeno u main i nije objavljeno**.

## Što je uključeno
- `i18n/cs.js`: svih 695 ključeva (isti skup ključeva kao `en.js`, iste oznake `{email}`, `{controller}`, `{retention}`).
- `index.html`: izbornik jezika (CS, češka zastava), `DICT_LANGS`, kratki tekstovi (`UI`), početna (`HOME_QUICK`), odgovori, „Moji podaci”.
- `catalog.js`: 120 usluga, 10 kategorija i svi tekstovi „Vize i boravak”; cijene u češkom zapisu (`od 1 490 Kč`).
- `templates.js`: sučelje 13 predložaka (sami dokumenti su već na češkom).
- `site.config.js`, `api/_lang.js`, `api/_notify.js`: nazivi usluga i svih 6 vrsta e-poruka na češkom.
- Migracija `20261214140000_language_czech.sql`: jezik `cs` u provjerama tablica `cases`, `orders`, `data_requests`, `profiles`, `content_overrides` i u okidaču za novog korisnika.
- Testovi `tests/czech.test.js`: potpunost ključeva, oznake, katalog, predlošci, e-poruke, registracija u `index.html`, migracija.

## Redoslijed objave (važno)
1. Prvo primijeniti migraciju (nova baza prihvaća `cs`).
2. Tek onda spojiti granu i objaviti. Bez migracije bi upit ili narudžba poslani na češkom bili odbijeni.

## Poznata ograničenja
- Prijevod je strojno pripremljen i **traži pregled izvornog govornika** prije javnog lansiranja (kao i mk, ro, uk).
- Tekst o pravilima (uvjeti, privatnost) je nacrt; `terms.draftOther` i `privacy.draftOther` ostaju na hrvatskom dok pravnik ne pregleda.
- Chat (AI) odgovara na hrvatskom/rumunjskom; češki način još nije podržan.
- Administracija je i dalje samo na hrvatskom.
- UI testovi (`node tests/ui-check.js`) su prošireni na `cs`, ali ih može pokrenuti samo vlasnik (potreban CDN).
