<?php
/**
 * [planificator_tura]: calculatorul de timp și checklist-ul, pe pagina Planificator de tură.
 *
 * Responsabil: P5.
 *
 * Ce trebuie să facă:
 * 1. Un formular cu: distanța (km), urcarea totală (m), opțional coborârea (m).
 * 2. Calculul timpului, după regula lui Naismith: ore = km / 5 + urcare / 600.
 *    Rezultatul se afișează în ore și minute, plus o marjă recomandată pentru pauze.
 * 3. Un checklist bifabil, cu trei grupe: înainte de plecare, în rucsac, pe traseu.
 *    Bifele se salvează în browser (localStorage), ca să nu se piardă la reîncărcare.
 * 4. Calculul și bifele le face assets/js/planificator.js. Fără JavaScript, lista rămâne lizibilă.
 * 5. Etichete <label> pe toate câmpurile, butoane de cel puțin 44 px pe telefon.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează planificatorul.
 *
 * @return string HTML.
 */
function trasee_sc_planificator_tura() {
	/*
	 * TODO P5: înlocuiește return-ul de jos cu implementarea. Un punct de plecare:
	 *
	 * wp_enqueue_script( 'trasee-planificator' );
	 * ob_start();
	 * // <form class="trasee-planificator"> ... </form>
	 * // <ul class="trasee-checklist"> ... </ul>
	 * return ob_get_clean();
	 */
	return trasee_in_lucru( 'planificator_tura', 'P5' );
}
add_shortcode( 'planificator_tura', 'trasee_sc_planificator_tura' );
