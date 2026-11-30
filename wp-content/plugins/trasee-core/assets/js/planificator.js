/**
 * Calculatorul de timp și checklist-ul din [planificator_tura].
 *
 * Responsabil: P5.
 *
 * Regula lui Naismith: ore = km / 5 + urcare / 600.
 */
( function () {
	'use strict';

	const prefixBifa = 'trasee-checklist:';

	function durata( minute ) {
		return Math.floor( minute / 60 ) + ' h ' + ( minute % 60 ) + ' min';
	}

	document.querySelectorAll( '[data-trasee-calculator]' ).forEach( function ( formular ) {
		const rezultat = formular.querySelector( 'output' );
		formular.hidden = false;
		formular.addEventListener( 'input', function () {
			rezultat.textContent = '';
		} );
		formular.addEventListener( 'submit', function ( eveniment ) {
			eveniment.preventDefault();
			const km = formular.elements.distanta.valueAsNumber;
			const urcare = formular.elements.urcare.valueAsNumber;
			const minute = Math.ceil( km * 12 + urcare / 10 );

			if ( ! Number.isSafeInteger( minute ) ) {
				rezultat.textContent = 'Verifică distanța și urcarea introduse.';
				return;
			}

			const pauze = Math.ceil( minute / 60 ) * 10;
			rezultat.textContent = 'Mers: ' + durata( minute ) + '. Pauze: ' + durata( pauze ) +
				' (10 minute pentru fiecare oră începută). Total orientativ: ' + durata( minute + pauze ) + '.';
		} );
	} );

	const bife = document.querySelectorAll( '[data-trasee-bifa]' );
	bife.forEach( function ( bifa ) {
		const cheie = bifa.dataset.traseeBifa;
		try {
			bifa.checked = localStorage.getItem( prefixBifa + cheie ) === '1';
		} catch {
			// Lista funcționează și când browserul restricționează stocarea.
		}

		bifa.addEventListener( 'change', function () {
			bife.forEach( function ( altaBifa ) {
				if ( altaBifa.dataset.traseeBifa === cheie ) {
					altaBifa.checked = bifa.checked;
				}
			} );
			try {
				localStorage.setItem( prefixBifa + cheie, bifa.checked ? '1' : '0' );
			} catch {
				// Bifa rămâne disponibilă în pagina curentă.
			}
		} );
	} );
} )();
