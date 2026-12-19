<?php
/**
 * Funcții comune pentru toate shortcode-urile.
 *
 * Responsabil: P1. O schimbare aici afectează pe toată lumea, deci se anunță pe grup.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Valoarea unui câmp al traseului, din Secure Custom Fields.
 * Numele câmpurilor sunt în docs/CONVENTII.md.
 *
 * @param string   $nume    Numele câmpului, de ex. 'distanta_km'.
 * @param int|null $post_id ID-ul traseului. Implicit, traseul curent.
 * @return mixed Valoarea câmpului sau null.
 */
function trasee_camp( $nume, $post_id = null ) {
	$post_id = $post_id ? (int) $post_id : get_the_ID();
	if ( ! $post_id ) {
		return null;
	}
	if ( function_exists( 'get_field' ) ) {
		return get_field( $nume, $post_id );
	}
	return get_post_meta( $post_id, $nume, true );
}

/**
 * URL-ul unui câmp de tip fișier (de ex. un GPX), oricare ar fi formatul
 * întors de SCF: array, ID de atașament sau URL.
 *
 * @param string   $nume    Numele câmpului, de ex. 'gpx_public'.
 * @param int|null $post_id ID-ul traseului. Implicit, traseul curent.
 * @return string URL-ul fișierului sau șir gol.
 */
function trasee_url_fisier( $nume, $post_id = null ) {
	$valoare = trasee_camp( $nume, $post_id );

	if ( is_array( $valoare ) && ! empty( $valoare['url'] ) ) {
		return (string) $valoare['url'];
	}
	if ( is_numeric( $valoare ) ) {
		$url = wp_get_attachment_url( (int) $valoare );
		return $url ? $url : '';
	}
	if ( is_string( $valoare ) ) {
		return $valoare;
	}
	return '';
}

/**
 * ID-urile nivelurilor PMPro plătite: Lunar, Anual, Pas de weekend.
 * Verificați-le în Memberships → Settings → Levels. Dacă diferă, P2 le schimbă aici.
 *
 * @return int[]
 */
function trasee_niveluri_platite() {
	return apply_filters( 'trasee_niveluri_platite', array( 2, 3, 4 ) );
}

/**
 * Are utilizatorul curent un abonament plătit activ?
 *
 * @return bool
 */
function trasee_are_abonament() {
	if ( ! function_exists( 'pmpro_hasMembershipLevel' ) ) {
		return false;
	}
	return (bool) pmpro_hasMembershipLevel( trasee_niveluri_platite() );
}

/**
 * Locul unui shortcode încă neterminat.
 * Îl văd doar cei care pot edita conținut; vizitatorii nu văd nimic.
 *
 * @param string $shortcode   Numele shortcode-ului.
 * @param string $responsabil P1–P5.
 * @return string
 */
function trasee_in_lucru( $shortcode, $responsabil ) {
	if ( ! current_user_can( 'edit_posts' ) ) {
		return '';
	}
	return sprintf(
		'<div class="trasee-in-lucru">[%1$s] în lucru · %2$s</div>',
		esc_html( $shortcode ),
		esc_html( $responsabil )
	);
}

