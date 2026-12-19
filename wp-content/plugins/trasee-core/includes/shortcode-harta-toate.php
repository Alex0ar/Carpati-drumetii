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

	$trasee = array();
	$masive = array();

	$postari = get_posts(
		array(
			'post_type'   => 'traseu',
			'post_status' => 'publish',
			'numberposts' => -1,
			'orderby'     => 'title',
			'order'       => 'ASC',
		)
	);

	foreach ( $postari as $postare ) {
		$lat = trasee_camp( 'start_lat', $postare->ID );
		$lng = trasee_camp( 'start_lng', $postare->ID );

		// Fără coordonate nu avem unde pune markerul.
		if ( ! is_numeric( $lat ) || ! is_numeric( $lng ) ) {
			continue;
		}

		$termeni = get_the_terms( $postare->ID, 'masiv' );
		$masiv   = ( $termeni && ! is_wp_error( $termeni ) ) ? $termeni[0] : null;

		if ( $masiv ) {
			$masive[ $masiv->slug ] = html_entity_decode( $masiv->name, ENT_QUOTES, 'UTF-8' );
		}

		$trasee[] = array(
			'titlu'     => html_entity_decode( get_the_title( $postare ), ENT_QUOTES, 'UTF-8' ),
			'url'       => get_permalink( $postare ),
			'lat'       => (float) $lat,
			'lng'       => (float) $lng,
			'gpx'       => set_url_scheme( trasee_url_fisier( 'gpx_public', $postare->ID ) ),
			'masiv'     => $masiv ? $masiv->slug : '',
			'masivNume' => $masiv ? $masive[ $masiv->slug ] : '',
		);
	}

	asort( $masive );

	$optiuni = '<option value="">Toate masivele</option>';
	foreach ( $masive as $slug => $nume ) {
		$optiuni .= sprintf( '<option value="%1$s">%2$s</option>', esc_attr( $slug ), esc_html( $nume ) );
	}

	trasee_core_incarca_harta();

	$id = wp_unique_id( 'trasee-filtru-masiv-' );

	// Fără rânduri noi în HTML, ca wpautop să nu adauge paragrafe.
	return sprintf(
		'<div class="trasee-harta-bloc"><p class="trasee-harta-filtru"><label for="%1$s">Masiv</label> <select id="%1$s">%2$s</select> <span class="trasee-harta-numar" aria-live="polite"></span></p><div class="trasee-harta-toate" data-trasee="%3$s" data-cabane="%4$s" style="height:%5$dpx"></div><p class="trasee-harta-indiciu">Mută și mărește harta cu două degete.</p></div>',
		esc_attr( $id ),
		$optiuni,
		esc_attr( wp_json_encode( $trasee ) ),
		esc_url( add_query_arg( 'v', (string) filemtime( TRASEE_CORE_DIR . 'data/cabane.geojson' ), TRASEE_CORE_URL . 'data/cabane.geojson' ) ),
		max( 320, absint( $atts['inaltime'] ) )
	);
}
add_shortcode( 'harta_toate', 'trasee_sc_harta_toate' );

