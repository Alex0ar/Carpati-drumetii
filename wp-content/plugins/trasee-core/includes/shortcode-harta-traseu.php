<?php
/**
 * [harta_traseu]: harta traseului curent, pe pagina de traseu.
 *
 * Responsabil: P3.
 *
 * Ce trebuie să facă (vezi și docs/GHID-GPX.md):
 * 1. Ia URL-ul GPX-ului public: trasee_url_fisier( 'gpx_public' ). Niciodată gpx_complet.
 * 2. Încarcă Leaflet doar pe pagina asta: trasee_core_incarca_harta().
 * 3. Întoarce un container cu URL-ul GPX în data-gpx. Harta o desenează assets/js/harta.js.
 * 4. Harta: bază OpenTopoMap (zoom maxim 17), stratul Waymarked Trails hiking,
 *    linia traseului și profilul altitudinal (@raruto/leaflet-elevation, versiune fixă).
 * 5. Atribuire vizibilă: © OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA) | © waymarkedtrails.org.
 * 6. Pe telefon, harta nu blochează scroll-ul paginii.
 *
 * Folosire: [harta_traseu] sau [harta_traseu inaltime="480"]
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează harta traseului.
 *
 * @param array|string $atts Atributele shortcode-ului.
 * @return string HTML.
 */
function trasee_sc_harta_traseu( $atts ) {
	$atts = shortcode_atts( array( 'inaltime' => 420 ), $atts, 'harta_traseu' );

	// Doar GPX-ul public. Cel complet e pentru abonați și nu ajunge niciodată aici.
	$gpx = trasee_url_fisier( 'gpx_public' );
	if ( ! $gpx ) {
		return trasee_in_lucru( 'harta_traseu: lipsește gpx_public', 'P3' );
	}

	trasee_core_incarca_harta();
	wp_enqueue_style( 'leaflet-elevation' );
	wp_enqueue_script( 'leaflet-elevation' );

	$id = wp_unique_id( 'trasee-profil-' );

	// Fără rânduri noi în HTML: blocul de shortcode din șablon trece prin wpautop.
	return sprintf(
		'<div class="trasee-harta-bloc"><div class="trasee-harta" data-gpx="%1$s" data-profil="%2$s" style="height:%3$dpx"></div><p class="trasee-harta-indiciu">Mută și mărește harta cu două degete.</p><div class="trasee-profil" id="%2$s"></div></div>',
		esc_url( set_url_scheme( $gpx ) ),
		esc_attr( $id ),
		max( 240, absint( $atts['inaltime'] ) )
	);
}
add_shortcode( 'harta_traseu', 'trasee_sc_harta_traseu' );

