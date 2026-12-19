<?php
/**
 * [catalog_trasee]: lista tuturor traseelor, cu filtre, pe pagina Trasee.
 *
 * Responsabil: P4.
 *
 * Ce trebuie să facă:
 * 1. Afișează toate traseele publicate ca un card fiecare:
 *    - imaginea reprezentativă și titlul (link)
 *    - masivul și dificultatea (taxonomiile 'masiv' și 'dificultate')
 *    - durata_ore și distanta_km
 * 2. Fiecare card primește data-masiv, data-dificultate și data-durata, pentru filtrare.
 * 3. Deasupra, trei <select>-uri: masiv, dificultate și durată (sub 4 h, 4–7 h, peste 7 h).
 *    Filtrarea o face assets/js/catalog.js, fără reîncărcarea paginii.
 * 4. Fără JavaScript, toate cardurile rămân vizibile.
 * 5. Pe telefon: un card pe rând, filtrele unul sub altul. Pe desktop: grilă de 2–3 coloane.
 * 6. Opțional: [catalog_trasee limita="3"] pentru blocul „Trasee recomandate” de pe Acasă.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează catalogul de trasee.
 *
 * @param array|string $atts Atributele shortcode-ului.
 * @return string HTML.
 */
function trasee_sc_catalog_trasee( $atts ) {
	$atts = shortcode_atts(
		array(
			'limita' => -1,
			'filtre' => 'da',
		),
		$atts,
		'catalog_trasee'
	);

	// Preluarea traseelor publicate.
	$limita = (int) $atts['limita'];

	$trasee = get_posts(
		array(
			'post_type'   => 'traseu',
			'post_status' => 'publish',
			'numberposts' => $limita > 0 ? $limita : -1,
		)
	);

	if ( empty( $trasee ) ) {
		return '<p>Momentan nu există trasee disponibile.</p>';
	}

	// Preluarea termenilor pentru filtre.
	$masive = get_terms(
		array(
			'taxonomy'   => 'masiv',
			'hide_empty' => true,
		)
	);

	$dificultati = get_terms(
		array(
			'taxonomy'   => 'dificultate',
			'hide_empty' => true,
		)
	);

	if ( $atts['filtre'] === 'da' ) {
		wp_enqueue_script( 'trasee-catalog' );
	}

	ob_start();
	?>

	<div class="trasee-catalog">

		<?php if ( $atts['filtre'] === 'da' ) : ?>

			<div class="trasee-filtre">

				<label>
					Masiv
					<select class="trasee-filtru-masiv">
						<option value="">Toate masivele</option>

						<?php if ( ! is_wp_error( $masive ) ) : ?>
							<?php foreach ( $masive as $masiv ) : ?>
								<option value="<?php echo esc_attr( $masiv->slug ); ?>">
									<?php echo esc_html( $masiv->name ); ?>
								</option>
							<?php endforeach; ?>
						<?php endif; ?>
					</select>
				</label>

				<label>
					Dificultate
					<select class="trasee-filtru-dificultate">
						<option value="">Toate dificultățile</option>

						<?php if ( ! is_wp_error( $dificultati ) ) : ?>
							<?php foreach ( $dificultati as $dificultate ) : ?>
								<option value="<?php echo esc_attr( $dificultate->slug ); ?>">
									<?php echo esc_html( $dificultate->name ); ?>
								</option>
							<?php endforeach; ?>
						<?php endif; ?>
					</select>
				</label>

				<label>
					Durată
					<select class="trasee-filtru-durata">
						<option value="">Toate duratele</option>
						<option value="sub4">Sub 4 ore</option>
						<option value="4-7">4–7 ore</option>
						<option value="peste7">Peste 7 ore</option>
					</select>
				</label>

			</div>

			<p class="trasee-rezultate" aria-live="polite">
				Trasee afișate: <?php echo esc_html( count( $trasee ) ); ?>
			</p>

		<?php endif; ?>

		<div class="trasee-grila">

			<?php foreach ( $trasee as $traseu ) : ?>

				<?php
				$post_id = $traseu->ID;

				$masiv = wp_get_post_terms( $post_id, 'masiv' );
				$dificultate = wp_get_post_terms( $post_id, 'dificultate' );

				$masiv = is_wp_error( $masiv ) ? array() : $masiv;
				$dificultate = is_wp_error( $dificultate ) ? array() : $dificultate;

				$masiv_slug = implode( ' ', wp_list_pluck( $masiv, 'slug' ) );
				$masiv_nume = implode( ', ', wp_list_pluck( $masiv, 'name' ) );

				$dificultate_slug = implode( ' ', wp_list_pluck( $dificultate, 'slug' ) );
				$dificultate_nume = implode( ', ', wp_list_pluck( $dificultate, 'name' ) );

				$durata = trasee_camp( 'durata_ore', $post_id );
				$distanta = trasee_camp( 'distanta_km', $post_id );
				?>

				<article class="trasee-card"
					data-masiv="<?php echo esc_attr( $masiv_slug ); ?>"
					data-dificultate="<?php echo esc_attr( $dificultate_slug ); ?>"
					data-durata="<?php echo esc_attr( is_numeric( $durata ) ? $durata : '' ); ?>">

					<?php if ( has_post_thumbnail( $post_id ) ) : ?>
						<a class="trasee-card-imagine" href="<?php echo esc_url( get_permalink( $post_id ) ); ?>">
							<?php echo get_the_post_thumbnail( $post_id, 'medium_large' ); ?>
						</a>
					<?php endif; ?>

					<div class="trasee-card-continut">

						<?php // Masivul și dificultatea apar ca etichete deasupra titlului. ?>
						<p class="trasee-card-etichete">
							<?php if ( $masiv_nume !== '' ) : ?>
								<span class="trasee-card-masiv"><?php echo esc_html( $masiv_nume ); ?></span>
							<?php endif; ?>
							<?php if ( $dificultate_nume !== '' ) : ?>
								<span class="trasee-card-dificultate trasee-dificultate--<?php echo esc_attr( $dificultate_slug ); ?>"><?php echo esc_html( $dificultate_nume ); ?></span>
							<?php endif; ?>
						</p>

						<h3>
							<a href="<?php echo esc_url( get_permalink( $post_id ) ); ?>">
								<?php echo esc_html( get_the_title( $post_id ) ); ?>
							</a>
						</h3>

						<?php // Distanța și durata, una lângă alta. ?>
						<dl class="trasee-card-date">
							<?php if ( is_numeric( $distanta ) ) : ?>
								<div><dt>Distanță</dt><dd><?php echo esc_html( $distanta ); ?> km</dd></div>
							<?php endif; ?>
							<?php if ( is_numeric( $durata ) ) : ?>
								<div><dt>Durată</dt><dd><?php echo esc_html( $durata ); ?> ore</dd></div>
							<?php endif; ?>
						</dl>

						<a class="trasee-card-link" href="<?php echo esc_url( get_permalink( $post_id ) ); ?>">
							Vezi traseul <span aria-hidden="true">→</span>
						</a>

					</div>

				</article>

			<?php endforeach; ?>

		</div>

	</div>

	<?php
	return ob_get_clean();
}

add_shortcode( 'catalog_trasee', 'trasee_sc_catalog_trasee' );

