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
	$post_id = get_the_ID();

	if ( ! $post_id || get_post_type( $post_id ) !== 'traseu' ) {
		return '';
	}

	// Preluarea masivului și a dificultății.
	$masive = wp_get_post_terms( $post_id, 'masiv', array( 'fields' => 'names' ) );
	$dificultati = wp_get_post_terms( $post_id, 'dificultate', array( 'fields' => 'names' ) );

	// Preluarea sezonului.
	$sezon = trasee_camp( 'sezon', $post_id );

	$sezoane = array(
		'primavara' => 'Primăvară',
		'vara'      => 'Vară',
		'toamna'    => 'Toamnă',
		'iarna'     => 'Iarnă',
	);

	if ( is_string( $sezon ) && isset( $sezoane[$sezon] ) ) {
		$sezon = $sezoane[$sezon];
	}

	// Câmpurile traseului.
	$randuri = array(
		'Masiv' => is_wp_error( $masive ) ? '' : implode( ', ', $masive ),
		'Dificultate' => is_wp_error( $dificultati ) ? '' : implode( ', ', $dificultati ),
		'Punct de plecare' => trasee_camp( 'punct_plecare', $post_id ),
		'Marcaj' => trasee_camp( 'marcaj', $post_id ),
		'Sezon' => $sezon,
	);

	// Câmpurile numerice și unitățile de măsură.
	$campuri = array(
		'Distanță' => array( 'distanta_km', 'km' ),
		'Durată' => array( 'durata_ore', 'ore' ),
		'Diferență de nivel' => array( 'diferenta_nivel_m', 'm' ),
		'Altitudine maximă' => array( 'altitudine_max_m', 'm' ),
	);

	foreach ( $campuri as $eticheta => $camp ) {
		$valoare = trasee_camp( $camp[0], $post_id );

		if ( is_numeric( $valoare ) ) {
			$randuri[$eticheta] = $valoare . ' ' . $camp[1];
		}
	}

	// Construirea listei cu informațiile traseului.
	$html = '';

	foreach ( $randuri as $eticheta => $valoare ) {
		if ( ! is_scalar( $valoare ) || trim( (string) $valoare ) === '' ) {
			continue;
		}

		$html .= '<div><dt>' . esc_html( $eticheta ) . '</dt>';
		$html .= '<dd>' . esc_html( $valoare ) . '</dd></div>';
	}

	if ( $html === '' ) {
		return '';
	}

	return '<dl class="trasee-fisa">' . $html . '</dl>';
}

add_shortcode( 'fisa_traseu', 'trasee_sc_fisa_traseu' );
