<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function trasee_sc_descarcare_gpx() {
	$ghid = home_url( '/harti-offline-gpx/' );

	ob_start();
	echo '<section id="navigare-offline" class="trasee-descarcare-gpx has-accent-5-background-color has-background" style="margin:2rem 0;padding:1.25rem;border-radius:8px">';
	echo '<h2 class="wp-block-heading" style="margin-top:0">' . esc_html__( 'Navigare offline', 'trasee-core' ) . '</h2>';

	if ( trasee_are_abonament() ) {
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

