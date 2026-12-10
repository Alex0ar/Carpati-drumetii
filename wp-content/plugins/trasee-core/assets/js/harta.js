/**
 * Hărțile site-ului: [harta_traseu] și [harta_toate].
 *
 * Responsabil: P3.
 *
 * Primește din HTML:
 *   .trasee-harta[data-gpx][data-profil]           harta unui traseu și id-ul profilului
 *   .trasee-harta-toate[data-trasee][data-cabane]  harta cu toate traseele și cabanele
 */
( function () {
	'use strict';

	var BAZA = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
	var TRASEE_MARCATE = 'https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png';
	var ATRIBUIRE = '© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA) | © waymarkedtrails.org';
	var CENTRU_CARPATI = [ 45.7, 25.0 ];

	var TRADUCERI = {
		'Altitude': 'Altitudine',
		'Slope': 'Pantă',
		'Total Length: ': 'Lungime: ',
		'Max Elevation: ': 'Altitudine maximă: ',
		'Min Elevation: ': 'Altitudine minimă: ',
		'Avg Elevation: ': 'Altitudine medie: ',
		'Total Ascent: ': 'Urcare: ',
		'Total Descent: ': 'Coborâre: ',
		'Min Slope: ': 'Pantă minimă: ',
		'Max Slope: ': 'Pantă maximă: ',
		'Avg Slope: ': 'Pantă medie: ',
		'x: ': 'Distanță: ',
		'y: ': 'Altitudine: ',
		'm: ': 'Pantă: '
	};

	function culoare( nume, rezerva ) {
		var valoare = getComputedStyle( document.body ).getPropertyValue( '--wp--preset--color--' + nume );
		return valoare.trim() || rezerva;
	}

	function mesaj( dupa, text ) {
		var p = document.createElement( 'p' );
		p.className = 'trasee-harta-mesaj';
		p.setAttribute( 'role', 'status' );
		p.textContent = text;
		dupa.parentNode.insertBefore( p, dupa.nextSibling );
	}

	/**
	 * Harta de bază, comună celor două shortcode-uri.
	 * Pe ecrane tactile, un deget derulează pagina, iar două degete mută și măresc harta.
	 * Pe desktop, rotița mouse-ului derulează pagina; zoom din butoane sau dublu clic.
	 */
	function creeazaHarta( el ) {
		var tactil = window.matchMedia( '(pointer: coarse)' ).matches;
		var harta = L.map( el, {
			scrollWheelZoom: false,
			dragging: ! tactil,
			touchZoom: true,
			maxZoom: 17
		} ).setView( CENTRU_CARPATI, 7 );

		harta.attributionControl.setPrefix( '<a href="https://leafletjs.com">Leaflet</a>' );
		L.tileLayer( BAZA, { maxZoom: 17, attribution: ATRIBUIRE } ).addTo( harta );
		L.tileLayer( TRASEE_MARCATE, { maxZoom: 17 } ).addTo( harta );

		return harta;
	}

	function hartaTraseu( el ) {
		var harta = creeazaHarta( el );
		var linie = culoare( 'accent-2', '#C2511F' );

		function eroare() {
			mesaj( el, 'Linia traseului nu a putut fi încărcată. Reîncarcă pagina.' );
		}

		if ( ! L.control.elevation ) {
			eroare();
			return;
		}

		var original = L._;
		L._ = L.i18n = function ( text, date ) {
			return TRADUCERI[ text ] || ( original ? original( text, date ) : text );
		};

		var profil = L.control.elevation( {
			theme: 'trasee-theme',
			detached: true,
			elevationDiv: '#' + el.dataset.profil,
			height: 220,
			handlers: [ 'Distance', 'Altitude', 'Slope' ],
			time: false,
			slope: 'summary',
			summary: 'multiline',
			legend: false,
			ruler: false,
			downloadLink: false,
			followMarker: false,
			almostOver: false,
			distanceMarkers: false,
			hotline: false,
			edgeScale: false,
			waypoints: false,
			closeBtn: false,
			polyline: { color: linie, weight: 5, opacity: 0.9 }
		} ).addTo( harta );

		// Descărcăm noi fișierul, ca să putem anunța o eroare.
		fetch( el.dataset.gpx )
			.then( function ( raspuns ) {
				if ( ! raspuns.ok ) {
					throw new Error( raspuns.status );
				}
				return raspuns.text();
			} )
			.then( function ( text ) {
				if ( text.indexOf( '<gpx' ) === -1 ) {
					throw new Error( 'nu e GPX' );
				}
				profil.load( text );
			} )
			.catch( eroare );
	}

	// Conținutul popup-urilor se construiește din noduri DOM, nu din șiruri HTML.
	function popup( titlu, randuri, legatura ) {
		var cutie = document.createElement( 'div' );
		var nume = document.createElement( 'strong' );
		nume.textContent = titlu;
		cutie.appendChild( nume );

		randuri.filter( Boolean ).forEach( function ( text ) {
			cutie.appendChild( document.createElement( 'br' ) );
			cutie.appendChild( document.createTextNode( text ) );
		} );

		if ( legatura ) {
			var a = document.createElement( 'a' );
			a.href = legatura.url;
			a.textContent = legatura.text;
			cutie.appendChild( document.createElement( 'br' ) );
			cutie.appendChild( a );
		}
		return cutie;
	}

	function hartaToate( el ) {
		var harta = creeazaHarta( el );
		var bloc = el.closest( '.trasee-harta-bloc' );
		var filtru = bloc.querySelector( 'select' );
		var numar = bloc.querySelector( '.trasee-harta-numar' );
		var trasee = JSON.parse( el.dataset.trasee || '[]' );
		var stratTrasee = L.layerGroup().addTo( harta );
		var stratCabane = L.layerGroup().addTo( harta );
		var control = L.control.layers( null, { 'Trasee': stratTrasee }, { collapsed: false } ).addTo( harta );

		function arataTrasee() {
			var limite = [];
			stratTrasee.clearLayers();

			trasee.forEach( function ( t ) {
				if ( filtru.value && t.masiv !== filtru.value ) {
					return;
				}
				L.marker( [ t.lat, t.lng ], { title: t.titlu, alt: t.titlu } )
					.bindPopup( popup( t.titlu, [ t.masivNume ], { url: t.url, text: 'Vezi traseul' } ) )
					.addTo( stratTrasee );
				limite.push( [ t.lat, t.lng ] );
			} );

			numar.textContent = limite.length === 1 ? '1 traseu' : limite.length + ' trasee';

			if ( limite.length ) {
				harta.fitBounds( limite, { padding: [ 40, 40 ], maxZoom: 13 } );
			} else {
				harta.setView( CENTRU_CARPATI, 7 );
			}
		}

		filtru.addEventListener( 'change', arataTrasee );
		arataTrasee();

		// Cabanele vin dintr-un fișier static (export Overpass Turbo), fără cereri live.
		fetch( el.dataset.cabane )
			.then( function ( raspuns ) {
				if ( ! raspuns.ok ) {
					throw new Error( raspuns.status );
				}
				return raspuns.json();
			} )
			.then( function ( geo ) {
				var stil = {
					radius: 5,
					weight: 2,
					color: '#FFFFFF',
					fillColor: culoare( 'accent-3', '#1F4237' ),
					fillOpacity: 1
				};
				L.geoJSON( geo, {
					pointToLayer: function ( element, pozitie ) {
						return L.circleMarker( pozitie, stil );
					},
					onEachFeature: function ( element, strat ) {
						var p = element.properties || {};
						strat.bindPopup( popup( p.name || 'Cabană', [
							p.ele ? 'Altitudine: ' + p.ele + ' m' : '',
							p.phone ? 'Telefon: ' + p.phone : ''
						] ) );
					}
				} ).addTo( stratCabane );
				control.addOverlay( stratCabane, 'Cabane' );
			} )
			.catch( function () {
				mesaj( el, 'Stratul de cabane nu a putut fi încărcat.' );
			} );
	}

	function porneste() {
		document.querySelectorAll( '.trasee-harta[data-gpx]' ).forEach( hartaTraseu );
		document.querySelectorAll( '.trasee-harta-toate[data-trasee]' ).forEach( hartaToate );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', porneste );
	} else {
		porneste();
	}
} )();
