<?php
/**
 * Tema copil Trasee Child.
 *
 * Responsabil: P1.
 *
 * @package trasee-child
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Încarcă style.css al temei copil pe site.
 * Temele bloc nu îl încarcă singure.
 */
function trasee_child_stiluri() {
	wp_enqueue_style(
		'trasee-child',
		get_stylesheet_uri(),
		array(),
		// Versiunea e data ultimei modificări: după fiecare deploy browserul ia fișierul nou.
		(string) filemtime( get_stylesheet_directory() . '/style.css' )
	);
}
add_action( 'wp_enqueue_scripts', 'trasee_child_stiluri' );

function trasee_child_erou() {
	if ( ! is_front_page() ) {
		return;
	}
	wp_enqueue_script(
		'trasee-erou',
		get_theme_file_uri( 'assets/js/erou.js' ),
		array(),
		(string) filemtime( get_stylesheet_directory() . '/assets/js/erou.js' ),
		true
	);
}
add_action( 'wp_enqueue_scripts', 'trasee_child_erou' );

/**
 * Imaginile din pagini primesc forme: arcadă, frunză, organică, ovală (assets/js/sectiuni.js).
 * Schimbă doar afișarea, nu și conținutul paginilor.
 */
function trasee_child_sectiuni() {
	if ( is_front_page() || ! is_singular() ) {
		return;
	}
	wp_enqueue_script(
		'trasee-sectiuni',
		get_theme_file_uri( 'assets/js/sectiuni.js' ),
		array(),
		(string) filemtime( get_stylesheet_directory() . '/assets/js/sectiuni.js' ),
		true
	);
}
add_action( 'wp_enqueue_scripts', 'trasee_child_sectiuni' );

function trasee_child_antet() {
	wp_enqueue_script(
		'trasee-antet',
		get_theme_file_uri( 'assets/js/antet.js' ),
		array(),
		(string) filemtime( get_stylesheet_directory() . '/assets/js/antet.js' ),
		true
	);
}
add_action( 'wp_enqueue_scripts', 'trasee_child_antet' );

function trasee_child_clase( $clase ) {
	if ( is_page() ) {
		$slug    = get_post_field( 'post_name', get_queried_object_id() );
		$clase[] = 'pagina-' . sanitize_html_class( $slug );
		if ( in_array( $slug, array( 'masive', 'echipament', 'siguranta', 'marcaje', 'harti-offline-gpx', 'termeni', 'confidentialitate' ), true ) ) {
			$clase[] = 'trasee-editorial';
		}
	} elseif ( is_singular( array( 'post', 'traseu' ) ) ) {
		$clase[] = 'trasee-editorial';
	}
	return $clase;
}
add_filter( 'body_class', 'trasee_child_clase' );

function trasee_child_preincarca_font() {
	// Ambele fișiere Mona Sans: al doilea are ă, ș, ț. Fără el, pe hostingul lent literele
	// românești apăreau o clipă cu fontul sistemului (Segoe UI pe Windows), în mijlocul cuvintelor.
	foreach ( array( 'mona-sans-latin-wght-normal.woff2', 'mona-sans-latin-ext-wght-normal.woff2' ) as $fisier ) {
		printf(
			'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
			esc_url( get_theme_file_uri( 'assets/fonts/' . $fisier ) )
		);
	}
}
add_action( 'wp_head', 'trasee_child_preincarca_font', 1 );

/**
 * Categoria „Trasee” pentru patterns-urile echipei.
 * Fișierele din patterns/ se înregistrează automat.
 */
function trasee_child_categorie_patterns() {
	register_block_pattern_category(
		'trasee',
		array( 'label' => __( 'Trasee', 'trasee-child' ) )
	);
}
add_action( 'init', 'trasee_child_categorie_patterns' );

