/**
 * [meteo_traseu]: afișarea prognozei pe pagina traseului.
 *
 * Responsabil: P1. Cererea, cache-ul și regulile mesajului sunt în meteo.js (window.TraseeMeteo).
 */
( function () {
	'use strict';

	const ZILE = 5;

	function esc( t ) {
		const d = document.createElement( 'div' );
		d.textContent = t == null ? '' : String( t );
		return d.innerHTML;
	}

	function r( n ) {
		return Math.round( n );
	}

	function ora( iso ) {
		return iso ? iso.slice( 11, 16 ) : '–';
	}

	function zi( iso, i ) {
		if ( i === 0 ) {
			return 'Azi';
		}
		if ( i === 1 ) {
			return 'Mâine';
		}
		const d = new Date( iso + 'T12:00:00' );
		const s = d.toLocaleDateString( 'ro-RO', { weekday: 'short', day: 'numeric' } );
		return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
	}

	function precipitatii( z ) {
		if ( z.zapada >= 0.5 ) {
			return r( z.zapada ) + ' cm zăpadă';
		}
		if ( z.zapada > 0 ) {
			return 'urme de zăpadă';
		}
		if ( z.precipitatii > 0 ) {
			return ( Math.round( z.precipitatii * 10 ) / 10 ).toLocaleString( 'ro-RO' ) + ' mm';
		}
		return 'fără';
	}

	function cardCurent( nume, alt, p ) {
		const c = p.curent;
		return '<div class="trasee-meteo-punct">' +
			'<p class="trasee-meteo-loc">' + esc( nume ) + ( alt ? ' · ' + esc( r( alt ) ) + ' m' : '' ) + '</p>' +
			'<p class="trasee-meteo-temp">' + esc( r( c.temp ) ) + '°</p>' +
			'<p class="trasee-meteo-stare">' + esc( window.TraseeMeteo.descriere( c.cod ) ) + '</p>' +
			'<dl>' +
			'<div><dt>Se simte ca</dt><dd>' + esc( r( c.resimtit ) ) + '°</dd></div>' +
			'<div><dt>Vânt</dt><dd>' + esc( r( c.vant ) ) + ' km/h</dd></div>' +
			'<div><dt>Rafale</dt><dd>' + esc( r( c.rafale ) ) + ' km/h</dd></div>' +
			'<div><dt>Răsărit / apus</dt><dd>' + esc( ora( p.zile[ 0 ].rasarit ) ) + ' / ' + esc( ora( p.zile[ 0 ].apus ) ) + '</dd></div>' +
			'</dl></div>';
	}

	function tabelZile( pl, vf ) {
		let h = '<div class="trasee-meteo-tabel"><table><caption>Prognoza pe ' + ZILE + ' zile</caption><thead><tr>' +
			'<th scope="col">Ziua</th><th scope="col">Plecare</th><th scope="col">Vârf</th><th scope="col">Rafale pe vârf</th><th scope="col">Ploaie / zăpadă</th><th scope="col">Răsărit / apus</th><th scope="col"><span class="screen-reader-text">Mesaj</span></th></tr></thead><tbody>';
		for ( let i = 0; i < ZILE && i < pl.zile.length; i++ ) {
			const a = pl.zile[ i ];
			const b = vf.zile[ i ];
			const v = window.TraseeMeteo.ceaMaiRea( [ a, b ] );
			h += '<tr>' +
				'<th scope="row">' + esc( zi( a.data, i ) ) + '<small>' + esc( window.TraseeMeteo.descriere( b.cod ) ) + '</small></th>' +
				'<td>' + esc( r( a.min ) ) + '° / ' + esc( r( a.max ) ) + '°</td>' +
				'<td>' + esc( r( b.min ) ) + '° / ' + esc( r( b.max ) ) + '°<small>se simte ' + esc( r( b.resimtitMin ) ) + '°</small></td>' +
				'<td>' + esc( r( b.rafale ) ) + ' km/h</td>' +
				'<td>' + esc( precipitatii( b ) ) + ( b.probabilitate != null ? '<small>' + esc( b.probabilitate ) + '% șanse</small>' : '' ) + '</td>' +
				'<td>' + esc( ora( a.rasarit ) ) + ' / ' + esc( ora( a.apus ) ) + '</td>' +
				'<td><span class="trasee-meteo-pastila trasee-meteo-pastila--' + esc( v.nivel ) + '" title="' + esc( v.motive.join( ', ' ) ) + '">' + esc( v.mesaj ) + '</span></td>' +
				'</tr>';
		}
		return h + '</tbody></table></div>';
	}

	document.querySelectorAll( '[data-trasee-meteo]' ).forEach( function ( s ) {
		const continut = s.querySelector( '[data-trasee-continut]' );
		const verdict = s.querySelector( '[data-trasee-verdict]' );
		let date;
		try {
			date = JSON.parse( s.dataset.traseeMeteo );
		} catch ( e ) {
			return;
		}
		if ( ! window.TraseeMeteo ) {
			return;
		}

		window.TraseeMeteo.obtine( [ date.plecare, date.varf ] )
			.then( function ( m ) {
				const pl = m.puncte[ 0 ];
				const vf = m.puncte[ 1 ] || m.puncte[ 0 ];
				const azi = window.TraseeMeteo.ceaMaiRea( [ pl.zile[ 0 ], vf.zile[ 0 ] ] );
				verdict.hidden = false;
				verdict.className = 'trasee-meteo-verdict trasee-meteo-verdict--' + azi.nivel;
				verdict.innerHTML = '<strong>Azi: ' + esc( azi.mesaj ) + '</strong>' + ( azi.motive.length ? '<span>' + esc( azi.motive.join( ', ' ) ) + '</span>' : '' );

				continut.innerHTML =
					'<div class="trasee-meteo-acum">' +
					cardCurent( 'La plecare', date.plecare.ele || pl.altitudine, pl ) +
					cardCurent( 'Pe vârf', date.varf.ele || vf.altitudine, vf ) +
					'</div>' +
					tabelZile( pl, vf ) +
					'<p class="trasee-meteo-actualizat">Actualizat la ' + esc( new Date( m.ora ).toLocaleTimeString( 'ro-RO', { hour: '2-digit', minute: '2-digit' } ) ) + '.</p>';
			} )
			.catch( function () {
				continut.innerHTML = '<p class="trasee-meteo-eroare"><strong>Prognoza nu se poate încărca acum.</strong> Încearcă din nou peste câteva minute sau verifică vremea pe <a href="https://www.meteoromania.ro/">meteoromania.ro</a>. Restul paginii funcționează normal.</p>';
			} );
	} );
}() );
