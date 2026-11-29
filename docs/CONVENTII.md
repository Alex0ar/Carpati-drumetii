# Convenții

Aceleași nume peste tot: în WordPress, în cod și în Drive. Dacă vrei să schimbi o convenție, o propui pe grup și o actualizezi aici.

## Nume de fișiere

| Ce | Format | Exemplu |
|---|---|---|
| Imagine finală (pe site) | `pX-pagina-descriere.webp` | `p3-masive-panorama.webp` |
| Imagine sursă (în Drive) | același nume, `.psd` | `p3-masive-panorama.psd` |
| GPX public | `traseu-masiv-nume.gpx` | `traseu-bucegi-valea-cerbului.gpx` |
| GPX complet (abonați) | numele public + sufix aleator | `traseu-bucegi-valea-cerbului-x7k2.gpx` |

## Git

- Se urcă direct pe `main`, după `git pull --rebase`. Fiecare push ajunge pe site în 1–2 minute.
- Commit: imperativ, în română, o idee pe commit: „Adaugă filtrul pe dificultate”.
- Dacă folosești totuși un branch (opțional, pentru schimbări mari): `feature/pX-ce-face`, de exemplu `feature/p4-catalog-filtre`. Pentru reparații: `fix/pX-ce-repara`.

## Tipul de conținut Traseu (Secure Custom Fields, P4)

- **Cheia tipului de conținut:** `traseu`. Slug-ul din URL e tot `traseu` (`/traseu/omu-valea-cerbului/`).
- **Arhiva tipului e oprită** (`has_archive` = false). Pagina `/trasee/` e pagina noastră cu `[catalog_trasee]`, iar o arhivă cu același slug ar intra în conflict cu ea.
- **Taxonomii:**
  - `masiv`: `bucegi`, `fagaras`, `retezat`, `piatra-craiului`, `ceahlau`
  - `dificultate`: `usor`, `mediu`, `dificil`

**Câmpuri** (numele sunt folosite în cod, deci nu se schimbă):

| Nume câmp | Etichetă | Tip | Unitate |
|---|---|---|---|
| `distanta_km` | Distanță | Number | km |
| `durata_ore` | Durată | Number | ore |
| `diferenta_nivel_m` | Diferență de nivel | Number | m |
| `altitudine_max_m` | Altitudine maximă | Number | m |
| `punct_plecare` | Punct de plecare | Text | |
| `marcaj` | Marcaj | Text | ex. „bandă roșie” |
| `sezon` | Sezon recomandat | Select | |
| `start_lat` | Latitudine start | Number | grade |
| `start_lng` | Longitudine start | Number | grade |
| `gpx_public` | GPX public (simplificat) | File | |
| `gpx_complet` | GPX complet (abonați) | File | |

## Niveluri Paid Memberships Pro (P2)

Pe site, ID-urile sunt cele de mai jos și sunt trecute în codul din `trasee_niveluri_platite()` (`includes/helpers.php`). Dacă se schimbă, se schimbă în ambele locuri:

| ID | Nivel | Preț | Tip |
|---|---|---|---|
| 2 | Drumeț Lunar | 19 lei/lună | recurent |
| 3 | Drumeț Anual | 149 lei/an | recurent |
| 4 | Pas de weekend | 9 lei | plată unică, expiră după 3 zile |

„Cont gratuit” are ID-ul 1 (nivelul „Free” creat la instalare, redenumit). Nu e nivel plătit, deci nu apare în `trasee_niveluri_platite()`.

## Pagini și slug-uri

| Pagină | Slug | Resp. |
|---|---|---|
| Acasă | pagina principală | P1 |
| Despre noi & Making-of | `/despre-noi/` | P1 |
| Contact | `/contact/` | P1 |
| Abonament & Prețuri | `/abonament/` | P2 |
| Jurnal de ture | `/jurnal/` | P2 |
| Ture ghidate | `/ture-ghidate/` | P2 |
| Hartă interactivă | `/harta/` | P3 |
| Masivele Carpaților | `/masive/` | P3 |
| Hărți offline & GPX | `/harti-offline-gpx/` | P3 |
| Trasee | `/trasee/` | P4 |
| Traseu individual | `/traseu/<nume>/` | P4 + toți |
| Cabane & cazare | `/cabane-cazare/` | P4 |
| Echipament & sfaturi | `/echipament/` | P5 |
| Ghid marcaje turistice | `/marcaje/` | P5 |
| Siguranță pe munte & Salvamont | `/siguranta/` | P5 |
| Planificator de tură | `/planificator/` | P5 |
| Termeni & condiții (bonus) | `/termeni/` | P2 |
| Confidențialitate & cookies (bonus) | `/confidentialitate/` | P2 |

## Shortcode-uri

| Shortcode | Unde | Resp. |
|---|---|---|
| `[harta_traseu]` | șablonul de traseu | P3 |
| `[harta_toate]` | Hartă interactivă | P3 |
| `[catalog_trasee]` | Trasee; `[catalog_trasee limita="3" filtre="nu"]` pe Acasă | P4 |
| `[fisa_traseu]` | șablonul de traseu | P4 |
| `[descarcare_gpx]` | șablonul de traseu | P2 |
| `[planificator_tura]` | Planificator de tură | P5 |
