<?php
/**
 * Title: Hero
 * Slug: trasee-child/hero
 * Categories: trasee, banner
 * Description: Secțiune de început, pe toată lățimea, cu titlu, subtitlu și două butoane. Imaginea prelucrată se pune ca fundal din bara blocului Cover („Adaugă media”).
 *
 * @package trasee-child
 */

?>
<!-- wp:cover {"dimRatio":100,"overlayColor":"accent-3","isUserOverlayColor":true,"minHeight":72,"minHeightUnit":"vh","contentPosition":"bottom left","align":"full","className":"trasee-hero","style":{"spacing":{"padding":{"top":"var:preset|spacing|70","bottom":"var:preset|spacing|70"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-cover alignfull has-custom-content-position is-position-bottom-left trasee-hero" style="padding-top:var(--wp--preset--spacing--70);padding-bottom:var(--wp--preset--spacing--70);min-height:72vh"><span aria-hidden="true" class="wp-block-cover__background has-accent-3-background-color has-background-dim-100 has-background-dim"></span><div class="wp-block-cover__inner-container"><!-- wp:paragraph {"className":"trasee-eticheta","fontSize":"small"} -->
<p class="trasee-eticheta has-small-font-size">Ghid de drumeții în Carpați</p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":1,"fontSize":"xx-large"} -->
<h1 class="wp-block-heading has-xx-large-font-size">Trasee verificate pentru munții României</h1>
<!-- /wp:heading -->

<!-- wp:paragraph {"fontSize":"large"} -->
<p class="has-large-font-size">Hărți topografice, profil altitudinal și GPX pentru navigare offline. Alegi traseul, îl descarci și pleci.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/trasee/">Vezi toate traseele</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="/harta/">Deschide harta</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div></div>
<!-- /wp:cover -->

