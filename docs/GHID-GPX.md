# Ghid GPX pentru echipă

> **Responsabil: P3.**

Fiecare membru face GPX-urile pentru traseele lui după acest ghid. P3 le verifică pe toate.

## Ce e un GPX

Un fișier XML cu punctele GPS ale traseului. Fiecare punct are latitudine, longitudine și altitudine:

```xml
<trkpt lat="45.4310" lon="25.4600"><ele>2507</ele></trkpt>
```

Din el se desenează linia pe hartă și profilul altitudinal. Abonații îl descarcă și îl folosesc offline.

## Pașii în gpx.studio

1. Deschizi [gpx.studio](https://gpx.studio/app).
2. Alegi unealta de rutare (**Route planning and editing**). Lași **Routing** pornit (tasta F5) și schimbi **Activity** din *Bike* în **Hiking**.
3. Dai click pe start, pe punctele intermediare și pe sosire. Linia se lipește de potecă. Un punct greșit îl tragi în altă parte sau îl ștergi (click pe el → **Delete**).
4. Verifici distanța și diferența de nivel în panoul de jos. Le compari cu o sursă (indicator, ghid, hartă). Te uiți pe hartă să nu fi luat o potecă închisă.
5. Meniul **File → Export…**, cu datele de altitudine păstrate. Acesta e **GPX-ul complet**.
6. Alegi unealta **Minify**, muți glisorul **Tolerance** la circa **0,01 km** (10 m), apeși **Minify** și exporți din nou. Acesta e **GPX-ul public**.
7. Redenumești fișierele după `docs/CONVENTII.md`:
   - public: `traseu-fagaras-balea-negoiu.gpx`
   - complet: același nume plus 4 caractere aleatoare, de ex. `traseu-fagaras-balea-negoiu-x7k2.gpx`
8. Le pui în Drive (`/P?/gpx/`) și le urci în câmpurile traseului: `gpx_public` și `gpx_complet`.
9. Treci coordonatele startului în `start_lat` și `start_lng`, cu 6 zecimale.

Nu pune GPX-ul complet în repo și nu-i spune numele în pagini publice.

## Verificarea (P3)

- [ ] Linia urmează poteca marcată (stratul Waymarked Trails)
- [ ] Traseul nu trece prin porțiuni închise sau interzise
- [ ] Distanța și diferența de nivel sunt plauzibile și se potrivesc cu câmpurile traseului
- [ ] Toate punctele au altitudine, fără salturi mari între puncte
- [ ] GPX-ul public e simplificat, iar cel complet are toate punctele
- [ ] Numele respectă convenția, iar `start_lat` / `start_lng` corespund primului punct

Diferența de nivel diferă ușor între unelte, pentru că fiecare netezește altfel altitudinea.

## Cabanele

`wp-content/plugins/trasee-core/data/cabane.geojson` e un export static. Site-ul nu face cereri live.

1. Deschizi [Overpass Turbo](https://overpass-turbo.eu) și rulezi:
   ```
   [out:json][timeout:90];
   nwr["tourism"="alpine_hut"](43.6,20.2,48.3,29.8);
   out center tags;
   ```
2. Dreptunghiul prinde și țările vecine, deci păstrezi doar punctele din interiorul României.
3. Scoți intrările fără nume, cabanele de vânătoare sau silvice, pensiunile, hotelurile și cele închise sau în ruină.
4. Din etichete păstrezi `name`, `ele` și `phone`. Fiecare punct e un `Feature` de tip `Point`, cu coordonatele în ordinea **longitudine, latitudine**.
5. Cabanele care lipsesc le adaugi manual (de ex. Cabana Bâlea Lac, marcată altfel în OpenStreetMap).

Datele sunt © OpenStreetMap contributors, licență ODbL.

## Atribuirea

Pe orice hartă afișată pe site se vede: „© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA) | © waymarkedtrails.org”.
