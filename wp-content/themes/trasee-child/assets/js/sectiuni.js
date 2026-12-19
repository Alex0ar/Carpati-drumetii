/**
 * Mici îmbunătățiri de afișare pe paginile site-ului. Schimbă doar afișarea, nu și conținutul.
 * Responsabil: P1.
 */
( function () {
	'use strict';

	var continut = document.querySelector( 'main .entry-content' );

	// 1. Imaginile din conținut primesc forme: arcadă, frunză, organică sau ovală, cu o umbră colorată.
	if ( continut ) {
		var forme = [ 'arcada', 'frunza', 'organica', 'ovala' ];
		// Fiecare pagină începe cu altă formă, ca să nu arate toate la fel.
		var nr = location.pathname.split( '' ).reduce( function ( s, c ) {
			return s + c.charCodeAt( 0 );
		}, 0 ) % forme.length;
		// O imagine printre primele 3 blocuri ale paginii devine fundalul benzii de titlu (designul P2): fără formă.
		var primele = Array.prototype.slice.call( continut.children, 0, 3 );

		continut.querySelectorAll( 'figure.wp-block-image' ).forEach( function ( fig ) {
			if ( fig.closest( '.wp-block-cover' ) || fig.closest( '.trasee-card' ) || primele.indexOf( fig ) !== -1 ) {
				return;
			}
			fig.classList.add( 'trasee-forma', 'trasee-forma--' + forme[ nr % forme.length ] );
			if ( ! fig.closest( '.wp-block-columns' ) && ! fig.closest( '.has-background' ) ) {
				fig.classList.add( 'trasee-forma--umbra', 'trasee-umbra--' + ( nr % 3 ) );
			}
			nr++;
		} );
	}

	// 2. „Premium:” din titlul articolelor apare ca etichetă (Jurnal, articol, „Citește și”).
	document.querySelectorAll( '.wp-block-latest-posts__post-title, h1.wp-block-post-title, .trasee-citeste .wp-block-post-title a' ).forEach( function ( titlu ) {
		var text = titlu.firstChild;
		if ( text && 3 === text.nodeType && /^\s*Premium:\s*/.test( text.nodeValue ) ) {
			text.nodeValue = text.nodeValue.replace( /^\s*Premium:\s*/, '' );
			var eticheta = document.createElement( 'span' );
			eticheta.className = 'trasee-eticheta-premium';
			eticheta.textContent = 'Premium';
			titlu.insertBefore( eticheta, titlu.firstChild );
		}
	} );

	// 3. Lista de rucsac (Echipament): bifele rămân salvate în browser.
	var rucsac = document.querySelector( '.trasee-rucsac' );
	if ( rucsac ) {
		var CHEIE = 'trasee-rucsac';
		var bife = rucsac.querySelectorAll( 'input[type="checkbox"]' );
		var numar = rucsac.querySelector( '.trasee-rucsac-numar' );
		var salvate = {};
		try {
			salvate = JSON.parse( window.localStorage.getItem( CHEIE ) ) || {};
		} catch ( e ) {}
		var actualizeaza = function () {
			var gata = 0;
			bife.forEach( function ( b ) {
				if ( b.checked ) {
					gata++;
				}
			} );
			if ( numar ) {
				numar.textContent = 'Ai pus în rucsac ' + gata + ' din ' + bife.length + ' lucruri.';
			}
		};
		bife.forEach( function ( b, i ) {
			var id = b.dataset.rucsac || String( i );
			b.checked = !! salvate[ id ];
			b.addEventListener( 'change', function () {
				salvate[ id ] = b.checked;
				try {
					window.localStorage.setItem( CHEIE, JSON.stringify( salvate ) );
				} catch ( e ) {}
				actualizeaza();
			} );
		} );
		actualizeaza();
	}

	// 4. Abonamente: PMPro scrie „now.” la plata unică; textul apare în română.
	document.querySelectorAll( '.pmpro_levels_table' ).forEach( function ( tabel ) {
		var w = document.createTreeWalker( tabel, NodeFilter.SHOW_TEXT );
		var n;
		while ( ( n = w.nextNode() ) ) {
			if ( /\bnow\./.test( n.nodeValue ) ) {
				n.nodeValue = n.nodeValue.replace( /\s*\bnow\./, ', plată unică.' );
			}
		}
	} );

	// 5. „Citește și”: nu arăta articolul pe care îl citești deja.
	document.querySelectorAll( '.trasee-citeste .wp-block-post' ).forEach( function ( articol ) {
		var link = articol.querySelector( 'a[href]' );
		if ( link && link.pathname === location.pathname ) {
			articol.remove();
		}
	} );
}() );
