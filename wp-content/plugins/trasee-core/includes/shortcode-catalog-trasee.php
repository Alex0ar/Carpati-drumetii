<?php
/**
 * [catalog_trasee]: lista tuturor traseelor, cu filtre, pe pagina Trasee.
 *
 * Responsabil: P4.
 *
 * Ce trebuie să facă:
 * 1. Afișează toate traseele publicate ca un card fiecare:
 *    - imaginea reprezentativă și titlul (link)
 *    - masivul și dificultatea (taxonomiile 'masiv' și 'dificultate')
 *    - durata_ore și distanta_km
 * 2. Fiecare card primește data-masiv, data-dificultate și data-durata, pentru filtrare.
 * 3. Deasupra, trei <select>-uri: masiv, dificultate și durată (sub 4 h, 4–7 h, peste 7 h).
 *    Filtrarea o face assets/js/catalog.js, fără reîncărcarea paginii.
 * 4. Fără JavaScript, toate cardurile rămân vizibile.
 * 5. Pe telefon: un card pe rând, filtrele unul sub altul. Pe desktop: grilă de 2–3 coloane.
 * 6. Opțional: [catalog_trasee limita="3"] pentru blocul „Trasee recomandate” de pe Acasă.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează catalogul de trasee.
 *
 * @param array|string $atts Atributele shortcode-ului.
 * @return string HTML.
 */
function trasee_sc_catalog_trasee( $atts ) {
	$atts = shortcode_atts(
		array(
			'limita'  => -1,
			'filtre'  => 'da',
		),
		$atts,
		'catalog_trasee'
	);

	/*
	 * TODO P4: înlocuiește return-ul de jos cu implementarea. Un punct de plecare:
	 *
	 * $trasee = get_posts( array( 'post_type' => 'traseu', 'numberposts' => (int) $atts['limita'] ) );
	 * wp_enqueue_script( 'trasee-catalog' );
	 * ob_start();
	 * // ... filtrele (dacă $atts['filtre'] === 'da') și cardurile ...
	 * return ob_get_clean();
	 */
	return trasee_in_lucru( 'catalog_trasee', 'P4' );
}
add_shortcode( 'catalog_trasee', 'trasee_sc_catalog_trasee' );
