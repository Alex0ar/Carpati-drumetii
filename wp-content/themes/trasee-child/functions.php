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
