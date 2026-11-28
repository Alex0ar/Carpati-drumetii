<?php
/**
 * [descarcare_gpx]: blocul de descărcare GPX de pe pagina de traseu (paywall-ul).
 *
 * Responsabil: P2.
 *
 * Ce trebuie să facă:
 * 1. Dacă trasee_are_abonament() e true (Lunar, Anual sau Pas de weekend activ):
 *    - buton „Descarcă GPX pentru navigare offline”, spre trasee_url_fisier( 'gpx_complet' ), cu atributul download
 *    - link spre ghidul /harti-offline-gpx/
 * 2. Altfel:
 *    - un teaser: „Fișierul GPX e disponibil pentru abonați.”
 *    - buton „Vezi abonamentele” spre /abonament/
 *    - pentru vizitatorii delogați, și un link de autentificare (pagina Login din PMPro)
 * 3. URL-ul gpx_complet NU apare niciodată în HTML-ul văzut de cei fără abonament.
 * 4. Fără PMPro activ, se comportă ca pentru un utilizator fără abonament.
 *
 * ID-urile nivelurilor plătite se setează în trasee_niveluri_platite() (includes/helpers.php).
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează blocul de descărcare.
 *
 * @return string HTML.
 */
function trasee_sc_descarcare_gpx() {
	/*
	 * TODO P2: înlocuiește return-ul de jos cu implementarea. Un punct de plecare:
	 *
	 * if ( trasee_are_abonament() ) {
	 *     $gpx = trasee_url_fisier( 'gpx_complet' );
	 *     // buton de descărcare + link spre ghidul offline
	 * }
	 * // teaser + buton spre /abonament/
	 */
	return trasee_in_lucru( 'descarcare_gpx', 'P2' );
}
add_shortcode( 'descarcare_gpx', 'trasee_sc_descarcare_gpx' );
