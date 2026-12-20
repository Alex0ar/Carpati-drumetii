/**
 * Calculatorul de timp și checklist-ul din [planificator_tura].
 *
 * Responsabil: P5. Extins de P1 (decembrie 2026): traseele, data și ora, ritmul și pauzele,
 * ora de sosire față de apus, prognoza (assets/js/meteo.js), apă și mâncare,
 * echipamentul după sezon și vreme, rezumatul de copiat, trimis sau printat.
 *
 * Regula lui Naismith: ore = km / 5 + urcare / 600.
 * Coborârea: +10 minute la fiecare 300 m (corecția lui Langmuir pentru pante obișnuite).
 */
( function () {
	'use strict';

	const prefixBifa = 'trasee-checklist:';
	const cheiePlan = 'trasee-plan';

	// Ritmul grupului: înmulțește timpul de mers.
	const RITM = { lent: 1.25, normal: 1, rapid: 0.85 };
	// Apă: litri pe oră de mers, cu supliment când e cald.
	const APA_PE_ORA = 0.5;
	const APA_CALD = 0.25; // în plus, pe oră, peste 24 °C
	const KCAL_PE_ORA = 250;

	function durata( minute ) {
		const ore = Math.floor( minute / 60 );
		const rest = minute % 60;
		return [ ore ? ore + ' h' : '', rest || ! ore ? rest + ' min' : '' ].filter( Boolean ).join( ' ' );
	}

	function nr( valoare ) {
		return ( Math.round( valoare * 10 ) / 10 ).toLocaleString( 'ro-RO' );
	}

	function esc( text ) {
		const d = document.createElement( 'div' );
		d.textContent = text == null ? '' : String( text );
		return d.innerHTML;
	}

	function ora( data ) {
		return data.toLocaleTimeString( 'ro-RO', { hour: '2-digit', minute: '2-digit' } );
	}

	function dataLunga( iso ) {
		const d = new Date( iso + 'T12:00:00' );
		return d.toLocaleDateString( 'ro-RO', { weekday: 'long', day: 'numeric', month: 'long' } );
	}

	function azi() {
		const d = new Date();
		return d.getFullYear() + '-' + String( d.getMonth() + 1 ).padStart( 2, '0' ) + '-' + String( d.getDate() ).padStart( 2, '0' );
	}

	function sezon( iso ) {
		const luna = Number( iso.slice( 5, 7 ) );
		if ( luna === 12 || luna <= 2 ) {
			return 'iarna';
		}
		if ( luna <= 5 ) {
			return 'primavara';
		}
		if ( luna <= 8 ) {
			return 'vara';
		}
		return 'toamna';
	}

	/**
	 * Răsăritul și apusul calculate astronomic (ecuația răsăritului), pentru zilele
	 * fără prognoză (mai departe de 16 zile). Precizie de câteva minute.
	 */
	function soare( lat, lon, iso ) {
		const rad = Math.PI / 180;
		const sin = ( x ) => Math.sin( x * rad );
		const cos = ( x ) => Math.cos( x * rad );
		const J = Date.parse( iso + 'T12:00:00Z' ) / 86400000 + 2440587.5;
		const n = Math.ceil( J - 2451545.0 + 0.0008 );
		const Js = n - lon / 360;
		const M = ( 357.5291 + 0.98560028 * Js ) % 360;
		const C = 1.9148 * sin( M ) + 0.02 * sin( 2 * M ) + 0.0003 * sin( 3 * M );
		const L = ( M + C + 180 + 102.9372 ) % 360;
		const Jt = 2451545.0 + Js + 0.0053 * sin( M ) - 0.0069 * sin( 2 * L );
		const dec = Math.asin( sin( L ) * sin( 23.4397 ) ) / rad;
		const w = Math.acos( ( sin( -0.833 ) - sin( lat ) * sin( dec ) ) / ( cos( lat ) * cos( dec ) ) ) / rad;
		const laData = ( j ) => new Date( ( j - 2440587.5 ) * 86400000 );
		return { rasarit: laData( Jt - w / 360 ), apus: laData( Jt + w / 360 ) };
	}

	// ---------------------------------------------------------------------------
	// Calculatorul
	// ---------------------------------------------------------------------------

	const sectiune = document.querySelector( '.trasee-planificator' );
	let trasee = [];
	try {
		trasee = JSON.parse( ( sectiune && sectiune.querySelector( '[data-trasee-date]' ) || {} ).textContent || '[]' );
	} catch ( e ) {
		trasee = [];
	}

	document.querySelectorAll( '[data-trasee-calculator]' ).forEach( function ( formular ) {
		const rezultat = formular.querySelector( 'output' );
		const panou = sectiune ? sectiune.querySelector( '[data-trasee-rezultat]' ) : null;
		const linkTraseu = formular.querySelector( '[data-trasee-link-traseu]' );
		const el = formular.elements;
		formular.hidden = false;

		if ( el.data && ! el.data.value ) {
			el.data.value = azi();
		}

		// Planul de data trecută rămâne salvat în browser.
		try {
			const salvat = JSON.parse( localStorage.getItem( cheiePlan ) ) || {};
			const ales = sectiune.dataset.traseeAles;
			Object.keys( salvat ).forEach( function ( nume ) {
				if ( ales && ( nume === 'traseu' || nume === 'distanta' || nume === 'urcare' || nume === 'coborare' ) ) {
					return;
				}
				if ( nume === 'data' && salvat.data < azi() ) {
					return;
				}
				const camp = el[ nume ];
				if ( camp && 'value' in camp ) {
					camp.value = salvat[ nume ];
				}
			} );
		} catch ( e ) {
			// Fără stocare, pornim de la zero.
		}

		function traseuAles() {
			return trasee.find( ( t ) => t.slug === el.traseu.value ) || null;
		}

		function completeazaDinTraseu() {
			const t = traseuAles();
			if ( linkTraseu ) {
				linkTraseu.hidden = ! t;
				linkTraseu.innerHTML = t ? 'Fișa traseului: <a href="' + esc( t.url ) + '">' + esc( t.titlu ) + '</a>' : '';
			}
			if ( ! t ) {
				return;
			}
			el.distanta.value = t.km || '';
			el.urcare.value = t.urcare || '';
			el.coborare.value = t.coborare != null ? t.coborare : '';
		}

		function salveaza() {
			const date = {};
			[ 'traseu', 'distanta', 'urcare', 'coborare', 'data', 'ora', 'pauze', 'sens', 'ritm' ].forEach( function ( nume ) {
				if ( el[ nume ] ) {
					date[ nume ] = el[ nume ].value;
				}
			} );
			try {
				localStorage.setItem( cheiePlan, JSON.stringify( date ) );
			} catch ( e ) {
				// Planul merge și nesalvat.
			}
		}

		function calculeaza() {
			const dusIntors = el.sens.value === 'dus-intors';
			let km = el.distanta.valueAsNumber;
			let urcare = el.urcare.valueAsNumber;
			let coborare = el.coborare.value === '' ? 0 : el.coborare.valueAsNumber;
			if ( dusIntors ) {
				// La întoarcere, urcarea devine coborâre și invers.
				km *= 2;
				const u = urcare;
				urcare += coborare;
				coborare += u;
			}

			const factor = RITM[ el.ritm.value ] || 1;
			const minute = Math.ceil( ( km * 12 + urcare / 10 + coborare / 30 ) * factor );

			if ( ! Number.isSafeInteger( minute ) || minute <= 0 ) {
				rezultat.textContent = 'Verifică distanța și urcarea introduse.';
				return null;
			}

			let pauze = 0;
			if ( el.pauze.value !== 'fara' ) {
				pauze = Math.ceil( minute / 60 ) * 10 + ( el.pauze.value === 'masa' ? 30 : 0 );
			}
			const total = minute + pauze;
			rezultat.textContent = 'Mers: ' + durata( minute ) + '. Pauze: ' + durata( pauze ) +
				'. Total orientativ: ' + durata( total ) + '.';

			const plecare = new Date( ( el.data.value || azi() ) + 'T' + ( el.ora.value || '08:00' ) );
			const sosire = new Date( plecare.getTime() + total * 60000 );
			return { km: km, urcare: urcare, coborare: coborare, minute: minute, pauze: pauze, total: total, plecare: plecare, sosire: sosire, dusIntors: dusIntors };
		}

		let ultimaCerere = 0;

		function afiseaza() {
			const calc = calculeaza();
			salveaza();
			if ( ! calc || ! panou ) {
				return;
			}
			const t = traseuAles();
			const iso = el.data.value || azi();
			const lat = t ? t.plecare.lat : 45.5;
			const lon = t ? t.plecare.lon : 25;
			const astro = soare( lat, lon, iso );

			const randare = function ( meteo ) {
				panou.hidden = false;
				panou.innerHTML = continutRezultat( calc, t, iso, astro, meteo );
				legaButoane( calc, t, iso, astro, meteo );
				actualizeazaEchipament( t, iso, meteo, calc );
			};

			randare( { stare: t ? 'incarcare' : 'fara-traseu' } );

			if ( ! t || ! window.TraseeMeteo ) {
				return;
			}
			const cerere = ++ultimaCerere;
			window.TraseeMeteo.obtine( [ t.plecare, t.varf ] )
				.then( function ( m ) {
					if ( cerere !== ultimaCerere ) {
						return;
					}
					const zile = m.puncte.map( ( p ) => p.zile.find( ( z ) => z.data === iso ) );
					if ( ! zile[ 0 ] ) {
						randare( { stare: 'prea-departe' } );
						return;
					}
					randare( { stare: 'ok', plecare: zile[ 0 ], varf: zile[ 1 ] || zile[ 0 ], altVarf: m.puncte[ 1 ] ? m.puncte[ 1 ].altitudine : null } );
				} )
				.catch( function () {
					if ( cerere === ultimaCerere ) {
						randare( { stare: 'eroare' } );
					}
				} );
		}

		el.traseu.addEventListener( 'change', function () {
			completeazaDinTraseu();
			afiseaza();
		} );
		formular.addEventListener( 'input', function ( e ) {
			if ( e.target.name !== 'traseu' ) {
				rezultat.textContent = '';
			}
		} );
		formular.addEventListener( 'change', function ( e ) {
			if ( e.target.name !== 'traseu' && el.distanta.value && el.urcare.value ) {
				afiseaza();
			}
		} );
		formular.addEventListener( 'submit', function ( eveniment ) {
			eveniment.preventDefault();
			afiseaza();
			if ( panou && window.matchMedia( '(max-width: 900px)' ).matches ) {
				panou.scrollIntoView( { behavior: 'smooth', block: 'start' } );
			}
		} );

		if ( el.traseu.value ) {
			completeazaDinTraseu();
		}
		if ( el.distanta.value && el.urcare.value ) {
			afiseaza();
		}
	} );

	// ---------------------------------------------------------------------------
	// Panoul cu rezultatul
	// ---------------------------------------------------------------------------

	function apusul( astro, meteo ) {
		if ( meteo && meteo.stare === 'ok' && meteo.plecare.apus ) {
			return { apus: new Date( meteo.plecare.apus ), rasarit: new Date( meteo.plecare.rasarit ), sursa: 'Open-Meteo' };
		}
		return { apus: astro.apus, rasarit: astro.rasarit, sursa: 'calcul astronomic' };
	}

	function apaSiMancare( calc, meteo ) {
		const ore = calc.minute / 60;
		const cald = meteo && meteo.stare === 'ok' && meteo.plecare.max >= 24;
		const litri = Math.max( 1, Math.ceil( ore * ( APA_PE_ORA + ( cald ? APA_CALD : 0 ) ) * 4 ) / 4 );
		const kcal = Math.round( ore * KCAL_PE_ORA / 50 ) * 50;
		return { litri: litri, kcal: Math.max( 200, kcal ), cald: cald };
	}

	function continutRezultat( calc, t, iso, astro, meteo ) {
		const soareZi = apusul( astro, meteo );
		const marja = ( soareZi.apus - calc.sosire ) / 60000;
		const hrana = apaSiMancare( calc, meteo );
		let h = '';

		h += '<p class="trasee-plan-eticheta">' + esc( t ? t.titlu : 'Tura ta' ) + ( calc.dusIntors ? ' · dus-întors' : '' ) + '</p>';
		h += '<div class="trasee-plan-cifre">';
		h += '<div><span>Plecare</span><strong>' + esc( ora( calc.plecare ) ) + '</strong></div>';
		h += '<div class="trasee-plan-sosire"><span>Sosire estimată</span><strong>' + esc( ora( calc.sosire ) ) + '</strong></div>';
		h += '<div><span>Durată totală</span><strong>' + esc( durata( calc.total ) ) + '</strong></div>';
		h += '</div>';
		h += '<p class="trasee-plan-detaliu">' + esc( dataLunga( iso ) ) + ' · ' + esc( nr( calc.km ) ) + ' km · ↑ ' + esc( Math.round( calc.urcare ) ) + ' m · ↓ ' + esc( Math.round( calc.coborare ) ) + ' m · mers ' + esc( durata( calc.minute ) ) + ' + pauze ' + esc( durata( calc.pauze ) ) + '</p>';

		// Apusul.
		if ( marja < 0 ) {
			h += '<p class="trasee-plan-alerta trasee-plan-alerta--rosu"><strong>Ajungi după apus.</strong> Soarele apune la ' + esc( ora( soareZi.apus ) ) + '. Pleacă mai devreme, alege o tură mai scurtă și ia frontala.</p>';
		} else if ( marja < 45 ) {
			h += '<p class="trasee-plan-alerta"><strong>Ajungi aproape de apus</strong> (apus la ' + esc( ora( soareZi.apus ) ) + '). Ia frontala și nu lungi pauzele.</p>';
		} else {
			h += '<p class="trasee-plan-alerta trasee-plan-alerta--bine">Ajungi cu ' + esc( durata( Math.round( marja ) ) ) + ' înainte de apus (' + esc( ora( soareZi.apus ) ) + ').</p>';
		}

		// Prognoza.
		h += '<div class="trasee-plan-meteo">';
		h += '<h3>Prognoza pentru ziua aleasă</h3>';
		if ( meteo.stare === 'fara-traseu' ) {
			h += '<p>Alege un traseu din listă ca să vezi prognoza la plecare și pe vârf.</p>';
		} else if ( meteo.stare === 'incarcare' ) {
			h += '<p class="trasee-plan-asteapta">Se încarcă prognoza…</p>';
		} else if ( meteo.stare === 'prea-departe' ) {
			h += '<p>Prognoza apare cu cel mult 16 zile înainte. Revino mai aproape de tură.</p>';
		} else if ( meteo.stare === 'eroare' ) {
			h += '<p>Prognoza nu se poate încărca acum. Calculul de mai sus rămâne valabil; verifică vremea la <a href="https://www.meteoromania.ro/">ANM</a> înainte de plecare.</p>';
		} else {
			const verdict = window.TraseeMeteo.ceaMaiRea( [ meteo.plecare, meteo.varf ] );
			h += '<p class="trasee-plan-verdict trasee-plan-verdict--' + esc( verdict.nivel ) + '"><strong>' + esc( verdict.mesaj ) + '</strong>' + ( verdict.motive.length ? ': ' + esc( verdict.motive.join( ', ' ) ) : '' ) + '</p>';
			h += '<div class="trasee-plan-puncte">';
			h += punctMeteo( 'La plecare', t.plecare.ele, meteo.plecare );
			h += punctMeteo( 'Pe vârf', meteo.altVarf || t.varf.ele, meteo.varf );
			h += '</div>';
			h += '<p class="trasee-plan-mic">Orientativ. Nu înlocuiește prognoza <a href="https://www.meteoromania.ro/">ANM</a> și sfaturile <a href="https://www.salvamontromania.ro/">Salvamont</a>. ' + esc( window.TraseeMeteo.sursa ) + '.</p>';
		}
		h += '</div>';

		// Apă și mâncare.
		h += '<div class="trasee-plan-hrana">';
		h += '<div><span>Apă</span><strong>' + esc( String( hrana.litri ).replace( '.', ',' ) ) + ' L</strong><small>' + ( hrana.cald ? 'zi caldă: ia mai multă' : 'cam 0,5 L pe oră de mers' ) + '</small></div>';
		h += '<div><span>Mâncare</span><strong>~' + esc( hrana.kcal ) + ' kcal</strong><small>sandvici, batoane, fructe uscate</small></div>';
		h += '</div>';

		h += '<div class="trasee-plan-butoane">';
		h += '<button type="button" data-trasee-copiaza>Copiază rezumatul</button>';
		if ( navigator.share ) {
			h += '<button type="button" data-trasee-trimite>Trimite</button>';
		}
		h += '<button type="button" data-trasee-printeaza>Printează</button>';
		h += '</div>';
		h += '<p class="trasee-plan-mic" data-trasee-mesaj aria-live="polite"></p>';
		return h;
	}

	function punctMeteo( nume, alt, z ) {
		if ( ! z ) {
			return '';
		}
		return '<div class="trasee-plan-punct">' +
			'<span>' + esc( nume ) + ( alt ? ' · ' + esc( Math.round( alt ) ) + ' m' : '' ) + '</span>' +
			'<strong>' + esc( Math.round( z.min ) ) + '° / ' + esc( Math.round( z.max ) ) + '°</strong>' +
			'<em>' + esc( window.TraseeMeteo.descriere( z.cod ) ) + '</em>' +
			'<small>Se simte ca ' + esc( Math.round( z.resimtitMin ) ) + '° · vânt ' + esc( Math.round( z.vant ) ) + ' km/h, rafale ' + esc( Math.round( z.rafale ) ) + ' · ' +
			( z.zapada >= 0.5 ? esc( Math.round( z.zapada ) ) + ' cm zăpadă' : z.zapada > 0 ? 'urme de zăpadă' : esc( nr( z.precipitatii ) ) + ' mm' ) + '</small>' +
			'</div>';
	}

	// ---------------------------------------------------------------------------
	// Echipamentul după sezon și vreme (cu bife salvate)
	// ---------------------------------------------------------------------------

	function listaEchipament( t, iso, meteo, calc ) {
		const s = sezon( iso );
		const hrana = apaSiMancare( calc, meteo );
		const lista = [
			[ 'ech-apa', 'Apă: ' + String( hrana.litri ).replace( '.', ',' ) + ' L' ],
			[ 'ech-mancare', 'Mâncare: ~' + hrana.kcal + ' kcal' ],
			[ 'ech-frontala', 'Frontală cu baterii încărcate' ],
			[ 'ech-trusa', 'Trusă de prim ajutor' ],
			[ 'ech-ploaie', 'Geacă de ploaie' ],
			[ 'ech-telefon', 'Telefon încărcat și baterie externă' ],
			[ 'ech-gpx', 'Traseul GPX descărcat, pentru offline' ],
		];
		if ( s === 'vara' ) {
			lista.push( [ 'ech-soare', 'Cremă de soare, șapcă și ochelari' ] );
		}
		if ( s === 'primavara' || s === 'toamna' ) {
			lista.push( [ 'ech-strat', 'Strat călduros (polar sau puf)' ], [ 'ech-manusi-subtiri', 'Căciulă și mănuși subțiri' ] );
		}
		if ( s === 'iarna' ) {
			lista.push( [ 'ech-puf', 'Geacă de puf' ], [ 'ech-manusi', 'Mănuși și o pereche de rezervă' ], [ 'ech-coltari', 'Colțari sau grămpeie, dacă traseul e înghețat' ], [ 'ech-termos', 'Termos cu ceai cald' ] );
		}
		if ( t && t.alt_max >= 1800 && ( s === 'primavara' || s === 'toamna' ) ) {
			lista.push( [ 'ech-altitudine', 'Strat de iarnă: peste 1800 m poate ninge' ] );
		}
		if ( meteo && meteo.stare === 'ok' ) {
			const v = meteo.varf;
			if ( v.probabilitate >= 40 || v.precipitatii >= 2 ) {
				lista.push( [ 'ech-husa', 'Husă de ploaie pentru rucsac și pantaloni de ploaie' ] );
			}
			if ( v.rafale >= 45 ) {
				lista.push( [ 'ech-vant', 'Geacă de vânt și buff' ] );
			}
			if ( v.resimtitMin <= 0 && s !== 'iarna' ) {
				lista.push( [ 'ech-frig', 'Mănuși și căciulă: pe vârf se simte sub 0 °C' ] );
			}
			if ( v.zapada > 0 && s !== 'iarna' ) {
				lista.push( [ 'ech-zapada', 'Parazăpezi și încălțăminte impermeabilă' ] );
			}
			if ( meteo.plecare.max >= 26 ) {
				lista.push( [ 'ech-saruri', 'Săruri minerale pentru căldură' ] );
			}
		}
		return lista;
	}

	function actualizeazaEchipament( t, iso, meteo, calc ) {
		const grup = sectiune && sectiune.querySelector( '[data-trasee-echipament]' );
		if ( ! grup ) {
			return;
		}
		const ul = grup.querySelector( 'ul' );
		ul.innerHTML = listaEchipament( t, iso, meteo, calc ).map( function ( r ) {
			return '<li><label style="display:flex;align-items:center;gap:.5rem;min-height:44px">' +
				'<input type="checkbox" data-trasee-bifa="' + esc( r[ 0 ] ) + '"> <span>' + esc( r[ 1 ] ) + '</span></label></li>';
		} ).join( '' );
		grup.hidden = false;
		leagaBife( ul.querySelectorAll( '[data-trasee-bifa]' ) );
	}

	// ---------------------------------------------------------------------------
	// Rezumatul: copiază, trimite, printează
	// ---------------------------------------------------------------------------

	function textRezumat( calc, t, iso, astro, meteo ) {
		const soareZi = apusul( astro, meteo );
		const hrana = apaSiMancare( calc, meteo );
		const r = [];
		r.push( 'Tură: ' + ( t ? t.titlu : 'traseu propriu' ) + ( calc.dusIntors ? ' (dus-întors)' : '' ) );
		r.push( 'Data: ' + dataLunga( iso ) );
		r.push( 'Plecare: ' + ora( calc.plecare ) + ' · sosire estimată: ' + ora( calc.sosire ) + ' · apus: ' + ora( soareZi.apus ) );
		r.push( 'Distanță: ' + nr( calc.km ) + ' km · urcare ' + Math.round( calc.urcare ) + ' m · coborâre ' + Math.round( calc.coborare ) + ' m' );
		r.push( 'Durată: ' + durata( calc.total ) + ' (mers ' + durata( calc.minute ) + ', pauze ' + durata( calc.pauze ) + ')' );
		if ( meteo && meteo.stare === 'ok' ) {
			const v = window.TraseeMeteo.ceaMaiRea( [ meteo.plecare, meteo.varf ] );
			r.push( 'Vreme: ' + v.mesaj + ( v.motive.length ? ' (' + v.motive.join( ', ' ) + ')' : '' ) + '. Vârf: ' + Math.round( meteo.varf.min ) + '…' + Math.round( meteo.varf.max ) + ' °C, rafale ' + Math.round( meteo.varf.rafale ) + ' km/h.' );
		}
		r.push( 'De luat: ' + String( hrana.litri ).replace( '.', ',' ) + ' L apă, ~' + hrana.kcal + ' kcal mâncare, frontală, geacă de ploaie.' );
		if ( t ) {
			r.push( 'Fișa traseului: ' + t.url );
		}
		r.push( 'Urgențe: 112 · Salvamont 0725 826 668' );
		return r.join( '\n' );
	}

	function legaButoane( calc, t, iso, astro, meteo ) {
		const mesaj = sectiune.querySelector( '[data-trasee-mesaj]' );
		const text = textRezumat( calc, t, iso, astro, meteo );
		const copiaza = sectiune.querySelector( '[data-trasee-copiaza]' );
		const trimite = sectiune.querySelector( '[data-trasee-trimite]' );
		const printeaza = sectiune.querySelector( '[data-trasee-printeaza]' );
		if ( copiaza ) {
			copiaza.addEventListener( 'click', function () {
				const gata = () => { mesaj.textContent = 'Rezumatul e copiat. Îl poți lipi într-un mesaj.'; };
				if ( navigator.clipboard ) {
					navigator.clipboard.writeText( text ).then( gata, function () {
						mesaj.textContent = text;
					} );
				} else {
					mesaj.textContent = text;
				}
			} );
		}
		if ( trimite ) {
			trimite.addEventListener( 'click', function () {
				navigator.share( { title: 'Planul turei', text: text } ).catch( function () {} );
			} );
		}
		if ( printeaza ) {
			printeaza.addEventListener( 'click', function () {
				window.print();
			} );
		}
	}

	// ---------------------------------------------------------------------------
	// Bifele (P5): se salvează în browser.
	// ---------------------------------------------------------------------------

	function leagaBife( bife ) {
		bife.forEach( function ( bifa ) {
			const cheie = bifa.dataset.traseeBifa;
			try {
				bifa.checked = localStorage.getItem( prefixBifa + cheie ) === '1';
			} catch {
				// Lista funcționează și când browserul restricționează stocarea.
			}

			bifa.addEventListener( 'change', function () {
				document.querySelectorAll( '[data-trasee-bifa]' ).forEach( function ( altaBifa ) {
					if ( altaBifa.dataset.traseeBifa === cheie ) {
						altaBifa.checked = bifa.checked;
					}
				} );
				try {
					localStorage.setItem( prefixBifa + cheie, bifa.checked ? '1' : '0' );
				} catch {
					// Bifa rămâne disponibilă în pagina curentă.
				}
			} );
		} );
	}

	leagaBife( document.querySelectorAll( '[data-trasee-bifa]' ) );
} )();
