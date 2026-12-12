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
	var CULORI_TRASEE = [ '#D81B60', '#FFD600', '#00737F', '#D84300', '#5D4037', '#B0008E', '#8A5A00', '#A31515', '#00508A', '#7B1FA2', '#3F2B96', '#1E55D6' ];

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

	function descarcaGpx( url ) {
		return fetch( url )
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
				return text;
			} );
	}

	function citesteGpx( text ) {
		var xml = new DOMParser().parseFromString( text, 'application/xml' );

		function pozitie( nod ) {
			return [ parseFloat( nod.getAttribute( 'lat' ) ), parseFloat( nod.getAttribute( 'lon' ) ) ];
		}

		function valida( p ) {
			return isFinite( p[0] ) && isFinite( p[1] );
		}

		function camp( nod, nume ) {
			var gasit = nod.getElementsByTagNameNS( '*', nume )[0];
			return gasit ? gasit.textContent.trim() : '';
		}

		function noduri( parinte, nume ) {
			return Array.prototype.slice.call( parinte.getElementsByTagNameNS( '*', nume ) );
		}

		return {
			linii: noduri( xml, 'trkseg' ).map( function ( segment ) {
				return noduri( segment, 'trkpt' ).map( pozitie ).filter( valida );
			} ).filter( function ( linie ) {
				return linie.length > 1;
			} ),
			puncte: noduri( xml, 'wpt' ).map( function ( nod ) {
				return {
					pozitie: pozitie( nod ),
					nume: camp( nod, 'name' ),
					descriere: camp( nod, 'desc' ),
					altitudine: parseFloat( camp( nod, 'ele' ) )
				};
			} ).filter( function ( punct ) {
				return punct.nume && valida( punct.pozitie );
			} )
		};
	}

	function adaugaPuncte( puncte, strat ) {
		puncte.forEach( function ( punct ) {
			L.marker( punct.pozitie, {
				title: punct.nume,
				alt: punct.nume,
				icon: L.divIcon( { className: 'trasee-punct', iconSize: [ 18, 18 ], popupAnchor: [ 0, -9 ] } )
			} )
				.bindPopup( popup( punct.nume, [
					isFinite( punct.altitudine ) ? 'Altitudine: ' + Math.round( punct.altitudine ) + ' m' : '',
					punct.descriere
				] ) )
				.addTo( strat );
		} );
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
		descarcaGpx( el.dataset.gpx )
			.then( function ( text ) {
				profil.load( text );
				adaugaPuncte( citesteGpx( text ).puncte, harta );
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

		var legenda = document.createElement( 'ul' );

		legenda.className = 'trasee-harta-legenda';
		el.parentNode.insertBefore( legenda, el.nextSibling );

		trasee.forEach( function ( t, i ) {
			t.culoare = CULORI_TRASEE[ i % CULORI_TRASEE.length ];
			t.contur = '#FFD600' === t.culoare ? '#222222' : '#FFFFFF';
			t.linii = [];
		} );

		function adaugaInLegenda( t ) {
			var rand = document.createElement( 'li' );
			var semn = document.createElement( 'span' );
			var a = document.createElement( 'a' );
			semn.className = 'trasee-harta-culoare';
			semn.style.backgroundColor = t.culoare;
			semn.style.boxShadow = '0 0 0 1.5px ' + t.contur;
			semn.setAttribute( 'aria-hidden', 'true' );
			a.href = t.url;
			a.textContent = t.titlu;
			rand.appendChild( semn );
			rand.appendChild( a );
			legenda.appendChild( rand );
		}

		function arataTrasee() {
			var limite = [];
			var afisate = 0;
			stratTrasee.clearLayers();
			legenda.textContent = '';

			trasee.forEach( function ( t ) {
				if ( filtru.value && t.masiv !== filtru.value ) {
					return;
				}

				function detalii() {
					return popup( t.titlu, [ t.masivNume ], { url: t.url, text: 'Vezi traseul' } );
				}

				t.linii.forEach( function ( linie ) {
					L.polyline( linie, { color: t.contur, weight: 8, opacity: 0.85, interactive: false } ).addTo( stratTrasee );
					L.polyline( linie, { color: t.culoare, weight: 5, opacity: 1 } )
						.bindTooltip( t.titlu, { sticky: true } )
						.bindPopup( detalii )
						.addTo( stratTrasee );
					limite = limite.concat( linie );
				} );

				L.marker( [ t.lat, t.lng ], { title: t.titlu, alt: t.titlu } )
					.bindPopup( detalii )
					.addTo( stratTrasee );
				limite.push( [ t.lat, t.lng ] );
				adaugaInLegenda( t );
				afisate++;
			} );

			numar.textContent = afisate === 1 ? '1 traseu' : afisate + ' trasee';

			if ( limite.length ) {
				harta.fitBounds( limite, { padding: [ 40, 40 ], maxZoom: 13 } );
			} else {
				harta.setView( CENTRU_CARPATI, 7 );
			}
		}

		filtru.addEventListener( 'change', arataTrasee );
		arataTrasee();

		Promise.all( trasee.map( function ( t ) {
			if ( ! t.gpx ) {
				return true;
			}
			return descarcaGpx( t.gpx )
				.then( function ( text ) {
					t.linii = citesteGpx( text ).linii;
					return true;
				} )
				.catch( function () {
					return false;
				} );
		} ) ).then( function ( rezultate ) {
			arataTrasee();
			if ( rezultate.indexOf( false ) !== -1 ) {
				mesaj( el, 'Linia unor trasee nu a putut fi încărcată. Reîncarcă pagina.' );
			}
		} );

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
