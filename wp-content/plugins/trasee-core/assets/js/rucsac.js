/**
 * [rucsac_interactiv] și [straturi], pe pagina Echipament.
 *
 * Responsabil: P1.
 */
( function () {
	'use strict';

	const PREFIX = 'trasee-rucsac-x:';

	function citeste( cheie ) {
		try {
			return localStorage.getItem( PREFIX + cheie );
		} catch ( e ) {
			return null;
		}
	}

	function scrie( cheie, valoare ) {
		try {
			localStorage.setItem( PREFIX + cheie, valoare );
		} catch ( e ) {
			// Merge și fără stocare.
		}
	}

	function esc( t ) {
		const d = document.createElement( 'div' );
		d.textContent = t;
		return d.innerHTML;
	}

	function sezonulDeAcum() {
		const l = new Date().getMonth() + 1;
		return l === 12 || l <= 2 ? 'iarna' : l <= 5 ? 'primavara' : l <= 8 ? 'vara' : 'toamna';
	}

	// -------------------------------------------------------------------------
	// Rucsacul
	// -------------------------------------------------------------------------

	document.querySelectorAll( '.trasee-rucsac-x' ).forEach( function ( r ) {
		let obiecte = [];
		try {
			obiecte = JSON.parse( r.querySelector( '[data-trasee-obiecte]' ).textContent );
		} catch ( e ) {
			return;
		}
		const progres = r.querySelector( '[data-trasee-progres]' );
		const ordineDurate = { zi: 0, cabana: 1, multe: 2 };

		// Alegerea de data trecută (sau sezonul de acum).
		const sezon = citeste( '_sezon' ) || sezonulDeAcum();
		const durata = citeste( '_durata' ) || 'zi';
		[ [ 'trasee-sezon', sezon ], [ 'trasee-durata', durata ] ].forEach( function ( p ) {
			const radio = r.querySelector( 'input[name="' + p[ 0 ] + '"][value="' + p[ 1 ] + '"]' );
			if ( radio ) {
				radio.checked = true;
			}
		} );

		function deAfisat() {
			const s = r.querySelector( 'input[name="trasee-sezon"]:checked' ).value;
			const d = r.querySelector( 'input[name="trasee-durata"]:checked' ).value;
			return obiecte.filter( function ( o ) {
				return o.sezoane.indexOf( s ) !== -1 && ordineDurate[ o.durata ] <= ordineDurate[ d ];
			} );
		}

		function randeaza() {
			const lista = deAfisat();
			r.querySelectorAll( '.trasee-rucsac-x-zona' ).forEach( function ( z ) {
				const dinZona = lista.filter( ( o ) => o.zona === z.dataset.zona );
				z.hidden = ! dinZona.length;
				z.querySelector( 'ul' ).innerHTML = dinZona.map( function ( o ) {
					return '<li><label><input type="checkbox" data-obiect="' + esc( o.cheie ) + '"' + ( citeste( o.cheie ) === '1' ? ' checked' : '' ) + '><span>' + esc( o.text ) + '</span></label></li>';
				} ).join( '' );
			} );
			actualizeaza();
		}

		function actualizeaza() {
			const bife = r.querySelectorAll( '[data-obiect]' );
			const gata = [ ...bife ].filter( ( b ) => b.checked ).length;
			progres.textContent = gata + ' / ' + bife.length;
			r.querySelectorAll( '.trasee-rucsac-x-zona' ).forEach( function ( z ) {
				const b = z.querySelectorAll( '[data-obiect]' );
				const g = [ ...b ].filter( ( x ) => x.checked ).length;
				z.querySelector( '[data-trasee-numar]' ).textContent = b.length ? g + '/' + b.length : '';
				const forma = r.querySelector( '.z[data-zona="' + z.dataset.zona + '"]' );
				if ( forma ) {
					// Zona de pe desen se „umple” pe măsură ce bifezi.
					forma.style.setProperty( '--umplut', b.length ? g / b.length : 0 );
					forma.classList.toggle( 'is-goala', ! b.length );
					forma.classList.toggle( 'is-plina', b.length > 0 && g === b.length );
				}
			} );
		}

		r.addEventListener( 'change', function ( e ) {
			if ( e.target.matches( '[data-obiect]' ) ) {
				scrie( e.target.dataset.obiect, e.target.checked ? '1' : '0' );
				actualizeaza();
			} else if ( e.target.name === 'trasee-sezon' || e.target.name === 'trasee-durata' ) {
				scrie( e.target.name === 'trasee-sezon' ? '_sezon' : '_durata', e.target.value );
				randeaza();
			}
		} );

		// Când treci peste un obiect sau o zonă, zona se evidențiază pe desen.
		function evidentiaza( zona ) {
			r.querySelectorAll( '.z' ).forEach( ( g ) => g.classList.toggle( 'is-activa', g.dataset.zona === zona ) );
		}
		r.addEventListener( 'pointerover', function ( e ) {
			const z = e.target.closest( '[data-zona]' );
			evidentiaza( z ? z.dataset.zona : null );
		} );
		r.addEventListener( 'focusin', function ( e ) {
			const z = e.target.closest( '[data-zona]' );
			evidentiaza( z ? z.dataset.zona : null );
		} );
		r.addEventListener( 'pointerleave', () => evidentiaza( null ) );

		r.classList.add( 'is-js' );
		randeaza();
	} );

	// -------------------------------------------------------------------------
	// Cele 3 straturi
	// -------------------------------------------------------------------------

	document.querySelectorAll( '[data-trasee-straturi]' ).forEach( function ( s ) {
		const pasi = s.querySelectorAll( '[data-strat]' );
		function arata( n ) {
			s.dataset.nivel = n;
			pasi.forEach( function ( p ) {
				const k = Number( p.dataset.strat );
				p.classList.toggle( 'is-activ', k === n );
				p.classList.toggle( 'is-pus', k <= n );
				p.querySelector( 'button' ).setAttribute( 'aria-pressed', k <= n ? 'true' : 'false' );
			} );
		}
		pasi.forEach( function ( p ) {
			p.querySelector( 'button' ).addEventListener( 'click', function () {
				arata( Number( p.dataset.strat ) );
			} );
		} );
		s.classList.add( 'is-js' );
		arata( 1 );
	} );
}() );

// Reurcat: primul deploy l-a lăsat gol pe server (InfinityFree).
