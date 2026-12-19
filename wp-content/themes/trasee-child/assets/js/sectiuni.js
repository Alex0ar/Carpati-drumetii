/**
 * Paginile cu text (Masive, Echipament, Siguranță, Hărți offline, Marcaje, Abonament etc.)
 * capătă ritmul primei pagini: fiecare secțiune (un titlu H2 și ce urmează după el)
 * devine o bandă pe toată lățimea, albă, gri sau închisă, cu titlul în stânga și textul în dreapta.
 * Imaginile primesc forme (arcadă, frunză, ovală, organică).
 *
 * Schimbă doar afișarea: conținutul din baza de date rămâne exact cum e.
 * Responsabil: P1.
 */
( function () {
	'use strict';

	var continut = document.querySelector( 'main .entry-content' );
	if ( ! continut ) {
		return;
	}

	// 1. Forme pentru imagini, pe toate paginile (în afară de imaginile din blocurile Cover).
	var forme = [ 'arcada', 'frunza', 'organica', 'ovala' ];
	// Fiecare pagină începe cu altă formă, ca să nu arate toate la fel.
	var nr = location.pathname.split( '' ).reduce( function ( s, c ) {
		return s + c.charCodeAt( 0 );
	}, 0 ) % forme.length;
	continut.querySelectorAll( 'figure.wp-block-image' ).forEach( function ( fig ) {
		if ( fig.closest( '.wp-block-cover' ) || fig.closest( '.trasee-card' ) ) {
			return;
		}
		fig.classList.add( 'trasee-forma', 'trasee-forma--' + forme[ nr % forme.length ] );
		if ( ! fig.closest( '.wp-block-columns' ) ) {
			fig.classList.add( 'trasee-forma--umbra', 'trasee-umbra--' + ( nr % 3 ) );
		}
		nr++;
	} );

	// 2. Benzile: doar pe paginile alcătuite din „titlu + text”, fără blocuri lățite.
	var copii = Array.prototype.slice.call( continut.children );
	var titluri = copii.filter( function ( el ) {
		return el.tagName === 'H2';
	} );
	var latite = copii.filter( function ( el ) {
		return el.classList.contains( 'alignwide' );
	} );
	var pePagina = copii.some( function ( el ) {
		return el.classList.contains( 'alignfull' );
	} );
	if ( ! document.body.classList.contains( 'page' ) || ! titluri.length || pePagina || latite.length > 2 ) {
		return;
	}

	document.body.classList.add( 'trasee-cu-benzi' );

	var grupe = [];
	var curenta = { titlu: null, elemente: [] };
	copii.forEach( function ( el ) {
		if ( el.tagName === 'H2' ) {
			grupe.push( curenta );
			curenta = { titlu: el, elemente: [] };
		} else {
			curenta.elemente.push( el );
		}
	} );
	grupe.push( curenta );

	var esteLata = function ( elemente ) {
		return elemente.some( function ( el ) {
			return el.matches( '.wp-block-columns, .wp-block-table, .wp-block-group.has-background:not(.trasee-callout), .is-layout-grid' );
		} ) || elemente.filter( function ( el ) {
			return el.matches( '.wp-block-details' );
		} ).length > 3;
	};

	var indice = 0;
	grupe.forEach( function ( grupa ) {
		if ( ! grupa.titlu && ! grupa.elemente.length ) {
			return;
		}

		var banda = document.createElement( 'section' );
		var interior = document.createElement( 'div' );
		banda.className = 'trasee-banda alignfull';
		interior.className = 'trasee-banda-in';
		banda.appendChild( interior );
		continut.insertBefore( banda, grupa.titlu || grupa.elemente[ 0 ] );

		var imagini = grupa.elemente.filter( function ( el ) {
			return el.matches( 'figure.wp-block-image' );
		} );

		// Începutul paginii (înainte de primul titlu): text mare, cu imaginea alături.
		if ( ! grupa.titlu ) {
			banda.classList.add( 'trasee-banda--intro' );
			var doarText = grupa.elemente.every( function ( el ) {
				return el.matches( 'p, ul, ol, figure.wp-block-image' );
			} );
			if ( imagini.length && doarText && grupa.elemente.length > imagini.length ) {
				banda.classList.add( 'trasee-banda--cu-imagine' );
			}
			grupa.elemente.forEach( function ( el ) {
				interior.appendChild( el );
			} );
			return;
		}

		var ton = [ 'gri', 'alba', 'inchisa', 'alba' ][ indice % 4 ];
		banda.classList.add( 'trasee-banda--' + ton );
		indice++;

		if ( esteLata( grupa.elemente ) ) {
			banda.classList.add( 'trasee-banda--lata' );
			interior.appendChild( grupa.titlu );
			grupa.elemente.forEach( function ( el ) {
				interior.appendChild( el );
			} );
			return;
		}

		var cap = document.createElement( 'div' );
		var text = document.createElement( 'div' );
		cap.className = 'trasee-banda-cap';
		text.className = 'trasee-banda-text';
		interior.appendChild( cap );
		interior.appendChild( text );
		cap.appendChild( grupa.titlu );
		grupa.elemente.forEach( function ( el ) {
			( el.matches( 'figure.wp-block-image' ) ? cap : text ).appendChild( el );
		} );
	} );
}() );
