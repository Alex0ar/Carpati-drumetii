( function () {
	'use strict';

	var antet = document.querySelector( '.wp-site-blocks > header' );
	if ( ! antet ) {
		return;
	}

	var erou = document.querySelector( '.trasee-erou, .trasee-cap, main > .wp-block-group > h1.wp-block-post-title, .page-template-page-no-title main > .entry-content > .wp-block-cover:first-child' );
	var asteapta = false;

	function deruleaza() {
		asteapta = false;
		// Antetul e transparent doar sus de tot; după 20 px de scroll primește fundal, ca textele să nu se suprapună.
		antet.classList.toggle( 'trasee-antet-transparent', !! erou && window.scrollY < 20 );
	}

	window.addEventListener( 'scroll', function () {
		if ( ! asteapta ) {
			asteapta = true;
			window.requestAnimationFrame( deruleaza );
		}
	}, { passive: true } );
	window.addEventListener( 'resize', deruleaza );
	deruleaza();

	var meniu = antet.querySelector( '.trasee-meniu .wp-block-navigation__responsive-container' );
	if ( ! meniu ) {
		return;
	}

	var aici = window.location.pathname;
	meniu.querySelectorAll( 'a[href]' ).forEach( function ( a ) {
		if ( a.pathname === aici ) {
			a.setAttribute( 'aria-current', 'page' );
		}
	} );

	[ 'pointerover', 'focusin' ].forEach( function ( n ) {
		meniu.addEventListener( n, function ( e ) {
			var a = e.target.closest( 'a[href]' );
			if ( a ) {
				meniu.dataset.poza = a.pathname.replace( /\//g, '' ) || 'acasa';
			}
		} );
	} );
}() );
