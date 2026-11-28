<?php
/**
 * [fisa_traseu]: fișa tehnică a traseului curent, pe pagina de traseu.
 *
 * Responsabil: P4.
 *
 * Ce trebuie să facă:
 * 1. Afișează, ca listă de tip „etichetă: valoare”, câmpurile traseului (numele sunt în docs/CONVENTII.md):
 *    - Masiv (taxonomie), Dificultate (taxonomie)
 *    - Punct de plecare (punct_plecare), Marcaj (marcaj), Sezon (sezon)
 *    - Distanță (distanta_km, „km”), Durată (durata_ore, „ore”)
 *    - Diferență de nivel (diferenta_nivel_m, „m”), Altitudine maximă (altitudine_max_m, „m”)
 * 2. Sare peste câmpurile goale.
 * 3. Arată bine pe telefon, în două coloane înguste sau un rând pe câmp.
 * 4. Toate valorile trec prin esc_html().
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează fișa tehnică.
 *
 * @return string HTML.
 */
function trasee_sc_fisa_traseu() {
	/*
	 * TODO P4: înlocuiește return-ul de jos cu implementarea. Un punct de plecare:
	 *
	 * $randuri = array(
	 *     'Distanță' => trasee_camp( 'distanta_km' ) ? trasee_camp( 'distanta_km' ) . ' km' : '',
	 *     // ... restul câmpurilor ...
	 * );
	 * // <dl class="trasee-fisa"> cu <dt>/<dd> doar pentru valorile ne-goale.
	 */
	return trasee_in_lucru( 'fisa_traseu', 'P4' );
}
add_shortcode( 'fisa_traseu', 'trasee_sc_fisa_traseu' );
