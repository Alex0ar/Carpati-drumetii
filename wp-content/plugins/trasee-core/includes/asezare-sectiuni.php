<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function trasee_aseaza_dupa( $continut, $tipar, $adaos ) {
	$rezultat = preg_replace_callback(
		$tipar,
		function ( $g ) use ( $adaos ) {
			return $g[0] . $adaos;
		},
		$continut,
		1,
		$gasite
	);
	return ( $gasite && null !== $rezultat ) ? $rezultat : $continut . $adaos;
}

function trasee_aseaza_sectiuni( $continut ) {
	if ( is_admin() || ! is_page( array( 'marcaje', 'echipament', 'confidentialitate' ) ) || get_the_ID() !== get_queried_object_id() ) {
		return $continut;
	}

	$pagina = get_post_field( 'post_name', get_the_ID() );
	$brut   = (string) get_post_field( 'post_content', get_the_ID() );

	if ( 'marcaje' === $pagina ) {
		if ( ! has_shortcode( $brut, 'marcaje_3d' ) ) {
			$continut = trasee_aseaza_dupa( $continut, '~<p\b.*?</p>~su', do_shortcode( '[marcaje_3d]' ) );
		}
		if ( ! has_shortcode( $brut, 'marcaje_test' ) ) {
			$continut .= do_shortcode( '[marcaje_test]' );
		}
	}

	if ( 'echipament' === $pagina ) {
		if ( ! has_shortcode( $brut, 'straturi' ) ) {
			$continut = trasee_aseaza_dupa( $continut, '~<h2[^>]*>\s*Regula de 3 straturi\s*</h2>\s*<p\b.*?</p>~su', do_shortcode( '[straturi]' ) );
		}
		if ( ! has_shortcode( $brut, 'rucsac_interactiv' ) ) {
			$rucsac = do_shortcode( '[rucsac_interactiv]' );
			$taiat  = preg_split( '~(?=<h2[^>]*>\s*Lista de rucsac, pe sezoane\s*</h2>)~u', $continut, 2 );
			if ( is_array( $taiat ) && 2 === count( $taiat ) ) {
				$continut = $taiat[0] . $rucsac . '<div class="trasee-lista-simpla">' . $taiat[1] . '</div>';
			} else {
				$continut .= $rucsac;
			}
		}
	}

	if ( 'confidentialitate' === $pagina && false === stripos( $brut, 'open-meteo' ) ) {
		$continut = trasee_aseaza_dupa(
			$continut,
			'~<li>\s*<strong>Serverele de hărți</strong>.*?</li>~su',
			'<li><strong>Open-Meteo</strong>, pentru prognoza de pe trasee și din planificator: primește adresa IP și coordonatele traseului, nu și locul în care te afli.</li>'
		);
	}

	return $continut;
}
add_filter( 'the_content', 'trasee_aseaza_sectiuni', 12 );

function trasee_leaga_cardurile( $continut ) {
	if ( is_admin() || ! is_front_page() || get_the_ID() !== get_queried_object_id() ) {
		return $continut;
	}

	$legaturi = array(
		'Hărți topografice' => '/harta/',
		'GPX pentru offline' => '/harti-offline-gpx/',
		'Trasee verificate' => '/trasee/',
	);

	foreach ( $legaturi as $titlu => $cale ) {
		$nou = preg_replace(
			'~(<h3[^>]*>)\s*' . preg_quote( $titlu, '~' ) . '\s*(</h3>)~u',
			'${1}<a href="' . esc_url( home_url( $cale ) ) . '">' . $titlu . '</a>${2}',
			$continut,
			1
		);
		$continut = null === $nou ? $continut : $nou;
	}

	return $continut;
}
add_filter( 'the_content', 'trasee_leaga_cardurile', 12 );
