/**
 * Imaginile din conținutul paginilor primesc forme: arcadă, frunză, organică sau ovală,
 * cu o umbră colorată în spate. Schimbă doar afișarea, nu și conținutul paginilor.
 * Responsabil: P1.
 */
( function () {
	'use strict';

	var continut = document.querySelector( 'main .entry-content' );
	if ( ! continut ) {
		return;
	}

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
}() );
