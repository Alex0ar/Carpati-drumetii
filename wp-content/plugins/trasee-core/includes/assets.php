<?php
/**
 * Scripturi și stiluri.
 *
 * Leaflet și scripturile shortcode-urilor doar se înregistrează aici.
 * Fiecare shortcode le încarcă singur, deci ajung doar pe paginile care le folosesc.
 *
 * Responsabil: P1. P3 adaugă aici leaflet-elevation.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Înregistrează resursele. Rulează pe init, ca să fie gata și pentru temele bloc,
 * unde șablonul (și shortcode-urile din el) se randează înainte de wp_head.
 */
function trasee_core_inregistreaza_resurse() {
	$v = TRASEE_CORE_VERSION;

	wp_register_style( 'leaflet', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', array(), '1.9.4' );
	wp_register_script( 'leaflet', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', array(), '1.9.4', true );

	// TODO P3: înregistrează aici @raruto/leaflet-elevation (CSS + JS), cu versiunea exactă de pe npm,
	// și adaug-o ca dependență pentru 'trasee-harta'.

	wp_register_script( 'trasee-harta', TRASEE_CORE_URL . 'assets/js/harta.js', array( 'leaflet' ), $v, true );
	wp_register_script( 'trasee-catalog', TRASEE_CORE_URL . 'assets/js/catalog.js', array(), $v, true );
	wp_register_script( 'trasee-planificator', TRASEE_CORE_URL . 'assets/js/planificator.js', array(), $v, true );

	wp_register_style( 'trasee-core', TRASEE_CORE_URL . 'assets/css/trasee-core.css', array(), $v );
}
add_action( 'init', 'trasee_core_inregistreaza_resurse' );

/**
 * Stilurile comune, pe toate paginile (fișier mic).
 */
function trasee_core_stiluri_comune() {
	wp_enqueue_style( 'trasee-core' );
}
add_action( 'wp_enqueue_scripts', 'trasee_core_stiluri_comune' );

/**
 * Încarcă Leaflet și scriptul hărților. Se apelează din [harta_traseu] și [harta_toate].
 */
function trasee_core_incarca_harta() {
	wp_enqueue_style( 'leaflet' );
	wp_enqueue_script( 'trasee-harta' );
}
