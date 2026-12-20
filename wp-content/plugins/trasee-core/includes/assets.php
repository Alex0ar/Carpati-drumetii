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

	// Profilul altitudinal (P3). Îl încarcă doar [harta_traseu].
	$profil = 'https://unpkg.com/@raruto/leaflet-elevation@3.0.2/dist/';
	wp_register_style( 'leaflet-elevation', $profil . 'leaflet-elevation.min.css', array( 'leaflet' ), null );
	wp_register_script( 'leaflet-elevation', $profil . 'leaflet-elevation.min.js', array( 'leaflet' ), null, true );

	wp_register_style( 'trasee-harta', TRASEE_CORE_URL . 'assets/css/harta.css', array( 'leaflet' ), (string) filemtime( TRASEE_CORE_DIR . 'assets/css/harta.css' ) );
	wp_register_script( 'trasee-harta', TRASEE_CORE_URL . 'assets/js/harta.js', array( 'leaflet' ), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/harta.js' ), true );
	wp_register_style( 'trasee-harta-3d', TRASEE_CORE_URL . 'assets/css/harta-3d.css', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/css/harta-3d.css' ) );
	wp_register_script( 'trasee-harta-3d', TRASEE_CORE_URL . 'assets/js/harta-3d.js', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/harta-3d.js' ), true );
	wp_register_script( 'trasee-catalog', TRASEE_CORE_URL . 'assets/js/catalog.js', array(), $v, true );
	// Prognoza Open-Meteo (P1): folosită de planificator și de [meteo_traseu].
	wp_register_script( 'trasee-meteo', TRASEE_CORE_URL . 'assets/js/meteo.js', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/meteo.js' ), true );
	wp_register_script( 'trasee-planificator', TRASEE_CORE_URL . 'assets/js/planificator.js', array( 'trasee-meteo' ), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/planificator.js' ), true );
	wp_register_script( 'trasee-meteo-traseu', TRASEE_CORE_URL . 'assets/js/meteo-traseu.js', array( 'trasee-meteo' ), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/meteo-traseu.js' ), true );
	wp_register_style( 'trasee-meteo', TRASEE_CORE_URL . 'assets/css/meteo.css', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/css/meteo.css' ) );
	wp_register_style( 'trasee-planificator', TRASEE_CORE_URL . 'assets/css/planificator.css', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/css/planificator.css' ) );

	// Marcaje (P1): scena 3D (Three.js se încarcă din script, doar când e nevoie) și mini-testul.
	wp_register_script( 'trasee-marcaje-3d', TRASEE_CORE_URL . 'assets/js/marcaje-3d.js', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/marcaje-3d.js' ), true );
	wp_register_script( 'trasee-marcaje-test', TRASEE_CORE_URL . 'assets/js/marcaje-test.js', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/marcaje-test.js' ), true );
	wp_register_style( 'trasee-marcaje', TRASEE_CORE_URL . 'assets/css/marcaje.css', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/css/marcaje.css' ) );

	// Echipament (P1): rucsacul interactiv și cele 3 straturi.
	wp_register_script( 'trasee-rucsac', TRASEE_CORE_URL . 'assets/js/rucsac.js', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/js/rucsac.js' ), true );
	wp_register_style( 'trasee-rucsac', TRASEE_CORE_URL . 'assets/css/rucsac.css', array(), (string) filemtime( TRASEE_CORE_DIR . 'assets/css/rucsac.css' ) );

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
	wp_enqueue_style( 'trasee-harta' );
	wp_enqueue_script( 'trasee-harta' );
}

