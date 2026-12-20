/**
 * [marcaje_3d]: stâlp indicator, stâncă și brad cu marcajul vopsit, într-un decor de munte.
 *
 * Responsabil: P1.
 *
 * - Three.js se încarcă abia când secțiunea ajunge pe ecran (CDN, versiune fixă, ca Leaflet și MapLibre).
 * - Totul e desenat din cod: fără modele 3D de descărcat.
 * - Scena se redesenează doar când se mișcă (tragere, inerție, schimbarea marcajului).
 * - Dacă WebGL sau Three.js nu pornesc, rămâne marcajul desenat plan, iar alegerile merg mai departe.
 */
( function () {
	'use strict';

	const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

	const sectiune = document.querySelector( '.trasee-marcaje-3d' );
	if ( ! sectiune ) {
		return;
	}

	let date;
	try {
		date = JSON.parse( sectiune.querySelector( '[data-trasee-marcaje]' ).textContent );
	} catch ( e ) {
		return;
	}

	const scena = sectiune.querySelector( '[data-trasee-scena]' );
	const plan = sectiune.querySelector( '[data-trasee-plan]' );
	const indiciu = sectiune.querySelector( '[data-trasee-indiciu]' );
	const numeEl = sectiune.querySelector( '[data-trasee-nume]' );
	const sensEl = sectiune.querySelector( '[data-trasee-sens]' );
	const fara = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	const stare = { forma: 'banda', culoare: 'rosu' };
	let laSchimbare = null; // setat de scena 3D, când pornește

	// -------------------------------------------------------------------------
	// Alegerile și textul (merg și fără 3D)
	// -------------------------------------------------------------------------

	function svgMarcaj( forma, culoare, marime ) {
		return '<svg xmlns="http://www.w3.org/2000/svg" width="' + marime + '" height="' + marime + '" viewBox="0 0 36 36" aria-hidden="true" fill="' +
			date.culori[ culoare ].hex + '"><rect x=".5" y=".5" width="35" height="35" rx="3" fill="#fff" stroke="#777"/>' +
			date.forme[ forma ].svg + '</svg>';
	}

	function actualizeaza() {
		const f = date.forme[ stare.forma ];
		const c = date.culori[ stare.culoare ];
		numeEl.textContent = f.nume + ' ' + ( stare.forma === 'banda' || stare.forma === 'cruce' ? acord( c.nume ) : c.nume );
		sensEl.textContent = f.sens;
		plan.innerHTML = svgMarcaj( stare.forma, stare.culoare, 160 );
		// Iconițele formelor iau culoarea aleasă.
		sectiune.querySelectorAll( 'input[name="trasee-forma"]' ).forEach( function ( r ) {
			const s = r.nextElementSibling.querySelector( 'svg' );
			if ( s ) {
				s.setAttribute( 'fill', c.hex );
			}
		} );
		if ( laSchimbare ) {
			laSchimbare();
		}
	}

	// „bandă roșie”, „cruce albastră”, „triunghi roșu”: acordul în gen.
	function acord( nume ) {
		return { 'roșu': 'roșie', albastru: 'albastră', galben: 'galbenă' }[ nume ] || nume;
	}

	sectiune.addEventListener( 'change', function ( e ) {
		if ( e.target.name === 'trasee-forma' ) {
			stare.forma = e.target.value;
		} else if ( e.target.name === 'trasee-culoare' ) {
			stare.culoare = e.target.value;
		} else {
			return;
		}
		actualizeaza();
	} );

	// -------------------------------------------------------------------------
	// Scena 3D
	// -------------------------------------------------------------------------

	function suportaWebGL() {
		try {
			const c = document.createElement( 'canvas' );
			return !! ( window.WebGLRenderingContext && ( c.getContext( 'webgl2' ) || c.getContext( 'webgl' ) ) );
		} catch ( e ) {
			return false;
		}
	}

	function porneste() {
		if ( ! suportaWebGL() ) {
			return;
		}
		import( THREE_URL ).then( construieste ).catch( function () {
			// Rămâne marcajul plan.
		} );
	}

	if ( 'IntersectionObserver' in window ) {
		const obs = new IntersectionObserver( function ( intrari ) {
			if ( intrari.some( ( i ) => i.isIntersecting ) ) {
				obs.disconnect();
				porneste();
			}
		}, { rootMargin: '200px' } );
		obs.observe( scena );
	} else {
		porneste();
	}

	function construieste( THREE ) {
		const renderer = new THREE.WebGLRenderer( { antialias: true, alpha: false, powerPreference: 'low-power' } );
		renderer.setPixelRatio( Math.min( window.devicePixelRatio || 1, 2 ) );
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.domElement.setAttribute( 'aria-hidden', 'true' );

		const lume = new THREE.Scene();
		const cer = new THREE.Color( '#c9d6df' );
		lume.background = cer;
		lume.fog = new THREE.Fog( cer, 12, 34 );

		const camera = new THREE.PerspectiveCamera( 34, 1, 0.1, 60 );
		camera.position.set( 0, 2.5, 8.4 );
		camera.lookAt( 0, 1.35, 0 );

		lume.add( new THREE.HemisphereLight( '#eef4f8', '#5b5a3c', 1.6 ) );
		const soare = new THREE.DirectionalLight( '#fff3dc', 2.2 );
		soare.position.set( 4, 7, 5 );
		lume.add( soare );

		const decor = new THREE.Group();
		lume.add( decor );

		// Terenul: iarbă alpină, cu o potecă de pietriș.
		const teren = new THREE.Mesh(
			new THREE.CircleGeometry( 7, 48 ),
			new THREE.MeshLambertMaterial( { color: '#6b7744' } )
		);
		teren.rotation.x = -Math.PI / 2;
		decor.add( teren );
		const poteca = new THREE.Mesh(
			new THREE.PlaneGeometry( 0.9, 7.5 ),
			new THREE.MeshLambertMaterial( { color: '#a39279' } )
		);
		poteca.rotation.x = -Math.PI / 2;
		poteca.rotation.z = 0.35;
		poteca.position.y = 0.005;
		decor.add( poteca );

		// Munții din fundal: un inel de vârfuri cu zăpadă, estompate de ceață.
		const piatra = new THREE.MeshLambertMaterial( { color: '#7b8792', flatShading: true } );
		const zapada = new THREE.MeshLambertMaterial( { color: '#f4f7f9', flatShading: true } );
		for ( let i = 0; i < 11; i++ ) {
			const unghi = ( i / 11 ) * Math.PI * 2;
			const h = 6 + ( ( i * 37 ) % 6 );
			const r = 3.2 + ( ( i * 13 ) % 3 );
			const munte = new THREE.Mesh( new THREE.ConeGeometry( r, h, 5 ), piatra );
			munte.position.set( Math.sin( unghi ) * 22, h / 2 - 0.2, Math.cos( unghi ) * 22 );
			munte.rotation.y = i;
			const varf = new THREE.Mesh( new THREE.ConeGeometry( r * 0.32, h * 0.32, 5 ), zapada );
			varf.position.y = h * 0.34;
			munte.add( varf );
			decor.add( munte );
		}

		// Textura marcajului: pătrat alb cu simbolul colorat, cu urme de pensulă.
		function texturaMarcaj() {
			const c = document.createElement( 'canvas' );
			c.width = c.height = 256;
			const x = c.getContext( '2d' );
			x.fillStyle = '#f7f5ef';
			x.fillRect( 8, 8, 240, 240 );
			// Puțină textură de vopsea, ca să nu pară un autocolant.
			for ( let i = 0; i < 260; i++ ) {
				x.fillStyle = 'rgba(0,0,0,' + ( Math.random() * 0.05 ) + ')';
				x.fillRect( 8 + Math.random() * 240, 8 + Math.random() * 240, 2 + Math.random() * 6, 1 + Math.random() * 3 );
			}
			x.fillStyle = date.culori[ stare.culoare ].hex;
			x.save();
			x.scale( 256 / 36, 256 / 36 );
			x.fill( new Path2D( caleSimbol( stare.forma ) ) );
			x.restore();
			const t = new THREE.CanvasTexture( c );
			t.colorSpace = THREE.SRGBColorSpace;
			t.anisotropy = 4;
			return t;
		}

		function caleSimbol( forma ) {
			return {
				banda: 'M13 6h10v24H13z',
				cruce: 'M15 7h6v8h8v6h-8v8h-6v-8H7v-6h8z',
				triunghi: 'M18 7 30 28H6z',
				punct: 'M28 18a10 10 0 1 1-20 0a10 10 0 1 1 20 0z',
			}[ forma ];
		}

		const materialMarcaj = new THREE.MeshLambertMaterial( { map: texturaMarcaj(), transparent: false } );
		function marcaj( latura ) {
			return new THREE.Mesh( new THREE.PlaneGeometry( latura, latura ), materialMarcaj );
		}

		// Stâlpul indicator, cu două săgeți.
		const lemn = new THREE.MeshLambertMaterial( { color: '#7a5532' } );
		const stalp = new THREE.Group();
		stalp.position.set( -1.7, 0, 0.6 );
		stalp.rotation.y = 0.35;
		const par = new THREE.Mesh( new THREE.CylinderGeometry( 0.075, 0.09, 2.5, 12 ), lemn );
		par.position.y = 1.25;
		stalp.add( par );

		function texturaSageata( text, dreapta ) {
			const c = document.createElement( 'canvas' );
			c.width = 512;
			c.height = 112;
			const x = c.getContext( '2d' );
			x.fillStyle = '#f1e7cf';
			x.beginPath();
			if ( dreapta ) {
				x.moveTo( 0, 0 ); x.lineTo( 452, 0 ); x.lineTo( 512, 56 ); x.lineTo( 452, 112 ); x.lineTo( 0, 112 );
			} else {
				x.moveTo( 512, 0 ); x.lineTo( 60, 0 ); x.lineTo( 0, 56 ); x.lineTo( 60, 112 ); x.lineTo( 512, 112 );
			}
			x.closePath();
			x.fill();
			x.lineWidth = 6;
			x.strokeStyle = '#3d2c1a';
			x.stroke();
			x.fillStyle = '#1d1a14';
			x.font = '700 44px "Mona Sans", system-ui, sans-serif';
			x.textBaseline = 'middle';
			x.fillText( text, dreapta ? 28 : 140, 58 );
			return c;
		}

		const sageti = [];
		[ [ 'Vârful Omu  3 h', true, 2.05 ], [ 'Cabana  1 h 30', false, 1.72 ] ].forEach( function ( s ) {
			const canvas = texturaSageata( s[ 0 ], s[ 1 ] );
			const t = new THREE.CanvasTexture( canvas );
			t.colorSpace = THREE.SRGBColorSpace;
			const placa = new THREE.Mesh(
				new THREE.BoxGeometry( 1.5, 0.33, 0.04 ),
				[ lemn, lemn, lemn, lemn, new THREE.MeshLambertMaterial( { map: t, transparent: true } ), lemn ]
			);
			placa.position.set( s[ 1 ] ? 0.68 : -0.68, s[ 2 ], 0.09 );
			stalp.add( placa );
			sageti.push( placa );
		} );
		// Marcajul mic de pe săgeata de sus și marcajul de pe stâlp.
		const peSageata = marcaj( 0.24 );
		peSageata.position.set( 1.25, 2.05, 0.115 );
		stalp.add( peSageata );
		const peStalp = marcaj( 0.17 );
		peStalp.position.set( 0, 1.35, 0.092 );
		stalp.add( peStalp );
		decor.add( stalp );

		// Stânca, cu marcajul pe fața dinspre potecă.
		const geoStanca = new THREE.IcosahedronGeometry( 0.95, 1 );
		const poz = geoStanca.attributes.position;
		for ( let i = 0; i < poz.count; i++ ) {
			// Deplasarea depinde de poziție, nu de indice: vârfurile comune ale fețelor rămân lipite.
			const zg = Math.sin( poz.getX( i ) * 12.9898 + poz.getY( i ) * 78.233 + poz.getZ( i ) * 37.719 ) * 43758.5453;
			const f = 0.86 + ( zg - Math.floor( zg ) ) * 0.22;
			poz.setXYZ( i, poz.getX( i ) * f * 1.15, poz.getY( i ) * f * 0.78, poz.getZ( i ) * f );
		}
		geoStanca.computeVertexNormals();
		const stanca = new THREE.Mesh( geoStanca, new THREE.MeshLambertMaterial( { color: '#8f918a', flatShading: true } ) );
		stanca.position.set( 1.65, 0.55, 0.9 );
		decor.add( stanca );
		const peStanca = marcaj( 0.42 );
		peStanca.position.set( 1.55, 0.72, 1.86 );
		peStanca.rotation.set( -0.12, -0.12, 0.04 );
		decor.add( peStanca );

		// Bradul, cu marcajul pe trunchi.
		const brad = new THREE.Group();
		brad.position.set( 0.15, 0, -1.6 );
		const trunchi = new THREE.Mesh( new THREE.CylinderGeometry( 0.17, 0.24, 1.7, 14 ), new THREE.MeshLambertMaterial( { color: '#5a3d24' } ) );
		trunchi.position.y = 0.85;
		brad.add( trunchi );
		const ace = new THREE.MeshLambertMaterial( { color: '#2f4a2c', flatShading: true } );
		[ [ 1.15, 1.5, 1.9 ], [ 0.92, 1.3, 2.65 ], [ 0.66, 1.1, 3.3 ], [ 0.38, 0.9, 3.85 ] ].forEach( function ( c ) {
			const con = new THREE.Mesh( new THREE.ConeGeometry( c[ 0 ], c[ 1 ], 9 ), ace );
			con.position.y = c[ 2 ];
			brad.add( con );
		} );
		const peBrad = marcaj( 0.24 );
		peBrad.position.set( 0, 1.05, 0.215 );
		brad.add( peBrad );
		decor.add( brad );

		// Umbre false, ieftine: discuri întunecate sub obiecte.
		const umbra = new THREE.MeshBasicMaterial( { color: '#000000', transparent: true, opacity: 0.18, depthWrite: false } );
		[ [ -1.7, 0.6, 0.5 ], [ 1.65, 0.9, 1.1 ], [ 0.15, -1.6, 1.3 ] ].forEach( function ( u ) {
			const d = new THREE.Mesh( new THREE.CircleGeometry( u[ 2 ], 24 ), umbra );
			d.rotation.x = -Math.PI / 2;
			d.position.set( u[ 0 ], 0.01, u[ 1 ] );
			decor.add( d );
		} );

		// ---------------------------------------------------------------------
		// Desenare la cerere, rotire cu mouse-ul, degetul sau săgețile tastaturii
		// ---------------------------------------------------------------------

		scena.appendChild( renderer.domElement );
		scena.classList.add( 'is-3d' );
		renderer.domElement.tabIndex = 0;
		renderer.domElement.setAttribute( 'role', 'img' );
		renderer.domElement.setAttribute( 'aria-label', 'Marcajul ales, vopsit pe un stâlp indicator, pe o stâncă și pe un brad. Rotește cu săgețile stânga și dreapta.' );

		let unghi = -0.35;
		let viteza = 0;
		let trage = false;
		let ultimX = 0;
		let pornitAuto = ! fara;
		let cadru = 0;

		function dimensiune() {
			const w = scena.clientWidth;
			const h = scena.clientHeight;
			renderer.setSize( w, h, false );
			camera.aspect = w / h;
			// Pe telefon (ecran îngust) camera se dă puțin înapoi, ca să încapă tot decorul.
			camera.position.z = w / h < 0.95 ? 10.6 : 8.4;
			camera.updateProjectionMatrix();
			deseneaza();
		}

		function deseneaza() {
			decor.rotation.y = unghi;
			renderer.render( lume, camera );
		}

		function bucla() {
			cadru = 0;
			if ( pornitAuto ) {
				unghi += 0.0035;
				if ( unghi > 0.45 ) {
					pornitAuto = false;
				}
			} else if ( ! trage && Math.abs( viteza ) > 0.0002 ) {
				unghi += viteza;
				viteza *= 0.93;
			} else if ( ! trage ) {
				deseneaza();
				return;
			}
			deseneaza();
			cadru = requestAnimationFrame( bucla );
		}

		function porneste() {
			if ( ! cadru ) {
				cadru = requestAnimationFrame( bucla );
			}
		}

		const el = renderer.domElement;
		el.addEventListener( 'pointerdown', function ( e ) {
			trage = true;
			pornitAuto = false;
			ultimX = e.clientX;
			viteza = 0;
			el.setPointerCapture( e.pointerId );
			if ( indiciu ) {
				indiciu.hidden = true;
			}
			porneste();
		} );
		el.addEventListener( 'pointermove', function ( e ) {
			if ( ! trage ) {
				return;
			}
			const dx = e.clientX - ultimX;
			ultimX = e.clientX;
			viteza = dx * 0.008;
			unghi += viteza;
		} );
		[ 'pointerup', 'pointercancel', 'lostpointercapture' ].forEach( function ( n ) {
			el.addEventListener( n, function () {
				trage = false;
				porneste();
			} );
		} );
		el.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'ArrowLeft' || e.key === 'ArrowRight' ) {
				e.preventDefault();
				pornitAuto = false;
				viteza = e.key === 'ArrowLeft' ? -0.05 : 0.05;
				porneste();
			}
		} );

		laSchimbare = function () {
			materialMarcaj.map.dispose();
			materialMarcaj.map = texturaMarcaj();
			materialMarcaj.needsUpdate = true;
			deseneaza();
		};

		if ( 'ResizeObserver' in window ) {
			new ResizeObserver( dimensiune ).observe( scena );
		} else {
			window.addEventListener( 'resize', dimensiune );
		}
		dimensiune();
		if ( indiciu ) {
			indiciu.hidden = false;
		}
		porneste();
	}
}() );
