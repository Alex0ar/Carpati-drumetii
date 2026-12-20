/**
 * Prognoza Open-Meteo, folosită de [meteo_traseu] și de planificator.
 *
 * Responsabil: P1.
 *
 * Sursa: https://open-meteo.com (API gratuit pentru uz necomercial, date sub licența CC BY 4.0).
 * Cererea pleacă direct din browser; răspunsul se păstrează 30 de minute în localStorage.
 *
 * Expune window.TraseeMeteo:
 *   obtine( puncte )  → Promise cu { puncte: [ { curent, zile } ], ora }
 *   evalueaza( zi )   → { nivel: 'bine' | 'atentie' | 'amana', mesaj, motive[] }
 *   descriere( cod )  → textul pentru codul WMO
 */
( function () {
	'use strict';

	// ---------------------------------------------------------------------------
	// REGULILE MESAJULUI. Le schimbi aici; restul codului le folosește așa cum sunt.
	// Valorile se aplică punctului cel mai expus (de obicei vârful).
	// Mesajul e ORIENTATIV și nu înlocuiește ANM și Salvamont.
	// ---------------------------------------------------------------------------
	const REGULI = {
		amana: {
			rafale: 70, // km/h: rafale peste această valoare
			ploaie: 20, // mm pe zi
			zapada: 15, // cm pe zi
			resimtita: -20, // °C: temperatura resimțită minimă
			coduri: [ 95, 96, 99 ], // furtună / grindină
		},
		atentie: {
			rafale: 45,
			ploaie: 5,
			zapada: 2,
			resimtita: -8,
			probabilitate: 60, // % șansă de precipitații
			coduri: [ 45, 48, 65, 67, 75, 82, 86 ], // ceață, ploaie/ninsoare puternică, averse puternice
		},
	};

	const DURATA_CACHE = 30 * 60 * 1000;
	const CHEIE = 'trasee-meteo:';
	const API = 'https://api.open-meteo.com/v1/forecast';

	const CODURI = {
		0: 'Senin',
		1: 'Mai mult senin',
		2: 'Parțial noros',
		3: 'Înnorat',
		45: 'Ceață',
		48: 'Ceață cu chiciură',
		51: 'Burniță slabă',
		53: 'Burniță',
		55: 'Burniță densă',
		56: 'Burniță care îngheață',
		57: 'Burniță care îngheață',
		61: 'Ploaie slabă',
		63: 'Ploaie',
		65: 'Ploaie puternică',
		66: 'Ploaie care îngheață',
		67: 'Ploaie puternică care îngheață',
		71: 'Ninsoare slabă',
		73: 'Ninsoare',
		75: 'Ninsoare puternică',
		77: 'Fulgi de gheață',
		80: 'Averse slabe',
		81: 'Averse',
		82: 'Averse puternice',
		85: 'Averse de ninsoare',
		86: 'Averse puternice de ninsoare',
		95: 'Furtună',
		96: 'Furtună cu grindină',
		99: 'Furtună cu grindină puternică',
	};

	function descriere( cod ) {
		return CODURI[ cod ] || 'Fără date';
	}

	/**
	 * @param {Array<{lat:number, lon:number, ele:?number}>} puncte
	 * @return {Promise<{puncte: Array, ora: number}>}
	 */
	function obtine( puncte ) {
		const cheie = CHEIE + puncte.map( function ( p ) {
			return [ p.lat.toFixed( 4 ), p.lon.toFixed( 4 ), p.ele ? Math.round( p.ele ) : '' ].join( ',' );
		} ).join( ';' );

		try {
			const salvat = JSON.parse( localStorage.getItem( cheie ) );
			if ( salvat && Date.now() - salvat.ora < DURATA_CACHE ) {
				return Promise.resolve( salvat );
			}
		} catch ( e ) {
			// Fără stocare, cerem din nou.
		}

		const param = new URLSearchParams( {
			latitude: puncte.map( ( p ) => p.lat ).join( ',' ),
			longitude: puncte.map( ( p ) => p.lon ).join( ',' ),
			current: 'temperature_2m,apparent_temperature,precipitation,rain,snowfall,weather_code,wind_speed_10m,wind_gusts_10m',
			daily: 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_min,apparent_temperature_max,precipitation_sum,rain_sum,snowfall_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset',
			timezone: 'Europe/Bucharest',
			forecast_days: '16',
		} );
		// Altitudinea fiecărui punct: Open-Meteo ajustează temperatura după ea (important pe vârf).
		if ( puncte.every( ( p ) => p.ele ) ) {
			param.set( 'elevation', puncte.map( ( p ) => Math.round( p.ele ) ).join( ',' ) );
		}

		const control = new AbortController();
		const limita = setTimeout( () => control.abort(), 8000 );

		return fetch( API + '?' + param.toString(), { signal: control.signal } )
			.then( function ( r ) {
				clearTimeout( limita );
				if ( ! r.ok ) {
					throw new Error( 'Open-Meteo ' + r.status );
				}
				return r.json();
			} )
			.then( function ( json ) {
				const lista = Array.isArray( json ) ? json : [ json ];
				const rezultat = { ora: Date.now(), puncte: lista.map( normalizeaza ) };
				try {
					localStorage.setItem( cheie, JSON.stringify( rezultat ) );
				} catch ( e ) {
					// Merge și fără cache.
				}
				return rezultat;
			} );
	}

	function normalizeaza( j ) {
		const d = j.daily || {};
		const zile = ( d.time || [] ).map( function ( data, i ) {
			return {
				data: data,
				cod: d.weather_code[ i ],
				max: d.temperature_2m_max[ i ],
				min: d.temperature_2m_min[ i ],
				resimtitMin: d.apparent_temperature_min[ i ],
				resimtitMax: d.apparent_temperature_max[ i ],
				precipitatii: d.precipitation_sum[ i ],
				ploaie: d.rain_sum[ i ],
				zapada: d.snowfall_sum[ i ],
				probabilitate: d.precipitation_probability_max[ i ],
				vant: d.wind_speed_10m_max[ i ],
				rafale: d.wind_gusts_10m_max[ i ],
				rasarit: d.sunrise[ i ],
				apus: d.sunset[ i ],
			};
		} );
		const c = j.current || {};
		return {
			altitudine: j.elevation,
			curent: {
				temp: c.temperature_2m,
				resimtit: c.apparent_temperature,
				cod: c.weather_code,
				vant: c.wind_speed_10m,
				rafale: c.wind_gusts_10m,
				precipitatii: c.precipitation,
				zapada: c.snowfall,
			},
			zile: zile,
		};
	}

	/**
	 * Evaluează o zi (de la punctul cel mai expus). Întoarce nivelul și motivele.
	 */
	function evalueaza( zi ) {
		const motive = { amana: [], atentie: [] };
		[ 'amana', 'atentie' ].forEach( function ( nivel ) {
			const r = REGULI[ nivel ];
			if ( zi.rafale >= r.rafale ) {
				motive[ nivel ].push( 'rafale de ' + Math.round( zi.rafale ) + ' km/h' );
			}
			if ( zi.ploaie >= r.ploaie ) {
				motive[ nivel ].push( Math.round( zi.ploaie ) + ' mm de ploaie' );
			}
			if ( zi.zapada >= r.zapada ) {
				motive[ nivel ].push( Math.round( zi.zapada ) + ' cm de zăpadă nouă' );
			}
			if ( zi.resimtitMin <= r.resimtita ) {
				motive[ nivel ].push( 'se simte ca ' + Math.round( zi.resimtitMin ) + ' °C' );
			}
			if ( r.probabilitate && zi.probabilitate >= r.probabilitate ) {
				motive[ nivel ].push( zi.probabilitate + '% șanse de precipitații' );
			}
			if ( r.coduri.indexOf( zi.cod ) !== -1 ) {
				motive[ nivel ].push( descriere( zi.cod ).toLowerCase() );
			}
		} );

		if ( motive.amana.length ) {
			return { nivel: 'amana', mesaj: 'Mai bine amâni', motive: motive.amana };
		}
		if ( motive.atentie.length ) {
			const vant = motive.atentie.length === 1 && /rafale/.test( motive.atentie[ 0 ] );
			return { nivel: 'atentie', mesaj: vant ? 'Atenție la vânt' : 'Atenție la vreme', motive: motive.atentie };
		}
		return { nivel: 'bine', mesaj: 'Condiții bune', motive: [] };
	}

	/**
	 * Cea mai rea zi dintre mai multe puncte, pentru aceeași dată (de obicei plecare + vârf).
	 */
	function ceaMaiRea( zile ) {
		const ordine = { bine: 0, atentie: 1, amana: 2 };
		return zile.map( evalueaza ).reduce( function ( a, b ) {
			return ordine[ b.nivel ] > ordine[ a.nivel ] ? b : a;
		} );
	}

	window.TraseeMeteo = {
		obtine: obtine,
		evalueaza: evalueaza,
		ceaMaiRea: ceaMaiRea,
		descriere: descriere,
		REGULI: REGULI,
		sursa: 'Date meteo: Open-Meteo.com (CC BY 4.0)',
	};
}() );
