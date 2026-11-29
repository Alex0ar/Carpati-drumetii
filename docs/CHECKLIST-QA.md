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
- [ ] Cele 10 perechi înainte/după sunt pe Making-of

## Tehnic

- [ ] Un push de test pe `main` pornește deploy-ul, iar schimbarea apare pe site
- [ ] Nu apar mesaje „[shortcode] în lucru” pentru vizitatori
- [ ] Backup-ul final UpdraftPlus e descărcat și pus în Drive

<!-- TODO P5: adaugă verificările de SEO (titluri, descrieri), de accesibilitate și de viteză. -->
