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
		$( '.trasee-3d-aici' ).textContent = 'Km ' + numar( pozitie / N * trasee[ ales ].km, 1 ) + ', la ' + numar( Math.round( aici[ 2 ] ) ) + ' m altitudine';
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
		var lateral = /curmatura/.test( t.slug );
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
			zoom: Math.min( camera.zoom + ( mic ? -0.1 : 0.12 ), 14.2 ),
			bearing: rotire - 14,
			pitch: lateral ? 50 : mic ? 60 : 68,
			padding: { top: 0, bottom: 0, left: 0, right: 0 }
		};

		semne.forEach( function ( m ) {
			m.remove();
		} );
		semne = [ eticheta( t.start, c[ 0 ] ) ];
		if ( t.sfarsit ) {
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
		semne.concat( om ).forEach( function ( m ) {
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
				toate.push( linie( plat( t.puncte ), { i: i } ) );
			}
		} );

		return {
			version: 8,
			sources: {
				relief: relief,
				umbre: Object.assign( {}, relief, { attribution: '' } ),
				toate: { type: 'geojson', data: { type: 'FeatureCollection', features: toate } },
				intreg: { type: 'geojson', data: linie( [] ) },
				parcurs: { type: 'geojson', data: linie( [] ) }
			},
			terrain: { source: 'relief', exaggeration: 1.35 },
			sky: { 'sky-color': '#12253C', 'horizon-color': '#D09A78', 'fog-color': '#6E5D58', 'fog-ground-blend': 0.75, 'horizon-fog-blend': 0.6, 'sky-horizon-blend': 0.7, 'atmosphere-blend': 0 },
			layers: [
				{ id: 'fond', type: 'background', paint: { 'background-color': '#4C6247' } },
				{ id: 'culori', type: 'color-relief', source: 'umbre', paint: { 'color-relief-color': [ 'interpolate', [ 'linear' ], [ 'elevation' ], 300, '#2B4438', 800, '#3F5F45', 1200, '#6B7B4C', 1550, '#A08F55', 1850, '#CDA463', 2150, '#E6C48C', 2400, '#F5E6C8', 2560, '#FFFFFF' ] } },
				{ id: 'umbra', type: 'hillshade', source: 'umbre', paint: { 'hillshade-exaggeration': 0.62, 'hillshade-shadow-color': '#08121A', 'hillshade-highlight-color': '#FFE2BC', 'hillshade-accent-color': '#1A2620', 'hillshade-illumination-direction': 290, 'hillshade-illumination-anchor': 'map' } },
				{ id: 'celelalte', type: 'line', source: 'toate', layout: rotund, paint: { 'line-color': '#FFFFFF', 'line-width': 3, 'line-opacity': 0.55 } },
				{ id: 'intreg', type: 'line', source: 'intreg', layout: rotund, paint: { 'line-color': '#0C151C', 'line-width': 9, 'line-opacity': 0.55 } },
				{ id: 'parcurs', type: 'line', source: 'parcurs', layout: rotund, paint: { 'line-color': '#F0433A', 'line-width': 5.5 } }
			]
		};
	}

	function construieste() {
		harta = new window.maplibregl.Map( {
			container: loc,
			center: [ 25.47, 45.43 ],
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
			alege( ales, true );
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

	lista.addEventListener( 'click', function ( e ) {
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
