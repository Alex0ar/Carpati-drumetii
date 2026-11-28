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

	/*
	 * TODO P3: înlocuiește return-ul de jos cu implementarea. Un punct de plecare:
	 *
	 * $gpx = trasee_url_fisier( 'gpx_public' );
	 * if ( ! $gpx ) {
	 *     return '';
	 * }
	 * trasee_core_incarca_harta();
	 * return sprintf(
	 *     '<div class="trasee-harta" data-gpx="%1$s" style="height:%2$dpx"></div>',
	 *     esc_url( $gpx ),
	 *     absint( $atts['inaltime'] )
	 * );
	 */
	return trasee_in_lucru( 'harta_traseu', 'P3' );
}
add_shortcode( 'harta_traseu', 'trasee_sc_harta_traseu' );
