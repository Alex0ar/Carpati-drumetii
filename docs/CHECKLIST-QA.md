# Checklist QA

> **Responsabil: P5.** Se completează și se trimite echipei la M1 (6 dec). Verificarea finală se face pe 17 dec.

## Pagini

- [ ] 16 pagini distincte publicate (lista din `docs/CONVENTII.md`)
- [ ] Toate se pot deschide din meniu
- [ ] Paginile bonus: Termeni, Confidențialitate, cel puțin 8 trasee, paginile PMPro

## Mobil (360, 390 și 414 px în DevTools, plus 2 telefoane reale)

- [ ] Fără scroll orizontal la 360 px
- [ ] Meniul hamburger se deschide și se închide
- [ ] Textul se citește fără zoom
- [ ] Butoanele și link-urile au cel puțin 44 px înălțime
- [ ] Imaginile nu ies din ecran
- [ ] Lighthouse pe mobil: Accesibilitate ≥ 90, Best Practices ≥ 90

## Hărți

- [ ] Pe fiecare traseu se văd harta, stratul de trasee marcate, linia și profilul altitudinal
- [ ] Atribuirea e vizibilă
- [ ] Pe telefon, harta nu blochează scroll-ul paginii
- [ ] Pe Hartă interactivă, filtrul pe masiv funcționează

## Plăți (card de test 4242 4242 4242 4242)

- [ ] Drumeț Lunar: plata trece, apare descărcarea GPX
- [ ] Drumeț Anual: plata trece, apare descărcarea GPX
- [ ] Pas de weekend: plata trece și expiră după 3 zile
- [ ] Un vizitator delogat vede teaser-ul, fără link spre GPX-ul complet
- [ ] Articolul premium din Jurnal se vede doar cu abonament
- [ ] Payment Link-ul pentru Ture ghidate deschide plata Stripe de test

## Imagini

- [ ] 10 imagini prelucrate, toate în WebP și cu text alternativ
- [ ] Originalul și PSD-ul fiecăreia sunt în Drive
- [ ] Cele 10 imagini prelucrate apar pe paginile lor (vezi `docs/GHID-IMAGINI.md`)

## Tehnic

- [ ] Un push de test pe `main` pornește deploy-ul, iar schimbarea apare pe site
- [ ] Nu apar mesaje „[shortcode] în lucru” pentru vizitatori
- [ ] Backup-ul final UpdraftPlus e descărcat și pus în Drive

## Planificator de tură

- [ ] 10 km și 600 m urcare afișează 3 h de mers și 30 min pentru pauze.
- [ ] Câmpurile obligatorii goale și valorile negative sunt respinse.
- [ ] Bifele se păstrează după reîncărcarea paginii.
- [ ] Cu JavaScript dezactivat, formula și lista rămân disponibile.

## Accesibilitate

- [ ] Navigarea cu Tab ajunge la meniu, câmpuri, bife și butoane, cu focus vizibil.
- [ ] Câmpurile au etichete, iar cititorul de ecran anunță rezultatul planificatorului.
- [ ] Titlurile sunt ierarhizate, iar textul și controalele au contrast suficient.

## SEO și performanță

- [ ] Fiecare pagină publică are un titlu distinct și o descriere relevantă în Slim SEO.
- [ ] URL-urile canonice și sitemapul includ paginile destinate indexării.
- [ ] Linkurile interne se deschid fără erori 404, inclusiv cele din meniu și subsol.
- [ ] Lighthouse pe mobil este rulat pentru Acasă, Planificator și o fișă de traseu. Se notează URL-ul, scorurile și problemele de remediat.
- [ ] Verificăm greutatea imaginilor, încărcarea de resurse inutile și deplasările de conținut la încărcare.
