<?php
/**
 * Title: Erou Carpați
 * Slug: trasee-child/erou-carpati
 * Categories: trasee
 * Description: Deschiderea primei pagini: cuvântul CARPAȚI care răsare din spatele crestei. Stă în șablonul front-page.
 * Inserter: no
 *
 * @package trasee-child
 */

$trasee_numar = post_type_exists( 'traseu' ) ? (int) wp_count_posts( 'traseu' )->publish : 0;
$trasee_text  = $trasee_numar > 1 ? $trasee_numar . ' trasee de munte, cu hartă, profil și GPX.' : 'Trasee de munte, cu hartă, profil și GPX.';
$trasee_poze  = get_theme_file_uri( 'assets/images/' );
?>
<!-- wp:html -->
<section class="trasee-erou alignfull" aria-label="Carpați">
	<img class="trasee-erou-strat" src="<?php echo esc_url( $trasee_poze . 'erou-cer.webp' ); ?>" width="1600" height="1200" alt="" loading="eager" decoding="async">
	<div class="trasee-erou-titlu" aria-hidden="true"><span>CARPAȚI</span></div>
	<img class="trasee-erou-strat" src="<?php echo esc_url( $trasee_poze . 'erou-creasta-2.webp' ); ?>" width="1920" height="1440" alt="Creasta de calcar a Pietrei Craiului, cu poteca prin iarba uscată" loading="eager" fetchpriority="high" decoding="async">
	<div class="trasee-erou-jos">
		<p><?php echo esc_html( $trasee_text ); ?></p>
		<a class="wp-element-button" href="#unde-urci">Alege un traseu</a>
	</div>
</section>
<!-- /wp:html -->

