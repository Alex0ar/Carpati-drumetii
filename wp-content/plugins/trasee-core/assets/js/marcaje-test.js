/**
 * [marcaje_test]: „Ajungi la o intersecție, pe unde mergi?”
 *
 * Responsabil: P1.
 * Fără JavaScript, fiecare întrebare are răspunsul într-un <details>.
 */
( function () {
	'use strict';

	document.querySelectorAll( '.trasee-marcaje-test' ).forEach( function ( test ) {
		const intrebari = test.querySelectorAll( '.trasee-marcaje-intrebare' );
		const scor = test.querySelector( '[data-trasee-scor]' );
		const raspunsuri = new Map();
		test.classList.add( 'is-js' );

		intrebari.forEach( function ( q ) {
			const corect = Number( q.dataset.corect );
			const raspuns = q.querySelector( '.trasee-marcaje-raspuns' );
			q.querySelectorAll( '[data-varianta]' ).forEach( function ( b ) {
				b.addEventListener( 'click', function () {
					if ( raspunsuri.has( q ) ) {
						return;
					}
					const ales = Number( b.dataset.varianta );
					const bine = ales === corect;
					raspunsuri.set( q, bine );
					b.classList.add( bine ? 'is-corect' : 'is-gresit' );
					b.setAttribute( 'aria-pressed', 'true' );
					q.querySelector( '[data-varianta="' + corect + '"]' ).classList.add( 'is-corect' );
					q.querySelectorAll( '[data-varianta]' ).forEach( ( x ) => { x.disabled = true; } );
					q.classList.add( bine ? 'is-bine' : 'is-gresit' );
					raspuns.open = true;
					raspuns.querySelector( 'summary' ).textContent = bine ? 'Corect' : 'Nu chiar';

					if ( raspunsuri.size === intrebari.length ) {
						const n = [ ...raspunsuri.values() ].filter( Boolean ).length;
						scor.textContent = n === intrebari.length
							? 'Ai răspuns corect la toate cele ' + n + ' întrebări. Drum bun!'
							: 'Ai răspuns corect la ' + n + ' din ' + intrebari.length + '. Recitește explicațiile de mai sus înainte de tură.';
					}
				} );
			} );
		} );
	} );
}() );
