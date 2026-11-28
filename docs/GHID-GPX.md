# Ghid GPX pentru echipă

> **Responsabil: P3.** Schelet de completat până la M1 (6 dec), cu capturi din gpx.studio.

Fiecare membru face GPX-urile pentru traseele lui după acest ghid. P3 le verifică pe toate.

## Ce e un GPX

Un fișier XML cu punctele GPS ale traseului. Fiecare punct are latitudine, longitudine și altitudine:

```xml
<trkpt lat="45.4310" lon="25.4600"><ele>2507</ele></trkpt>
```

Din el se desenează linia pe hartă și profilul altitudinal. Abonații îl descarcă și îl folosesc offline.

## Pașii

1. Deschizi [gpx.studio](https://gpx.studio/app).
2. Pornești rutarea pe poteci, în profilul de drumeție. <!-- TODO P3: captură cu setarea -->
3. Dai click pe start, pe punctele intermediare și pe sosire. Linia se lipește de potecă.
4. Verifici distanța și diferența de nivel în profil. Le compari cu o sursă (marcaj, ghid, hartă).
5. Exporți GPX-ul cu altitudine. Acesta e **GPX-ul complet**.
6. Cu funcția „reduce points” obții **GPX-ul public**, simplificat. <!-- TODO P3: valoarea recomandată -->
7. Redenumești fișierele după `docs/CONVENTII.md`. GPX-ul complet primește un sufix aleator.
8. Le pui în Drive (`/P?/gpx/`) și le urci în câmpurile traseului: `gpx_public` și `gpx_complet`.
9. Treci coordonatele startului în `start_lat` și `start_lng`.

## Verificarea (P3)

- [ ] Linia urmează poteca marcată (stratul Waymarked Trails)
- [ ] Distanța și diferența de nivel sunt plauzibile
- [ ] GPX-ul public e simplificat, iar cel complet are toate punctele
- [ ] Numele respectă convenția

## Cabanele

<!-- TODO P3: interogarea folosită în Overpass Turbo și pașii de export în data/cabane.geojson. -->

## Atribuirea

Pe orice hartă afișată pe site se vede: „© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA) | © waymarkedtrails.org”.
