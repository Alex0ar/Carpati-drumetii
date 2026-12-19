<?php
/**
 * Permite urcarea fișierelor .gpx în Media.
 * Implicit, WordPress le refuză („tip de fișier nepermis”).
 *
 * Responsabil: P1.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Adaugă .gpx în lista tipurilor permise, pentru cine are voie să urce fișiere.
 *
 * @param array $mimes Tipurile permise.
 * @return array
 */
function trasee_core_permite_gpx( $mimes ) {
	if ( current_user_can( 'upload_files' ) ) {
		$mimes['gpx'] = 'application/gpx+xml';
	}
	return $mimes;
}
add_filter( 'upload_mimes', 'trasee_core_permite_gpx' );

/**
 * WordPress verifică și conținutul fișierului: un GPX e recunoscut ca XML.
 * Îl acceptăm ca GPX doar dacă extensia e .gpx și conținutul e XML sau text.
 *
 * @param array       $date      Rezultatul verificării WordPress.
 * @param string      $fisier    Calea fișierului temporar.
 * @param string      $nume      Numele fișierului.
 * @param array|null  $mimes     Tipurile permise.
 * @param string|bool $mime_real Tipul detectat din conținut.
 * @return array
 */
function trasee_core_verifica_gpx( $date, $fisier, $nume, $mimes, $mime_real = false ) {
	if ( ! empty( $date['ext'] ) && ! empty( $date['type'] ) ) {
		return $date;
	}

	$extensie = strtolower( pathinfo( $nume, PATHINFO_EXTENSION ) );
	$acceptat = array( 'text/xml', 'application/xml', 'text/plain', 'application/gpx+xml' );

	if ( 'gpx' === $extensie && current_user_can( 'upload_files' ) && in_array( $mime_real, $acceptat, true ) ) {
		$date['ext']  = 'gpx';
		$date['type'] = 'application/gpx+xml';
	}
	return $date;
}
add_filter( 'wp_check_filetype_and_ext', 'trasee_core_verifica_gpx', 10, 5 );

