<?php
/**
 * [meteo_traseu]: vremea de acum și prognoza pe 5 zile, la plecare și la punctul cel mai înalt.
 *
 * Responsabil: P1.
 *
 * - Datele vin de la Open-Meteo (gratuit pentru uz necomercial, licența CC BY 4.0).
 * - Cererea o face browserul vizitatorului; rezultatul se păstrează 30 de minute (assets/js/meteo.js).
 * - Coordonatele și altitudinile vin din fișa traseului și din gpx_public. gpx_complet nu se citește.
 * - Mesajul („Condiții bune”, „Atenție la vânt”, „Mai bine amâni”) e orientativ; regulile sunt în
 *   assets/js/meteo.js, în obiectul REGULI. Nu calculăm risc de avalanșă.
 *
 * Pus automat în templates/single-traseu.html (tema), deci apare pe toate traseele.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează widgetul meteo pentru traseul curent.
 *
 * @return string
 */
function trasee_sc_meteo_traseu() {
	$post_id = get_the_ID();
	if ( ! $post_id || 'traseu' !== get_post_type( $post_id ) || ! function_exists( 'trasee_date_traseu' ) ) {
		return '';
	}
	$t = trasee_date_traseu( $post_id );
	if ( ! $t['plecare']['lat'] || ! $t['plecare']['lon'] ) {
		return '';
	}

	wp_enqueue_script( 'trasee-meteo-traseu' );
	wp_enqueue_style( 'trasee-meteo' );

	$planificator = get_page_by_path( 'planificator' );
	$link_plan    = add_query_arg( 'tura', $t['slug'], $planificator ? get_permalink( $planificator ) : home_url( '/planificator/' ) );

	$date = array(
		'plecare' => $t['plecare'],
		'varf'    => $t['varf'],
	);

	ob_start();
	?>
	<section class="trasee-meteo alignwide" aria-labelledby="trasee-meteo-titlu" data-trasee-meteo="<?php echo esc_attr( wp_json_encode( $date ) ); ?>">
		<div class="trasee-meteo-cap">
			<div>
				<p class="trasee-meteo-eticheta">Vremea pe traseu</p>
				<h2 id="trasee-meteo-titlu">Acum și în următoarele 5 zile</h2>
			</div>
			<p class="trasee-meteo-verdict" data-trasee-verdict hidden></p>
		</div>

		<div class="trasee-meteo-continut" data-trasee-continut>
			<p class="trasee-meteo-asteapta">Se încarcă prognoza…</p>
		</div>

		<p class="trasee-meteo-nota">
			Orientativ: nu înlocuiește prognoza <a href="https://www.meteoromania.ro/">ANM</a>, buletinul nivometeorologic și sfaturile <a href="https://www.salvamontromania.ro/">Salvamont</a>.
			Date meteo: <a href="https://open-meteo.com/">Open-Meteo.com</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
			<a class="trasee-meteo-plan" href="<?php echo esc_url( $link_plan ); ?>">Planifică tura pentru o zi anume →</a>
		</p>
		<noscript><p>Prognoza are nevoie de JavaScript. O găsești și pe <a href="https://www.meteoromania.ro/">meteoromania.ro</a>.</p></noscript>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'meteo_traseu', 'trasee_sc_meteo_traseu' );
