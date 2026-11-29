# Proiect TIOV: ghid de drumeții în Carpați

Acest repo conține codul site-ului: tema copil `trasee-child` și pluginul `trasee-core`. Conținutul (pagini, trasee, imagini, setări) **nu** stă aici. El se face direct pe site-ul WordPress online, comun pentru toată echipa.

- **Site:** https://carpati-drumetii.infinityfree.me
- **Planul complet și fișele fiecărui membru:** documentul de echipă, https://claude.ai/artifact/VWSThAGTFHC4SXGATFpuKu

---

## Ce e în repo

```
.github/
  workflows/deploy.yml        # la push pe main urcă wp-content/ pe InfinityFree prin FTP
  workflows/verificare.yml    # la PR-uri (opționale) verifică sintaxa PHP și JSON
  pull_request_template.md
wp-content/
  themes/trasee-child/        # tema copil a Twenty Twenty-Five (P1, P4 pentru single-traseu)
  plugins/trasee-core/        # pluginul nostru: hărți, catalog, fișă, paywall, planificator
config/scf/                   # exportul JSON al câmpurilor Secure Custom Fields (P4)
docs/                         # convenții, ghidul GPX, ghidul de imagini, checklist QA
```

## Cine ce deține

Fiecare lucrează **doar în fișierele lui**. Așa nu apar conflicte la merge.

| Fișiere | Responsabil |
|---|---|
| `wp-content/themes/trasee-child/` (`theme.json`, `style.css`, `functions.php`, `parts/`, `patterns/`) | P1 |
| `wp-content/themes/trasee-child/templates/single-traseu.html` | P4 |
| `trasee-core/includes/shortcode-harta-traseu.php`, `shortcode-harta-toate.php`, `assets/js/harta.js`, `data/cabane.geojson` | P3 |
| `trasee-core/includes/shortcode-catalog-trasee.php`, `shortcode-fisa-traseu.php`, `assets/js/catalog.js`, `config/scf/` | P4 |
| `trasee-core/includes/shortcode-descarcare-gpx.php` | P2 |
| `trasee-core/includes/shortcode-planificator-tura.php`, `assets/js/planificator.js` | P5 |
| `trasee-core/trasee-core.php`, `includes/helpers.php`, `includes/assets.php`, `includes/gpx-upload.php`, `.github/` | P1 |
| `docs/GHID-GPX.md` | P3 |
| `docs/CHECKLIST-QA.md` | P5 |

Dacă ai nevoie să schimbi un fișier comun, de exemplu `assets/css/trasee-core.css`, spune pe grup înainte.

---

## Fluxul de lucru

Fiecare urcă direct pe `main`. Nu e nevoie de Pull Request sau de aprobare.

1. **Iei ultima versiune de pe `main`:**
   ```bash
   git checkout main
   git pull
   ```
2. **Lucrezi și testezi local**, pe site-ul din Local (vezi mai jos).
3. **Faci commit și urci pe `main`:**
   ```bash
   git add wp-content/plugins/trasee-core/includes/shortcode-harta-traseu.php
   git commit -m "Adaugă harta traseului cu OpenTopoMap"
   git pull --rebase
   git push
   ```
   `git pull --rebase` aduce întâi ce au urcat colegii între timp. Dacă `git push` dă eroare („rejected”), înseamnă că cineva a urcat chiar atunci: dai din nou `git pull --rebase`, apoi `git push`.
4. **GitHub Action urcă automat** `wp-content/` pe site în 1–2 minute. Urmărești în tab-ul **Actions** că a reușit.
5. **Verifici pe site-ul online** că schimbarea a apărut.

**Opțional, pentru schimbări mari sau când vrei o părere:** lucrezi pe un branch (`git checkout -b feature/p3-harta-traseu`), îl urci și deschizi un Pull Request. Verificarea `verificare` rulează pe PR, un coleg se uită pe cod, apoi faci merge.

**Reguli**
- Fiecare push pe `main` ajunge pe site imediat, fără review. Urcă doar ce ai testat local.
- Dacă deploy-ul eșuează la verificarea PHP, nimic nu se urcă pe site. Repari eroarea și urci din nou.
- Nu se pun în repo parole, chei Stripe, `wp-config.php`, baze de date sau imagini mari. Imaginile și PSD-urile stau în Google Drive.
- Pe site-ul online **nu se folosește Site Editor-ul** pentru șabloane sau stiluri. Ele vin din tema din repo, altfel baza de date suprascrie fișierele.
- Mesajele de commit se scriu la imperativ, în română: „Adaugă filtrul pe masiv”, „Repară profilul pe mobil”.

---

## Setup local (o singură dată, fiecare membru)

1. Instalează [Local](https://localwp.com) (gratuit) și creează un site nou, numit `trasee` (PHP 8.x, setările implicite).
2. În WordPress-ul local, instalează temele și pluginurile folosite pe site:
   - Twenty Twenty-Five (Aspect → Teme; dacă nu e deja instalată, „Adaugă tema”)
   - Secure Custom Fields
   - Paid Memberships Pro
   - Create Block Theme (doar P1, ca să exporte modificările de temă în fișiere)
3. Clonează repo-ul:
   ```bash
   git clone <URL-ul repo-ului de pe GitHub> ~/proiecte/trasee
   ```
4. **Leagă tema și pluginul** din repo de site-ul local, cu symlink-uri. Astfel, ce modifici în repo se vede imediat pe site-ul local.

   **macOS / Linux:**
   ```bash
   ln -s ~/proiecte/trasee/wp-content/themes/trasee-child "$HOME/Local Sites/trasee/app/public/wp-content/themes/trasee-child"
   ```
   ```bash
   ln -s ~/proiecte/trasee/wp-content/plugins/trasee-core "$HOME/Local Sites/trasee/app/public/wp-content/plugins/trasee-core"
   ```

   **Windows** (Command Prompt pornit ca Administrator; înlocuiește `NUME` și calea repo-ului):
   ```bat
   mklink /D "C:\Users\NUME\Local Sites\trasee\app\public\wp-content\themes\trasee-child" "C:\proiecte\trasee\wp-content\themes\trasee-child"
   mklink /D "C:\Users\NUME\Local Sites\trasee\app\public\wp-content\plugins\trasee-core" "C:\proiecte\trasee\wp-content\plugins\trasee-core"
   ```
5. În WordPress-ul local activezi tema **Trasee Child** și pluginul **Trasee Core**.
6. Ca să testezi traseele, importi câmpurile din `config/scf/` (SCF → Tools → Import) și creezi 1–2 trasee de test cu GPX.

---

## Deploy automat (P1, o singură dată)

1. În panoul InfinityFree, la **FTP Details**, iei host-ul, utilizatorul și parola FTP.
2. Pe GitHub: Settings → Secrets and variables → Actions → **New repository secret**. Adaugi:
   - `FTP_SERVER` (de ex. `ftpupload.net`)
   - `FTP_USERNAME`
   - `FTP_PASSWORD`
3. Adaugi colegii ca colaboratori (Settings → Collaborators), ca să poată urca pe `main`. Branch-ul `main` nu e protejat.
4. Urci un commit de test pe `main` și verifici în tab-ul **Actions** că deploy-ul a reușit.

Deploy-ul urcă doar fișierele din `wp-content/` din repo, în `/htdocs/wp-content/` pe server. Nu atinge `uploads/`, alte pluginuri sau baza de date. Prima rulare urcă tot. Următoarele urcă doar ce s-a schimbat.

Dacă un deploy strică site-ul, anulezi commit-ul vinovat și urci anularea. Deploy-ul pornește din nou cu versiunea bună:
```bash
git revert <id-ul-commitului>
git push
```
Id-ul îl găsești cu `git log --oneline`.
