( function () {
	'use strict';

	var bloc = document.querySelector( '.trasee-3d' );
	if ( ! bloc ) {
		return;
	}

	var MAPLIBRE = 'https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl';
	var DALE = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
	var N = 90;

	var $ = function ( s ) {
		return bloc.querySelector( s );
	};
	var linistit = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var trasee = JSON.parse( bloc.dataset.trasee );
	var loc = $( '.trasee-3d-harta' );
	var lista = $( 'ul' );
	var linkuri = Array.prototype.slice.call( lista.querySelectorAll( 'a' ) );
	var butoane = Array.prototype.slice.call( lista.querySelectorAll( 'button' ) );
	var unul = bloc.classList.contains( 'trasee-3d-unul' );
	// Pagina Hartă: toate traseele colorate, filtru pe masiv și cabane (P1).
	var pagina = bloc.classList.contains( 'trasee-3d-pagina' );
	var filtru = $( '.trasee-3d-unelte select' );
	var bifaCabane = $( '.trasee-3d-unelte input' );
	var repere = ( unul && trasee[ 0 ].repere ) || [];
	var puncteRepere = [];
	var reperAles = -1;
	var vedereaLarga = null;
	var TIPURI = {
		varf: [ 'Vârf', 'M3 19 12 5l9 14z' ],
		lac: [ 'Lac', 'M3 9q2.25-3 4.5 0t4.5 0 4.5 0 4.5 0M3 15.5q2.25-3 4.5 0t4.5 0 4.5 0 4.5 0' ],
		cascada: [ 'Cascadă', 'M7 4v12M12 4v12M17 4v12M4 20h16' ],
		cabana: [ 'Cabană', 'M4 11 12 4l8 7v9h-5v-6H9v6H4z' ],
		sa: [ 'Șa', 'M3 6q9 16 18 0' ],
		monument: [ 'Obiectiv turistic', 'M12 3v18M7 8h10M8 21h8' ],
		stanca: [ 'Stâncă', 'M5 20 7 9l5-5 5 4 2 12z' ],
		izvor: [ 'Izvor', 'M12 4q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11z' ],
		telecabina: [ 'Telecabină', 'M3 7 21 3M12 5v5M6 10h12v9H6z' ],
		priveliste: [ 'Punct de priveliște', 'M2.5 12q9.5-12 19 0-9.5 12-19 0zM12 9.5v5' ],
		poiana: [ 'Poiană', 'M12 21v-5M6 16 12 4l6 12z' ]
	};
	var fisa = $( '.trasee-3d-fisa' );
	var svg = $( 'svg' );
	var cursor = $( 'input' );
	var plimbare = $( '.trasee-3d-profil' );

	var ales = 0;
	var pozitie = N;
	var harta = null;
	var gata = false;
	var oprit = false;
	var pornit = false;
	var cadru = 0;
	var om = null;
	var semne = [];
	var dale = new Set();

	function metri( a, b ) {
		var r = Math.PI / 180;
		var x = ( b[ 0 ] - a[ 0 ] ) * r * Math.cos( ( a[ 1 ] + b[ 1 ] ) / 2 * r );
		var y = ( b[ 1 ] - a[ 1 ] ) * r;
		return Math.sqrt( x * x + y * y ) * 6371000;
	}

	function citesteGpx( text ) {
		var xml = new DOMParser().parseFromString( text, 'application/xml' );
		var noduri = xml.getElementsByTagNameNS( '*', 'trkpt' );
		if ( ! noduri.length ) {
			noduri = xml.getElementsByTagNameNS( '*', 'rtept' );
		}
		var p = Array.prototype.map.call( noduri, function ( n ) {
			var e = n.getElementsByTagNameNS( '*', 'ele' )[ 0 ];
			return [ parseFloat( n.getAttribute( 'lon' ) ), parseFloat( n.getAttribute( 'lat' ) ), e ? parseFloat( e.textContent ) || 0 : 0 ];
		} );
		if ( p.length < 2 ) {
			throw new Error( 'GPX fără puncte' );
		}

		var d = [ 0 ];
		for ( var i = 1; i < p.length; i++ ) {
			d.push( d[ i - 1 ] + metri( p[ i - 1 ], p[ i ] ) );
		}

		var rezultat = [];
		var j = 0;
		for ( var k = 0; k <= N; k++ ) {
			var tinta = d[ d.length - 1 ] * k / N;
			while ( j < p.length - 2 && d[ j + 1 ] < tinta ) {
				j++;
			}
			var f = Math.min( ( tinta - d[ j ] ) / ( d[ j + 1 ] - d[ j ] || 1 ), 1 );
			rezultat.push( interpoleaza( p[ j ], p[ j + 1 ], f ) );
		}
		return rezultat;
	}

	function interpoleaza( a, b, f ) {
		return a.map( function ( v, i ) {
			return v + ( b[ i ] - v ) * f;
		} );
	}

	function punctLa( c, p ) {
		var i = Math.min( Math.floor( p ), N - 1 );
		return interpoleaza( c[ i ], c[ i + 1 ], p - i );
	}

	function plat( c ) {
		return c.map( function ( q ) {
			return [ q[ 0 ], q[ 1 ] ];
		} );
	}

	function linie( c, proprietati ) {
		return { type: 'Feature', properties: proprietati || {}, geometry: { type: 'LineString', coordinates: c } };
	}

	function numar( v, zecimale ) {
		return v.toLocaleString( 'ro-RO', { maximumFractionDigits: zecimale || 0, useGrouping: 'always' } );
	}

	function profil() {
		var c = trasee[ ales ].puncte;
		if ( ! c ) {
			return;
		}
		var latime = svg.clientWidth;
		var inaltime = svg.clientHeight;
		var cote = c.map( function ( q ) {
			return q[ 2 ];
		} );
		var minim = Math.min.apply( null, cote );
		var maxim = Math.max.apply( null, cote );
		var y = function ( v ) {
			return inaltime - 4 - ( v - minim ) / ( maxim - minim || 1 ) * ( inaltime - 18 );
		};
		var cale = function ( p ) {
			return 'M' + p.map( function ( q ) {
				return q[ 0 ].toFixed( 1 ) + ',' + y( q[ 1 ] ).toFixed( 1 );
			} ).join( 'L' );
		};
		var tot = cote.map( function ( v, i ) {
			return [ i / N * latime, v ];
		} );
		var aici = punctLa( c, pozitie );
		var x = pozitie / N * latime;

		$( '.linie' ).setAttribute( 'd', cale( tot ) );
		$( '.arie' ).setAttribute( 'd', cale( tot ) + 'L' + latime + ',' + inaltime + 'L0,' + inaltime + 'Z' );
		$( '.parcurs' ).setAttribute( 'd', cale( tot.slice( 0, Math.floor( pozitie ) + 1 ).concat( [ [ x, aici[ 2 ] ] ] ) ) );
		$( 'circle' ).setAttribute( 'cx', x );
		$( 'circle' ).setAttribute( 'cy', y( aici[ 2 ] ) );
		var langa = -1;
		puncteRepere.forEach( function ( r, i ) {
			var d = Math.abs( r.loc - pozitie );
			if ( repere[ i ].m < 120 && d < 2 && ( langa < 0 || d < Math.abs( puncteRepere[ langa ].loc - pozitie ) ) ) {
				langa = i;
			}
		} );
		if ( reperAles >= 0 && puncteRepere[ reperAles ] && repere[ reperAles ].m < 120 && Math.abs( puncteRepere[ reperAles ].loc - pozitie ) < 2 ) {
			langa = reperAles;
		}
		$( '.trasee-3d-aici' ).textContent = 'Km ' + numar( pozitie / N * trasee[ ales ].km, 1 ) + ', la ' + numar( Math.round( aici[ 2 ] ) ) + ' m altitudine' + ( langa < 0 ? '' : ', lângă ' + repere[ langa ].nume );
	}

	function mergi( p ) {
		var c = trasee[ ales ].puncte;
		pozitie = p;
		cursor.value = p;
		profil();
		if ( gata && c ) {
			var aici = punctLa( c, Math.max( p, 0.05 ) );
			harta.getSource( 'parcurs' ).setData( linie( plat( c.slice( 0, Math.floor( p ) + 1 ).concat( [ aici ] ) ) ) );
			om.setLngLat( [ aici[ 0 ], aici[ 1 ] ] );
		}
	}

	function alege( i, fara ) {
		var t = trasee[ i ];
		ales = i;
		oprit = false;
		linkuri.forEach( function ( a, k ) {
			if ( k === i ) {
				a.setAttribute( 'aria-current', 'true' );
				if ( window.innerWidth < 901 ) {
					lista.scrollTo( { left: a.parentElement.offsetLeft - 20, behavior: fara || linistit ? 'auto' : 'smooth' } );
				}
			} else {
				a.removeAttribute( 'aria-current' );
			}
		} );
		$( '.trasee-3d-fisa a' ).href = t.url;
		if ( gata && pagina && t.culoare ) {
			harta.setPaintProperty( 'parcurs', 'line-color', t.culoare );
		}
		$( '[data-rol=km]' ).textContent = numar( t.km, 1 ) + ' km';
		$( '[data-rol=urcare]' ).textContent = numar( t.urcare ) + ' m';
		$( '[data-rol=ore]' ).textContent = numar( t.ore, 1 ) + ( 1 === t.ore ? ' oră' : ' ore' );
		plimbare.style.visibility = t.puncte || ! pornit ? '' : 'hidden';
		if ( ! t.puncte ) {
			$( '.trasee-3d-aici' ).textContent = '';
		}
		if ( gata && t.puncte ) {
			zboara( i, fara );
		} else {
			mergi( N );
		}
	}

	function descrie( r ) {
		var tip = TIPURI[ r.tip ] || TIPURI.varf;
		var text = r.descriere || tip[ 0 ] + ( r.alt ? ', ' + numar( r.alt ) + ' m' : '' ) + '.';
		return text + ( r.m < 60 ? ' Chiar lângă potecă.' : ' La ' + numar( Math.round( r.m / 10 ) * 10 ) + ' m de potecă.' );
	}

	function semn( tip ) {
		return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ( TIPURI[ tip ] || TIPURI.varf )[ 1 ] + '"/></svg>';
	}

	function punctFix( r ) {
		var e = document.createElement( 'div' );
		var text = document.createElement( 'p' );
		var nume = document.createElement( 'strong' );
		e.className = 'trasee-3d-reper';
		e.innerHTML = '<span>' + semn( r.tip ) + '</span>';
		nume.textContent = r.nume;
		text.appendChild( nume );
		text.appendChild( document.createTextNode( descrie( r ) ) );
		e.appendChild( text );
		return e;
	}

	function pregatesteRepere() {
		var c = trasee[ 0 ].puncte;
		puncteRepere = repere.map( function ( r, i ) {
			var loc = 0;
			var minim = Infinity;
			c.forEach( function ( q, k ) {
				var d = metri( q, [ r.lon, r.lat ] );
				if ( d < minim ) {
					minim = d;
					loc = k;
				}
			} );
			var e = punctFix( r );
			e.addEventListener( 'click', function ( ev ) {
				ev.stopPropagation();
				arataReper( i );
			} );
			return {
				loc: loc,
				element: e,
				marcaj: new window.maplibregl.Marker( { element: e, opacityWhenCovered: '.65' } ).setLngLat( [ r.lon, r.lat ] ).addTo( harta )
			};
		} );
	}

	function marcheazaReper( i ) {
		reperAles = i;
		butoane.forEach( function ( b, k ) {
			b.setAttribute( 'aria-pressed', k === i ? 'true' : 'false' );
			if ( k === i && window.innerWidth < 901 ) {
				lista.scrollTo( { left: b.parentElement.offsetLeft - 20, behavior: linistit ? 'auto' : 'smooth' } );
			}
		} );
		puncteRepere.forEach( function ( p, k ) {
			p.element.classList.toggle( 'ales', k === i );
		} );
		bloc.classList.toggle( 'cu-reper', i >= 0 );
	}

	function arataReper( i ) {
		if ( ! gata || ! puncteRepere[ i ] ) {
			return;
		}
		oprit = true;
		window.cancelAnimationFrame( cadru );
		if ( i === reperAles ) {
			marcheazaReper( -1 );
			harta.flyTo( Object.assign( { duration: linistit ? 0 : 1600 }, vedereaLarga ) );
			mergiLin( N );
			return;
		}
		marcheazaReper( i );
		var mic = window.innerWidth < 901;
		harta.flyTo( {
			center: [ repere[ i ].lon, repere[ i ].lat ],
			zoom: 14,
			pitch: 62,
			bearing: harta.getBearing(),
			offset: mic ? [ 0, -20 ] : [ 40, 20 ],
			duration: linistit ? 0 : 1800
		} );
		mergiLin( puncteRepere[ i ].loc );
	}

	function mergiLin( tinta ) {
		var de = pozitie;
		var start = performance.now();
		if ( linistit ) {
			mergi( tinta );
			return;
		}
		( function pas( t ) {
			var k = Math.min( Math.max( ( t - start ) / 1600, 0 ), 1 );
			mergi( de + ( tinta - de ) * k * k * ( 3 - 2 * k ) );
			if ( k < 1 ) {
				cadru = window.requestAnimationFrame( pas );
			}
		}( start ) );
	}

	function unghi( c ) {
		var a = c[ 0 ];
		var b = c[ N ];
		return Math.atan2( ( b[ 0 ] - a[ 0 ] ) * Math.cos( a[ 1 ] * Math.PI / 180 ), b[ 1 ] - a[ 1 ] ) * 180 / Math.PI;
	}

	function eticheta( nume, q ) {
		var e = document.createElement( 'div' );
		e.className = 'trasee-3d-loc';
		e.textContent = nume;
		return new window.maplibregl.Marker( { element: e, anchor: 'bottom', opacityWhenCovered: '.8' } ).setLngLat( [ q[ 0 ], q[ 1 ] ] ).addTo( harta );
	}

	function zboara( i, salt ) {
		var t = trasee[ i ];
		var c = t.puncte;
		var mic = window.innerWidth < 901;
		var lateral = unul || /curmatura/.test( t.slug );
		var cadruHarta = new window.maplibregl.LngLatBounds();
		c.forEach( function ( q ) {
			cadruHarta.extend( [ q[ 0 ], q[ 1 ] ] );
		} );

		var latime = loc.clientWidth;
		var rotire = unghi( c ) + ( lateral ? 75 : 0 );
		var camera = harta.cameraForBounds( cadruHarta, {
			bearing: rotire,
			padding: mic ?
				{ top: 285, bottom: 330, left: lateral ? 80 : 34, right: lateral ? 50 : 34 } :
				{ top: 190, bottom: 90, left: latime * ( lateral ? 0.36 : 0.29 ), right: Math.min( latime * 0.06 + ( lateral ? 500 : 432 ), latime * ( lateral ? 0.44 : 0.4 ) ) }
		} );
		if ( ! camera ) {
			return;
		}
		var vedere = {
			center: camera.center,
			zoom: Math.min( camera.zoom + ( mic ? -0.1 : 0.12 ) + ( unul ? 0.35 : 0 ), 14.2 ),
			bearing: rotire - 14,
			pitch: lateral ? 50 : mic ? 60 : 68,
			padding: { top: 0, bottom: 0, left: 0, right: 0 }
		};

		vedereaLarga = vedere;
		semne.forEach( function ( m ) {
			m.remove();
		} );
		var liber = function ( q ) {
			return ! repere.some( function ( r ) {
				return metri( q, [ r.lon, r.lat ] ) < 200;
			} );
		};
		semne = liber( c[ 0 ] ) ? [ eticheta( t.start, c[ 0 ] ) ] : [];
		if ( t.sfarsit && liber( c[ N ] ) ) {
			semne.push( eticheta( t.sfarsit, c[ N ] ) );
		}
		harta.getSource( 'intreg' ).setData( linie( plat( c ) ) );
		window.cancelAnimationFrame( cadru );

		if ( salt || linistit ) {
			harta.jumpTo( vedere );
			mergi( N );
			return;
		}

		mergi( 0 );
		preiaRelief( i );
		var durata = harta.getCenter().distanceTo( camera.center ) > 30000 ? 4200 : 2200;
		harta.flyTo( Object.assign( { duration: durata, essential: false }, vedere ) );
		deseneaza( durata * 0.75, 3200 );
		harta.once( 'moveend', function () {
			if ( ales === i && ! oprit ) {
				harta.easeTo( { bearing: vedere.bearing + 30, duration: 14000, easing: function ( x ) {
					return x * ( 2 - x );
				} } );
			}
		} );
	}

	function deseneaza( dupa, cat ) {
		var start = performance.now();
		var t0 = 0;
		( function pas( t ) {
			if ( ! t0 && t - start >= dupa && ( harta.areTilesLoaded() || t - start > dupa + 6000 ) ) {
				t0 = t;
			}
			var k = t0 ? Math.min( Math.max( ( t - t0 ) / cat, 0 ), 1 ) : 0;
			if ( t0 ) {
				mergi( N * ( 1 - Math.pow( 1 - k, 2 ) ) );
			}
			if ( k < 1 ) {
				cadru = window.requestAnimationFrame( pas );
			}
		}( start ) );
	}

	function preiaRelief( i ) {
		var c = trasee[ i ].puncte;
		if ( ! c ) {
			return;
		}
		var lng = ( Math.min.apply( null, plat( c ).map( function ( q ) {
			return q[ 0 ];
		} ) ) + Math.max.apply( null, plat( c ).map( function ( q ) {
			return q[ 0 ];
		} ) ) ) / 2;
		var lat = ( Math.min.apply( null, plat( c ).map( function ( q ) {
			return q[ 1 ];
		} ) ) + Math.max.apply( null, plat( c ).map( function ( q ) {
			return q[ 1 ];
		} ) ) ) / 2 * Math.PI / 180;

		[ 9, 10, 11, 12 ].forEach( function ( z ) {
			var n = Math.pow( 2, z );
			var x = ( lng + 180 ) / 360 * n;
			var y = ( 1 - Math.asinh( Math.tan( lat ) ) / Math.PI ) / 2 * n;
			var d = z > 11 ? 1 : z > 10 ? 0.7 : 0.5;
			for ( var a = Math.floor( x - d ); a <= Math.floor( x + d ); a++ ) {
				for ( var b = Math.floor( y - d ); b <= Math.floor( y + d ); b++ ) {
					cere( DALE + z + '/' + a + '/' + b + '.png' );
				}
			}
		} );
	}

	function cere( adresa ) {
		if ( dale.has( adresa ) ) {
			return;
		}
		dale.add( adresa );
		window.fetch( adresa ).catch( function () {
			dale.delete( adresa );
		} );
	}

	function asazaSemnele() {
		semne.concat( om, puncteRepere.map( function ( p ) {
			return p.marcaj;
		} ) ).forEach( function ( m ) {
			if ( m ) {
				m.setLngLat( m.getLngLat() );
			}
		} );
	}

	function mesaj() {
		loc.innerHTML = '';
		if ( ! $( '.trasee-3d-mesaj' ) ) {
			loc.insertAdjacentHTML( 'afterend', '<p class="trasee-3d-mesaj">Harta 3D nu s-a putut încărca. Poți alege traseul din listă.</p>' );
		}
	}

	function stil() {
		var relief = { type: 'raster-dem', tiles: [ DALE + '{z}/{x}/{y}.png' ], encoding: 'terrarium', tileSize: 256, maxzoom: 12, attribution: 'Relief: Terrain Tiles (Mapzen, SRTM, EU-DEM)' };
		var rotund = { 'line-join': 'round', 'line-cap': 'round' };
		var toate = [];
		trasee.forEach( function ( t, i ) {
			if ( t.puncte ) {
				toate.push( linie( plat( t.puncte ), { i: i, culoare: t.culoare || '#FFFFFF', masiv: t.masiv || '' } ) );
			}
		} );

		return {
			version: 8,
			sources: {
				relief: relief,
				umbre: Object.assign( {}, relief, { attribution: '' } ),
				toate: { type: 'geojson', data: { type: 'FeatureCollection', features: toate } },
				intreg: { type: 'geojson', data: linie( [] ) },
				parcurs: { type: 'geojson', data: linie( [] ) },
				cabane: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
			},
			terrain: { source: 'relief', exaggeration: 1.35 },
			sky: { 'sky-color': '#12253C', 'horizon-color': '#D09A78', 'fog-color': '#6E5D58', 'fog-ground-blend': 0.75, 'horizon-fog-blend': 0.6, 'sky-horizon-blend': 0.7, 'atmosphere-blend': 0 },
			layers: [
				{ id: 'fond', type: 'background', paint: { 'background-color': '#4C6247' } },
				{ id: 'culori', type: 'color-relief', source: 'umbre', paint: { 'color-relief-color': [ 'interpolate', [ 'linear' ], [ 'elevation' ], 300, '#2B4438', 800, '#3F5F45', 1200, '#6B7B4C', 1550, '#A08F55', 1850, '#CDA463', 2150, '#E6C48C', 2400, '#F5E6C8', 2560, '#FFFFFF' ] } },
				{ id: 'umbra', type: 'hillshade', source: 'umbre', paint: { 'hillshade-exaggeration': 0.62, 'hillshade-shadow-color': '#08121A', 'hillshade-highlight-color': '#FFE2BC', 'hillshade-accent-color': '#1A2620', 'hillshade-illumination-direction': 290, 'hillshade-illumination-anchor': 'map' } },
				{ id: 'contur', type: 'line', source: 'toate', layout: rotund, paint: { 'line-color': '#0C151C', 'line-width': pagina ? 8 : 0, 'line-opacity': 0.5 } },
				{ id: 'celelalte', type: 'line', source: 'toate', layout: rotund, paint: pagina ?
					{ 'line-color': [ 'get', 'culoare' ], 'line-width': 4.5, 'line-opacity': 0.95 } :
					{ 'line-color': '#FFFFFF', 'line-width': 3, 'line-opacity': 0.55 } },
				{ id: 'cabane', type: 'circle', source: 'cabane', paint: { 'circle-radius': 5, 'circle-color': '#FFFFFF', 'circle-stroke-color': '#0C151C', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'map' } },
				{ id: 'intreg', type: 'line', source: 'intreg', layout: rotund, paint: { 'line-color': '#0C151C', 'line-width': 9, 'line-opacity': 0.55 } },
				{ id: 'parcurs', type: 'line', source: 'parcurs', layout: rotund, paint: { 'line-color': '#F0433A', 'line-width': 5.5 } }
			]
		};
	}

	function construieste() {
		harta = new window.maplibregl.Map( {
			container: loc,
			center: unul && trasee[ 0 ].puncte ? plat( trasee[ 0 ].puncte )[ N / 2 ] : [ 25.47, 45.43 ],
			zoom: 11,
			pitch: 60,
			maxPitch: 75,
			minZoom: 6,
			maxZoom: 15.5,
			cooperativeGestures: true,
			attributionControl: { compact: true },
			style: stil(),
			locale: {
				'CooperativeGesturesHandler.WindowsHelpText': 'Ține apăsat Ctrl și dă scroll ca să mărești harta',
				'CooperativeGesturesHandler.MacHelpText': 'Ține apăsat ⌘ și dă scroll ca să mărești harta',
				'CooperativeGesturesHandler.MobileHelpText': 'Mută harta cu două degete',
				'NavigationControl.ZoomIn': 'Mărește',
				'NavigationControl.ZoomOut': 'Micșorează',
				'NavigationControl.ResetBearing': 'Rotește harta'
			}
		} );
		harta.addControl( new window.maplibregl.NavigationControl( { visualizePitch: true } ), 'top-right' );

		[ 'mousedown', 'touchstart', 'wheel' ].forEach( function ( n ) {
			harta.on( n, function () {
				oprit = true;
			} );
		} );
		harta.on( 'load', function () {
			var e = document.createElement( 'div' );
			e.className = 'trasee-3d-om';
			om = new window.maplibregl.Marker( { element: e, opacityWhenCovered: '.8' } ).setLngLat( harta.getCenter() ).addTo( harta );
			gata = true;

			var surse = loc.querySelector( '.maplibregl-ctrl-attrib' );
			if ( surse ) {
				surse.classList.remove( 'maplibregl-compact-show' );
				surse.removeAttribute( 'open' );
			}
			if ( repere.length && trasee[ 0 ].puncte ) {
				pregatesteRepere();
			}
			alege( ales, ! unul );
			if ( pagina ) {
				pregatestePagina();
			}
		} );
		harta.on( 'idle', asazaSemnele );
		harta.on( 'sourcedata', function ( e ) {
			if ( gata && 'relief' === e.sourceId && ! harta.isMoving() ) {
				asazaSemnele();
			}
		} );
		harta.on( 'click', 'celelalte', function ( e ) {
			var i = e.features[ 0 ].properties.i;
			if ( i !== ales ) {
				alege( i );
			}
		} );
		harta.on( 'mouseenter', 'celelalte', function () {
			harta.getCanvas().style.cursor = 'pointer';
		} );
		harta.on( 'mouseleave', 'celelalte', function () {
			harta.getCanvas().style.cursor = '';
		} );
	}

	// Cabanele (din data/cabane.geojson), doar pe pagina Hartă.
	function pregatestePagina() {
		if ( bloc.dataset.cabane ) {
			window.fetch( bloc.dataset.cabane ).then( function ( r ) {
				return r.json();
			} ).then( function ( date ) {
				harta.getSource( 'cabane' ).setData( date );
			} ).catch( function () {} );
		}
		harta.on( 'click', 'cabane', function ( e ) {
			var f = e.features[ 0 ];
			var cutie = document.createElement( 'div' );
			var nume = document.createElement( 'strong' );
			nume.textContent = f.properties.name || 'Cabană';
			cutie.appendChild( nume );
			if ( f.properties.phone ) {
				var tel = document.createElement( 'a' );
				tel.href = 'tel:' + String( f.properties.phone ).replace( /\s+/g, '' );
				tel.textContent = f.properties.phone;
				cutie.appendChild( document.createElement( 'br' ) );
				cutie.appendChild( tel );
			}
			new window.maplibregl.Popup( { className: 'trasee-3d-popup' } ).setLngLat( f.geometry.coordinates ).setDOMContent( cutie ).addTo( harta );
		} );
		[ 'mouseenter', 'mouseleave' ].forEach( function ( n ) {
			harta.on( n, 'cabane', function () {
				harta.getCanvas().style.cursor = 'mouseenter' === n ? 'pointer' : '';
			} );
		} );
		if ( bifaCabane ) {
			bifaCabane.addEventListener( 'change', function () {
				harta.setLayoutProperty( 'cabane', 'visibility', bifaCabane.checked ? 'visible' : 'none' );
			} );
		}
		filtreaza();
	}

	// Filtrul pe masiv: ascunde traseele din alte masive, din listă și de pe hartă.
	function filtreaza() {
		var masiv = filtru ? filtru.value : '';
		var primul = -1;
		linkuri.forEach( function ( a, i ) {
			var vizibil = ! masiv || trasee[ i ].masiv === masiv;
			a.parentElement.hidden = ! vizibil;
			if ( vizibil && primul < 0 ) {
				primul = i;
			}
		} );
		if ( gata ) {
			var conditie = masiv ? [ '==', [ 'get', 'masiv' ], masiv ] : null;
			harta.setFilter( 'celelalte', conditie );
			harta.setFilter( 'contur', conditie );
		}
		if ( primul >= 0 && masiv && trasee[ ales ].masiv !== masiv ) {
			alege( primul );
		}
	}

	if ( filtru ) {
		filtru.addEventListener( 'change', filtreaza );
	}

	function incarcaMaplibre() {
		return new Promise( function ( bine, rau ) {
			if ( window.maplibregl ) {
				bine();
				return;
			}
			var css = document.createElement( 'link' );
			css.rel = 'stylesheet';
			css.href = MAPLIBRE + '.css';
			document.head.insertBefore( css, document.head.firstChild );

			var js = document.createElement( 'script' );
			js.src = MAPLIBRE + '.js';
			js.onload = bine;
			js.onerror = rau;
			document.head.appendChild( js );
		} );
	}

	function porneste() {
		var gpxuri = trasee.map( function ( t ) {
			return window.fetch( t.gpx ).then( function ( r ) {
				if ( ! r.ok ) {
					throw new Error( r.status );
				}
				return r.text();
			} ).then( function ( text ) {
				t.puncte = citesteGpx( text );
			} ).catch( function () {} );
		} );

		Promise.all( gpxuri ).then( function () {
			pornit = true;
			alege( ales, true );
		} );
		Promise.all( gpxuri.concat( incarcaMaplibre() ) ).then( construieste ).catch( mesaj );
	}

	butoane.forEach( function ( b, i ) {
		b.insertAdjacentHTML( 'afterbegin', semn( repere[ i ].tip ) );
		b.setAttribute( 'aria-pressed', 'false' );
	} );

	lista.addEventListener( 'click', function ( e ) {
		var b = e.target.closest( 'button' );
		if ( b ) {
			arataReper( butoane.indexOf( b ) );
			return;
		}
		var a = e.target.closest( 'a' );
		if ( a && ! e.ctrlKey && ! e.metaKey && ! e.shiftKey ) {
			e.preventDefault();
			alege( linkuri.indexOf( a ) );
		}
	} );
	[ 'pointerover', 'focusin' ].forEach( function ( n ) {
		lista.addEventListener( n, function ( e ) {
			var a = e.target.closest( 'a' );
			if ( a && gata ) {
				preiaRelief( linkuri.indexOf( a ) );
			}
		} );
	} );

	function preia( p ) {
		window.cancelAnimationFrame( cadru );
		mergi( p );
	}
	cursor.addEventListener( 'input', function () {
		preia( parseFloat( cursor.value ) );
	} );
	plimbare.addEventListener( 'pointermove', function ( e ) {
		if ( 'mouse' !== e.pointerType ) {
			return;
		}
		var r = plimbare.getBoundingClientRect();
		preia( Math.min( Math.max( ( e.clientX - r.left ) / r.width, 0 ), 1 ) * N );
	} );
	window.addEventListener( 'resize', profil );

	fisa.hidden = false;
	alege( 0, true );

	new window.IntersectionObserver( function ( intrari, observator ) {
		if ( intrari[ 0 ].isIntersecting ) {
			observator.disconnect();
			porneste();
		}
	}, { rootMargin: '60% 0px' } ).observe( bloc );
}() );
