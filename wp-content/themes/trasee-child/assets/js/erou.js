( function () {
	'use strict';

	var erou = document.querySelector( '.trasee-erou' );
	if ( ! erou ) {
		return;
	}

	var titlu = erou.querySelector( '.trasee-erou-titlu' );
	var cuvant = titlu.firstElementChild;
	var linistit = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	var VARF = 487 / 1440;
	var PROPORTIE = 1920 / 1440;
	var asteapta = false;
	var creasta = erou.querySelectorAll( '.trasee-erou-strat' )[ 1 ];
	var tinta = { x: 0, y: 0 };
	var acum = { x: 0, y: 0 };

	function aseaza() {
		var latime = erou.clientWidth;
		var inaltime = erou.clientHeight;
		var poza = Math.max( inaltime, latime / PROPORTIE );
		var raport = cuvant.offsetWidth / parseFloat( getComputedStyle( cuvant ).fontSize );
		var marime = Math.min( latime * ( latime < 901 ? 0.93 : 0.91 ) / raport, inaltime * 0.42 );
		var majuscula = marime * 0.73;

		titlu.style.fontSize = marime + 'px';
		titlu.style.top = Math.max( poza * VARF + majuscula * 0.13 - marime * 0.86, 64 ) + 'px';
	}

	function deruleaza() {
		asteapta = false;
		if ( linistit || window.scrollY >= erou.clientHeight ) {
			return;
		}
		acum.x += ( tinta.x - acum.x ) * 0.09;
		acum.y += ( tinta.y - acum.y ) * 0.09;
		titlu.style.transform = 'translate3d(' + acum.x * -16 + 'px,' + ( window.scrollY * 0.92 + acum.y * -8 ) + 'px,0)';
		if ( creasta ) {
			creasta.style.transform = 'translate3d(' + acum.x * 12 + 'px,' + acum.y * 5 + 'px,0) scale(1.03)';
		}
		if ( Math.abs( tinta.x - acum.x ) + Math.abs( tinta.y - acum.y ) > 0.002 ) {
			cere();
		}
	}

	function cere() {
		if ( ! asteapta ) {
			asteapta = true;
			window.requestAnimationFrame( deruleaza );
		}
	}

	window.addEventListener( 'scroll', cere, { passive: true } );
	if ( ! linistit && window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches ) {
		erou.addEventListener( 'pointermove', function ( e ) {
			tinta.x = e.clientX / window.innerWidth * 2 - 1;
			tinta.y = e.clientY / window.innerHeight * 2 - 1;
			cere();
		} );
		erou.addEventListener( 'pointerleave', function () {
			tinta.x = 0;
			tinta.y = 0;
			cere();
		} );
	}
	window.addEventListener( 'resize', aseaza );

	aseaza();
	deruleaza();
	if ( document.fonts && document.fonts.ready ) {
		document.fonts.ready.then( aseaza );
	}
}() );
