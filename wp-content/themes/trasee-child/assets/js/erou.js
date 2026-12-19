( function () {
	'use strict';

	var erou = document.querySelector( '.trasee-erou' );
	if ( ! erou ) {
		return;
	}

	var titlu = erou.querySelector( '.trasee-erou-titlu' );
	var cuvant = titlu.firstElementChild;
	var antet = document.querySelector( '.wp-site-blocks > header' );
	var linistit = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	var VARF = 487 / 1440;
	var PROPORTIE = 1920 / 1440;
	var asteapta = false;

	function aseaza() {
		var latime = erou.clientWidth;
		var inaltime = erou.clientHeight;
		var poza = Math.max( inaltime, latime / PROPORTIE );
		var raport = cuvant.offsetWidth / parseFloat( getComputedStyle( cuvant ).fontSize );
		var marime = Math.min( latime * ( latime < 901 ? 0.93 : 0.91 ) / raport, inaltime * 0.42 );
		var majuscula = marime * 0.73;

		if ( antet ) {
			document.documentElement.style.setProperty( '--trasee-antet', antet.offsetHeight + 'px' );
		}
		titlu.style.fontSize = marime + 'px';
		titlu.style.top = Math.max( poza * VARF + majuscula * 0.13 - marime * 0.86, 64 ) + 'px';
	}

	function deruleaza() {
		asteapta = false;
		if ( antet ) {
			antet.classList.toggle( 'trasee-antet-transparent', window.scrollY < erou.clientHeight - antet.offsetHeight - 8 );
		}
		if ( ! linistit && window.scrollY < window.innerHeight ) {
			titlu.style.transform = 'translateY(' + window.scrollY * 0.5 + 'px)';
		}
	}

	window.addEventListener( 'scroll', function () {
		if ( ! asteapta ) {
			asteapta = true;
			window.requestAnimationFrame( deruleaza );
		}
	}, { passive: true } );
	window.addEventListener( 'resize', aseaza );

	aseaza();
	deruleaza();
	if ( document.fonts && document.fonts.ready ) {
		document.fonts.ready.then( aseaza );
	}
}() );
