/**
 * Hărțile site-ului: [harta_traseu] și [harta_toate].
 *
 * Responsabil: P3.
 *
 * Primește din HTML:
 *   .trasee-harta[data-gpx]                        harta unui traseu
 *   .trasee-harta-toate[data-trasee][data-cabane]  harta cu toate traseele și cabanele
 */
( function () {
	'use strict';

	var BAZA = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
	var TRASEE_MARCATE = 'https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png';
	var ATRIBUIRE = '© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA) | © waymarkedtrails.org';

	// TODO P3: pentru fiecare .trasee-harta:
	//   - L.map( el, { scrollWheelZoom: false } )
	//   - L.tileLayer( BAZA, { maxZoom: 17, attribution: ATRIBUIRE } )
	//   - L.tileLayer( TRASEE_MARCATE ) ca strat suprapus
	//   - linia și profilul altitudinal din el.dataset.gpx (leaflet-elevation)
	//
	// TODO P3: pentru fiecare .trasee-harta-toate:
	//   - markere din JSON.parse( el.dataset.trasee ), cu popup și link
	//   - stratul de cabane din el.dataset.cabane (fetch + L.geoJSON)
	//   - filtrul pe masiv

	void BAZA;
	void TRASEE_MARCATE;
	void ATRIBUIRE;
} )();
