<?php
/**
 * Datele unui traseu pentru planificator și meteo: distanța, urcarea, coborârea,
 * punctul de plecare și punctul cel mai înalt.
 *
 * Responsabil: P1.
 *
 * IMPORTANT: se citește DOAR gpx_public. gpx_complet e conținut plătit și nu se folosește aici.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Calea pe disc a GPX-ului public al unui traseu, sau șir gol.
 *
 * @param int $post_id ID-ul traseului.
 * @return string
 */
function trasee_gpx_public_cale( $post_id ) {
	// SCF salvează în meta ID-ul atașamentului; formatul întors de get_field poate fi array, ID sau URL.
	$valoare = get_post_meta( $post_id, 'gpx_public', true );
	if ( is_array( $valoare ) && ! empty( $valoare['ID'] ) ) {
		$valoare = $valoare['ID'];
	}
	if ( is_numeric( $valoare ) ) {
		$cale = get_attached_file( (int) $valoare );
		return ( $cale && is_readable( $cale ) ) ? $cale : '';
	}
	return '';
}

/**
 * Profilul din GPX-ul public: urcare, coborâre, primul punct și punctul cel mai înalt.
 * Rezultatul se păstrează o zi (transient), legat de data fișierului.
 *
 * @param int $post_id ID-ul traseului.
 * @return array|null
 */
function trasee_profil_gpx( $post_id ) {
	$cale = trasee_gpx_public_cale( $post_id );
	if ( '' === $cale ) {
		return null;
	}

	$cheie  = 'trasee_gpx_' . md5( $cale . '|' . filemtime( $cale ) );
	$salvat = get_transient( $cheie );
	if ( is_array( $salvat ) ) {
		return $salvat;
	}

	$vechi = libxml_use_internal_errors( true );
	$xml   = simplexml_load_file( $cale, 'SimpleXMLElement', LIBXML_NONET );
	libxml_use_internal_errors( $vechi );
	if ( ! $xml ) {
		return null;
	}

	// local-name(): merge cu GPX 1.0, 1.1 sau fără namespace.
	$puncte = $xml->xpath( '//*[local-name()="trkpt"]|//*[local-name()="rtept"]' );
	if ( ! $puncte ) {
		return null;
	}

	// Urcarea și coborârea se adună doar peste un prag de 3 m, ca zgomotul GPS să nu umfle totalul.
	$prag    = 3;
	$urcare  = 0.0;
	$coborare = 0.0;
	$ref     = null;
	$primul  = null;
	$maxim   = null;

	foreach ( $puncte as $p ) {
		$lat = (float) $p['lat'];
		$lon = (float) $p['lon'];
		$noduri_ele = $p->xpath( './*[local-name()="ele"]' );
		$ele        = ( $noduri_ele && '' !== trim( (string) $noduri_ele[0] ) ) ? (float) $noduri_ele[0] : null;
		if ( null === $primul ) {
			$primul = array( 'lat' => $lat, 'lon' => $lon, 'ele' => $ele );
		}
		if ( null === $ele ) {
			continue;
		}
		if ( null === $maxim || $ele > $maxim['ele'] ) {
			$maxim = array( 'lat' => $lat, 'lon' => $lon, 'ele' => $ele );
		}
		if ( null === $ref ) {
			$ref = $ele;
			continue;
		}
		$dif = $ele - $ref;
		if ( $dif >= $prag ) {
			$urcare += $dif;
			$ref     = $ele;
		} elseif ( $dif <= -$prag ) {
			$coborare += -$dif;
			$ref       = $ele;
		}
	}

	$profil = array(
		'urcare'   => (int) round( $urcare ),
		'coborare' => (int) round( $coborare ),
		'plecare'  => $primul,
		'varf'     => $maxim,
	);
	set_transient( $cheie, $profil, DAY_IN_SECONDS );
	return $profil;
}

/**
 * Datele unui traseu, gata de trimis în JavaScript.
 *
 * @param int $post_id ID-ul traseului.
 * @return array
 */
function trasee_date_traseu( $post_id ) {
	$profil   = trasee_profil_gpx( $post_id );
	$lat      = (float) trasee_camp( 'start_lat', $post_id );
	$lng      = (float) trasee_camp( 'start_lng', $post_id );
	$alt_max  = (float) trasee_camp( 'altitudine_max_m', $post_id );
	$urcare   = (float) trasee_camp( 'diferenta_nivel_m', $post_id );

	$plecare = array( 'lat' => $lat, 'lon' => $lng, 'ele' => null );
	if ( $profil && $profil['plecare'] ) {
		$plecare = $profil['plecare'];
	}

	// Punctul cel mai înalt: din GPX; altfel plecarea, cu altitudinea maximă din fișă
	// (Open-Meteo ajustează temperatura după altitudinea dată).
	$varf = array( 'lat' => $plecare['lat'], 'lon' => $plecare['lon'], 'ele' => $alt_max ? $alt_max : null );
	if ( $profil && $profil['varf'] ) {
		$varf = $profil['varf'];
	}

	return array(
		'id'       => (int) $post_id,
		'slug'     => get_post_field( 'post_name', $post_id ),
		'titlu'    => html_entity_decode( get_the_title( $post_id ), ENT_QUOTES, 'UTF-8' ),
		'url'      => get_permalink( $post_id ),
		'km'       => (float) trasee_camp( 'distanta_km', $post_id ),
		// Urcarea din fișă (verificată de echipă); coborârea din GPX, unde există.
		'urcare'   => $urcare ? $urcare : ( $profil ? $profil['urcare'] : 0 ),
		'coborare' => $profil ? $profil['coborare'] : null,
		'alt_max'  => $alt_max,
		'plecare'  => $plecare,
		'varf'     => $varf,
	);
}

/**
 * Toate traseele publicate, sortate după titlu.
 *
 * @return array
 */
function trasee_toate_datele() {
	if ( ! post_type_exists( 'traseu' ) ) {
		return array();
	}
	$id_uri = get_posts(
		array(
			'post_type'      => 'traseu',
			'post_status'    => 'publish',
			'posts_per_page' => 50,
			'orderby'        => 'title',
			'order'          => 'ASC',
			'fields'         => 'ids',
		)
	);
	return array_map( 'trasee_date_traseu', $id_uri );
}
