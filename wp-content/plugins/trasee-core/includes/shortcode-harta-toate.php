<?php
/**
 * [harta_toate]: harta cu toate traseele și cabanele, pe pagina Hartă interactivă.
 *
 * Responsabil: P3.
 *
 * Ce trebuie să facă:
 * 1. Ia toate traseele publicate (tipul de conținut 'traseu').
 * 2. Pentru fiecare: titlul, link-ul, start_lat, start_lng și masivul (taxonomia 'masiv').
 * 3. Le pune ca JSON în data-trasee. Pune URL-ul data/cabane.geojson în data-cabane.
 * 4. assets/js/harta.js desenează:
 *    - un marker la startul fiecărui traseu, cu popup și link „Vezi traseul”
 *    - stratul de cabane, dintr-un export static Overpass Turbo, fără cereri live
 *    - un filtru pe masiv
 * 5. Aceeași bază, același strat și aceeași atribuire ca la [harta_traseu].
 *
 * Folosire: [harta_toate] sau [harta_toate inaltime="560"]
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează harta generală.
 *
 * @param array|string $atts Atributele shortcode-ului.
 * @return string HTML.
 */
function trasee_sc_harta_toate( $atts ) {
	$atts = shortcode_atts( array( 'inaltime' => 520 ), $atts, 'harta_toate' );

	/*
	 * TODO P3: înlocuiește return-ul de jos cu implementarea. Un punct de plecare:
	 *
	 * $date = array();
	 * foreach ( get_posts( array( 'post_type' => 'traseu', 'numberposts' => -1 ) ) as $t ) {
	 *     $masive = wp_get_post_terms( $t->ID, 'masiv', array( 'fields' => 'slugs' ) );
	 *     $date[] = array(
	 *         'titlu' => get_the_title( $t ),
	 *         'url'   => get_permalink( $t ),
	 *         'lat'   => (float) trasee_camp( 'start_lat', $t->ID ),
	 *         'lng'   => (float) trasee_camp( 'start_lng', $t->ID ),
	 *         'masiv' => $masive ? $masive[0] : '',
	 *     );
	 * }
	 * trasee_core_incarca_harta();
	 * return sprintf(
	 *     '<div class="trasee-harta-toate" data-trasee="%1$s" data-cabane="%2$s" style="height:%3$dpx"></div>',
	 *     esc_attr( wp_json_encode( $date ) ),
	 *     esc_url( TRASEE_CORE_URL . 'data/cabane.geojson' ),
	 *     absint( $atts['inaltime'] )
	 * );
	 */
	return trasee_in_lucru( 'harta_toate', 'P3' );
}
add_shortcode( 'harta_toate', 'trasee_sc_harta_toate' );
