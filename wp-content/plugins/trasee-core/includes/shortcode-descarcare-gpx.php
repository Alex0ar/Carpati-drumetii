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
 * Notă: fișierul din uploads rămâne accesibil cui îi știe adresa. De aceea GPX-ul complet
 * are în nume un sufix aleator (docs/CONVENTII.md), ca adresa să nu poată fi ghicită.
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
	$ghid = home_url( '/harti-offline-gpx/' );

	ob_start();
	echo '<section class="trasee-descarcare-gpx has-accent-5-background-color has-background" style="margin:2rem 0;padding:1.25rem;border-radius:8px">';
	echo '<h2 class="wp-block-heading" style="margin-top:0">' . esc_html__( 'Navigare offline', 'trasee-core' ) . '</h2>';

	if ( trasee_are_abonament() ) {
		// Doar aici, pentru abonați, URL-ul GPX-ului complet ajunge în HTML.
		$gpx = trasee_url_fisier( 'gpx_complet' );

		if ( $gpx ) {
			echo '<p>' . esc_html__( 'Descarcă traseul complet și deschide-l în Organic Maps sau OsmAnd, fără semnal.', 'trasee-core' ) . '</p>';
			echo '<div class="wp-block-buttons"><div class="wp-block-button">';
			printf(
				'<a class="wp-block-button__link wp-element-button" href="%1$s" download="%2$s">%3$s</a>',
				esc_url( $gpx ),
				esc_attr( wp_basename( wp_parse_url( $gpx, PHP_URL_PATH ) ) ),
				esc_html__( 'Descarcă GPX pentru navigare offline', 'trasee-core' )
			);
			echo '</div></div>';
		} else {
			echo '<p>' . esc_html__( 'Fișierul GPX pentru acest traseu va fi adăugat în curând.', 'trasee-core' ) . '</p>';
		}

		printf(
			'<p><a href="%1$s">%2$s</a></p>',
			esc_url( $ghid ),
			esc_html__( 'Cum îl imporți în aplicație: ghidul Hărți offline & GPX', 'trasee-core' )
		);
	} else {
		echo '<p>' . esc_html__( 'Fișierul GPX e disponibil pentru abonați. Cu el ai traseul în telefon și când nu ai semnal.', 'trasee-core' ) . '</p>';
		echo '<div class="wp-block-buttons"><div class="wp-block-button">';
		printf(
			'<a class="wp-block-button__link wp-element-button" href="%1$s">%2$s</a>',
			esc_url( home_url( '/abonament/' ) ),
			esc_html__( 'Vezi abonamentele', 'trasee-core' )
		);
		echo '</div></div>';

		if ( ! is_user_logged_in() ) {
			$intoarcere = get_permalink();
			// PMPro 3.x are pagina lui de login; altfel, login-ul WordPress.
			$login = function_exists( 'pmpro_login_url' ) ? pmpro_login_url( $intoarcere ) : wp_login_url( $intoarcere );
			printf(
				'<p>%1$s <a href="%2$s">%3$s</a></p>',
				esc_html__( 'Ai deja abonament?', 'trasee-core' ),
				esc_url( $login ),
				esc_html__( 'Autentifică-te', 'trasee-core' )
			);
		}
	}

	echo '</section>';
	return ob_get_clean();
}
add_shortcode( 'descarcare_gpx', 'trasee_sc_descarcare_gpx' );
