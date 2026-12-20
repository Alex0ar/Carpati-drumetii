<?php
/**
 * Plugin Name: Trasee Core
 * Description: Funcțiile site-ului de trasee (proiect TIOV): hărți, catalog, fișa traseului, descărcarea GPX pentru abonați și planificatorul de tură.
 * Version: 0.1.0
 * Requires at least: 6.7
 * Requires PHP: 7.4
 * Author: Echipa TIOV
 * Text Domain: trasee-core
 *
 * Responsabil fișier: P1. Fiecare shortcode are fișierul lui în includes/, cu responsabilul trecut sus.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'TRASEE_CORE_VERSION', '0.1.0' );
define( 'TRASEE_CORE_DIR', plugin_dir_path( __FILE__ ) );
define( 'TRASEE_CORE_URL', plugin_dir_url( __FILE__ ) );

// Comune (P1).
require_once TRASEE_CORE_DIR . 'includes/helpers.php';
require_once TRASEE_CORE_DIR . 'includes/trasee-date.php';                   // P1: datele traseelor (doar gpx_public).
require_once TRASEE_CORE_DIR . 'includes/assets.php';
require_once TRASEE_CORE_DIR . 'includes/gpx-upload.php';
require_once TRASEE_CORE_DIR . 'includes/traduceri-pmpro.php';
require_once TRASEE_CORE_DIR . 'includes/expirare-abonamente.php';

// Shortcode-uri, câte unul pe fișier.
require_once TRASEE_CORE_DIR . 'includes/shortcode-harta-traseu.php';       // P3.
require_once TRASEE_CORE_DIR . 'includes/shortcode-harta-toate.php';        // P3.
require_once TRASEE_CORE_DIR . 'includes/shortcode-harta-3d.php';
require_once TRASEE_CORE_DIR . 'includes/shortcode-catalog-trasee.php';     // P4.
require_once TRASEE_CORE_DIR . 'includes/shortcode-fisa-traseu.php';        // P4.
require_once TRASEE_CORE_DIR . 'includes/shortcode-descarcare-gpx.php';     // P2.
require_once TRASEE_CORE_DIR . 'includes/shortcode-planificator-tura.php';  // P5.
require_once TRASEE_CORE_DIR . 'includes/shortcode-marcaje.php';            // P1: [marcaje_3d], [marcaje_test].
require_once TRASEE_CORE_DIR . 'includes/shortcode-echipament.php';         // P1: [rucsac_interactiv], [straturi].
require_once TRASEE_CORE_DIR . 'includes/shortcode-meteo-traseu.php';      // P1: [meteo_traseu].
if ( is_readable( TRASEE_CORE_DIR . 'includes/asezare-sectiuni.php' ) ) {
	require_once TRASEE_CORE_DIR . 'includes/asezare-sectiuni.php';
}
