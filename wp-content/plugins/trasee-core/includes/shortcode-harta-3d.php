<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function trasee_repere( $slug ) {
	static $toate = null;
	if ( null === $toate ) {
		$fisier = TRASEE_CORE_DIR . 'data/repere.json';
		$toate  = is_readable( $fisier ) ? json_decode( file_get_contents( $fisier ), true ) : array();
	}
	return isset( $toate[ $slug ] ) ? $toate[ $slug ] : array();
}

function trasee_sc_harta_3d( $atts = array() ) {
	$atts  = shortcode_atts( array( 'mod' => 'toate' ), $atts, 'harta_3d' );
	$unul  = 'traseu' === $atts['mod'];
	$criterii = array(
		'post_type'   => 'traseu',
		'post_status' => 'publish',
		'numberposts' => -1,
		'orderby'     => 'ID',
		'order'       => 'ASC',
	);

	if ( $unul ) {
		$curent = get_post();
		if ( ! $curent || 'traseu' !== $curent->post_type ) {
			return '';
		}
		$postari = array( $curent );
	} else {
		$postari = get_posts( $criterii );
	}

	$trasee = array();
	$lista  = '';

	foreach ( $postari as $postare ) {
		$gpx = trasee_url_fisier( 'gpx_public', $postare->ID );
		if ( ! $gpx ) {
			continue;
		}

		$titlu   = html_entity_decode( get_the_title( $postare ), ENT_QUOTES, 'UTF-8' );
		$repere  = array_map( 'trim', preg_split( '/\s+[–—-]\s+/u', $titlu ) );
		$start   = $repere[0];
		$sfarsit = $repere[ count( $repere ) - 1 ];
		$scurt   = count( $repere ) > 1 ? $start . ' – ' . $sfarsit : $titlu;

		$date = array(
			'slug'    => $postare->post_name,
			'url'     => get_permalink( $postare ),
			'gpx'     => set_url_scheme( $gpx ),
			'start'   => $start,
			'sfarsit' => count( $repere ) > 1 ? $sfarsit : '',
			'km'      => (float) trasee_camp( 'distanta_km', $postare->ID ),
			'urcare'  => (float) trasee_camp( 'diferenta_nivel_m', $postare->ID ),
			'ore'     => (float) trasee_camp( 'durata_ore', $postare->ID ),
		);

		if ( $unul ) {
			$date['url']    = '#navigare-offline';
			$date['repere'] = trasee_repere( $postare->post_name );
			foreach ( $date['repere'] as $reper ) {
				$lista .= '<li><button type="button">' . esc_html( $reper['nume'] ) . '</button></li>';
			}
			$trasee[] = $date;
			continue;
		}

		$trasee[] = $date;
		$lista   .= sprintf( '<li><a href="%1$s">%2$s</a></li>', esc_url( get_permalink( $postare ) ), esc_html( $scurt ) );
	}

	if ( ! $trasee ) {
		return '';
	}

	wp_enqueue_style( 'trasee-harta-3d' );
	wp_enqueue_script( 'trasee-harta-3d' );

	return sprintf(
		'<section class="trasee-3d alignfull%4$s" id="unde-urci" data-trasee="%1$s">'
		. '<div class="trasee-3d-harta"></div>'
		. '<div class="trasee-3d-alegere"><h2>%5$s</h2><ul>%2$s</ul></div>'
		. '<div class="trasee-3d-fisa" hidden>'
		. '<dl aria-live="polite"><div><dt>distanță</dt><dd data-rol="km"></dd></div><div><dt>urcare</dt><dd data-rol="urcare"></dd></div><div><dt>durată</dt><dd data-rol="ore"></dd></div></dl>'
		. '<div class="trasee-3d-profil"><svg aria-hidden="true"><path class="arie"/><path class="linie"/><path class="parcurs"/><circle r="7"/></svg><input type="range" min="0" max="90" step="0.1" value="90" aria-label="Plimbă-te pe traseu"></div>'
		. '<p class="trasee-3d-aici"></p>'
		. '<a class="wp-element-button" href="%3$s">%6$s</a>'
		. '</div></section>',
		esc_attr( wp_json_encode( $trasee ) ),
		$lista,
		esc_url( $trasee[0]['url'] ),
		$unul ? ' trasee-3d-unul' : '',
		$unul ? ( $lista ? 'Ce vezi pe drum' : 'Traseul în 3D' ) : 'Unde urci?',
		$unul ? 'Ia traseul cu tine' : 'Vezi traseul'
	);
}
add_shortcode( 'harta_3d', 'trasee_sc_harta_3d' );
