<?php
/**
 * [marcaje_3d]: un stâlp indicator, o stâncă și un brad cu marcajul vopsit pe ele, în 3D.
 * [marcaje_test]: mini-testul „Ajungi la o intersecție, pe unde mergi?”.
 *
 * Responsabil: P1.
 *
 * Simbolurile sunt cele din HG nr. 77/2003, anexa nr. 3 (legată pe pagina Marcaje):
 * bandă, cruce, triunghi și punct, în roșu, albastru sau galben, pe fond alb.
 * Dacă 3D-ul nu pornește (fără WebGL, conexiune slabă), rămâne marcajul desenat plan.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Simbolurile, ca în cardurile de pe pagina Marcaje.
 *
 * @return array
 */
function trasee_marcaje_date() {
	return array(
		'forme'   => array(
			'banda'    => array(
				'nume' => 'Bandă',
				'svg'  => '<rect x="13" y="6" width="10" height="24"/>',
				'sens' => 'Traseu principal, adesea de creastă.',
			),
			'cruce'    => array(
				'nume' => 'Cruce',
				'svg'  => '<path d="M15 7h6v8h8v6h-8v8h-6v-8H7v-6h8z"/>',
				'sens' => 'Traseu de legătură între două trasee.',
			),
			'triunghi' => array(
				'nume' => 'Triunghi',
				'svg'  => '<path d="M18 7 30 28H6z"/>',
				'sens' => 'Traseu secundar.',
			),
			'punct'    => array(
				'nume' => 'Punct',
				'svg'  => '<circle cx="18" cy="18" r="10"/>',
				'sens' => 'Traseu secundar. Simbolul cu cercuri concentrice alb-roșu marchează trasee dus-întors.',
			),
		),
		'culori'  => array(
			'rosu'     => array( 'nume' => 'roșu', 'hex' => '#bb212b' ),
			'albastru' => array( 'nume' => 'albastru', 'hex' => '#1855a0' ),
			'galben'   => array( 'nume' => 'galben', 'hex' => '#e5ae00' ),
		),
		'culoare' => 'Culoarea deosebește traseele care pornesc din aceeași zonă. Nu arată dificultatea: verifică destinația de pe indicator.',
	);
}

/**
 * Un marcaj ca SVG (pătrat alb cu simbolul colorat).
 *
 * @param string $forma   Cheia formei.
 * @param string $culoare Cheia culorii.
 * @param int    $marime  Latura, în pixeli.
 * @return string
 */
function trasee_marcaj_svg( $forma, $culoare, $marime = 36 ) {
	$d = trasee_marcaje_date();
	if ( empty( $d['forme'][ $forma ] ) || empty( $d['culori'][ $culoare ] ) ) {
		return '';
	}
	return sprintf(
		'<svg xmlns="http://www.w3.org/2000/svg" width="%1$d" height="%1$d" viewBox="0 0 36 36" aria-hidden="true" focusable="false" fill="%2$s"><rect x=".5" y=".5" width="35" height="35" rx="3" fill="#fff" stroke="#777"/>%3$s</svg>',
		(int) $marime,
		esc_attr( $d['culori'][ $culoare ]['hex'] ),
		$d['forme'][ $forma ]['svg']
	);
}

/**
 * [marcaje_3d]
 *
 * @return string
 */
function trasee_sc_marcaje_3d() {
	wp_enqueue_script( 'trasee-marcaje-3d' );
	wp_enqueue_style( 'trasee-marcaje' );
	$d = trasee_marcaje_date();

	ob_start();
	?>
	<section class="trasee-marcaje-3d" aria-labelledby="trasee-marcaje-3d-titlu">
		<script type="application/json" data-trasee-marcaje><?php echo wp_json_encode( $d, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>
		<div class="trasee-marcaje-scena" data-trasee-scena>
			<div class="trasee-marcaje-plan" data-trasee-plan aria-hidden="true"><?php echo trasee_marcaj_svg( 'banda', 'rosu', 160 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<p class="trasee-marcaje-indiciu" data-trasee-indiciu hidden>Trage ca să rotești</p>
		</div>
		<div class="trasee-marcaje-panou">
			<p class="trasee-marcaje-eticheta">Încearcă pe teren</p>
			<h2 id="trasee-marcaje-3d-titlu">Cum arată marcajul pe munte</h2>
			<p>Marcajele se vopsesc pe stâlpi, pe stânci și pe copaci. Alege forma și culoarea și vezi-le în decor.</p>

			<fieldset class="trasee-marcaje-alegere">
				<legend>Forma</legend>
				<?php foreach ( $d['forme'] as $cheie => $f ) : ?>
					<label>
						<input type="radio" name="trasee-forma" value="<?php echo esc_attr( $cheie ); ?>"<?php checked( 'banda', $cheie ); ?>>
						<span><?php echo trasee_marcaj_svg( $cheie, 'rosu', 26 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( $f['nume'] ); ?></span>
					</label>
				<?php endforeach; ?>
			</fieldset>

			<fieldset class="trasee-marcaje-alegere trasee-marcaje-alegere--culori">
				<legend>Culoarea</legend>
				<?php foreach ( $d['culori'] as $cheie => $c ) : ?>
					<label>
						<input type="radio" name="trasee-culoare" value="<?php echo esc_attr( $cheie ); ?>"<?php checked( 'rosu', $cheie ); ?>>
						<span><i style="background:<?php echo esc_attr( $c['hex'] ); ?>"></i><?php echo esc_html( $c['nume'] ); ?></span>
					</label>
				<?php endforeach; ?>
			</fieldset>

			<div class="trasee-marcaje-sens" aria-live="polite">
				<h3 data-trasee-nume>Bandă roșie</h3>
				<p data-trasee-sens><?php echo esc_html( $d['forme']['banda']['sens'] ); ?></p>
				<p class="trasee-marcaje-mic"><?php echo esc_html( $d['culoare'] ); ?></p>
			</div>
		</div>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'marcaje_3d', 'trasee_sc_marcaje_3d' );

/**
 * Întrebările mini-testului. Fiecare are un indicator cu două săgeți.
 *
 * @return array
 */
function trasee_marcaje_intrebari() {
	return array(
		array(
			'situatie'  => 'Urci spre Vârful Omu pe bandă galbenă. Ajungi la un stâlp cu două săgeți.',
			'sageti'    => array(
				array( 'Caraiman', 'cruce', 'rosu', 'stanga' ),
				array( 'Vârful Omu', 'banda', 'galben', 'dreapta' ),
			),
			'variante'  => array( 'La stânga', 'La dreapta', 'Înainte, pe poteca cea mai largă' ),
			'corect'    => 1,
			'explicatie' => 'Urmezi destinația și semnul tău: Vârful Omu, cu bandă galbenă. Poteca cea mai largă nu e neapărat cea bună.',
		),
		array(
			'situatie'  => 'Pe același traseu vezi două semne roșii: o bandă și un punct. Vrei să rămâi pe creasta principală.',
			'sageti'    => array(
				array( 'Creasta', 'banda', 'rosu', 'stanga' ),
				array( 'Izvor', 'punct', 'rosu', 'dreapta' ),
			),
			'variante'  => array( 'Urmez punctul roșu', 'Urmez banda roșie', 'Oricare, au aceeași culoare' ),
			'corect'    => 1,
			'explicatie' => 'Banda marchează traseul principal. Aceeași culoare nu înseamnă același traseu: forma contează.',
		),
		array(
			'situatie'  => 'Mergi de 10 minute și nu ai mai văzut niciun marcaj. Ceața se îndesește.',
			'sageti'    => array(),
			'variante'  => array( 'Continui, sigur apare unul', 'Te întorci la ultimul marcaj văzut', 'Tai drumul direct spre vale' ),
			'corect'    => 1,
			'explicatie' => 'Te întorci la ultimul semn sigur și verifici poziția pe hartă. Scurtăturile în ceață sunt cea mai des întâlnită greșeală.',
		),
	);
}

/**
 * Indicatorul (stâlp cu săgeți) dintr-o întrebare, ca SVG.
 *
 * @param array $sageti Săgețile: [ destinație, formă, culoare, direcție ].
 * @return string
 */
function trasee_indicator_svg( $sageti ) {
	if ( ! $sageti ) {
		// Ceața: un decor fără semne.
		return '<svg viewBox="0 0 360 180" role="img" aria-label="Potecă în ceață, fără marcaje"><defs><linearGradient id="trasee-ceata" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd6db"/><stop offset="1" stop-color="#eef1f3"/></linearGradient></defs><rect width="360" height="180" fill="url(#trasee-ceata)"/><path d="M0 150 C80 120 170 160 360 128 V180 H0z" fill="#b9c2c8"/><path d="M150 180 C160 150 170 130 190 110" stroke="#8b949a" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/><g fill="#fff" opacity=".75"><ellipse cx="80" cy="90" rx="90" ry="22"/><ellipse cx="250" cy="70" rx="110" ry="26"/></g></svg>';
	}
	// Stâlpul e la x = 180; textul săgeții din stânga se aliniază la dreapta, ca să nu treacă peste stâlp.
	$svg  = '<svg viewBox="0 0 360 180" role="img" aria-label="Stâlp indicator cu două săgeți: ' . esc_attr( implode( ', ', wp_list_pluck( $sageti, 0 ) ) ) . '">';
	$svg .= '<rect width="360" height="180" rx="14" fill="#e9eef1"/><rect x="172" y="30" width="16" height="150" rx="3" fill="#7a5532"/>';
	foreach ( $sageti as $i => $s ) {
		list( $loc, $forma, $culoare, $dir ) = $s;
		$y = 40 + $i * 52;
		if ( 'stanga' === $dir ) {
			$svg .= sprintf( '<path d="M172 %1$d H40 L18 %2$d L40 %3$d H172z" fill="#f3ecd9" stroke="#0C151C" stroke-width="1.5"/>', $y, $y + 18, $y + 36 );
			$svg .= sprintf( '<text x="164" y="%d" text-anchor="end" font-size="14" font-weight="700" fill="#0C151C" font-family="inherit">%s</text>', $y + 23, esc_html( $loc ) );
			$svg .= sprintf( '<g transform="translate(42 %d) scale(.72)">%s</g>', $y + 5, trasee_marcaj_svg( $forma, $culoare ) );
		} else {
			$svg .= sprintf( '<path d="M188 %1$d H320 L342 %2$d L320 %3$d H188z" fill="#f3ecd9" stroke="#0C151C" stroke-width="1.5"/>', $y, $y + 18, $y + 36 );
			$svg .= sprintf( '<text x="196" y="%d" font-size="14" font-weight="700" fill="#0C151C" font-family="inherit">%s</text>', $y + 23, esc_html( $loc ) );
			$svg .= sprintf( '<g transform="translate(292 %d) scale(.72)">%s</g>', $y + 5, trasee_marcaj_svg( $forma, $culoare ) );
		}
	}
	return $svg . '</svg>';
}

/**
 * [marcaje_test]
 *
 * @return string
 */
function trasee_sc_marcaje_test() {
	wp_enqueue_script( 'trasee-marcaje-test' );
	wp_enqueue_style( 'trasee-marcaje' );
	$intrebari = trasee_marcaje_intrebari();

	ob_start();
	?>
	<section class="trasee-marcaje-test" aria-labelledby="trasee-marcaje-test-titlu">
		<p class="trasee-marcaje-eticheta">Mini-test</p>
		<h2 id="trasee-marcaje-test-titlu">Ajungi la o intersecție. Pe unde mergi?</h2>
		<ol class="trasee-marcaje-intrebari">
			<?php foreach ( $intrebari as $n => $q ) : ?>
				<li class="trasee-marcaje-intrebare" data-corect="<?php echo esc_attr( $q['corect'] ); ?>">
					<div class="trasee-marcaje-desen"><?php echo trasee_indicator_svg( $q['sageti'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
					<div class="trasee-marcaje-q">
						<p class="trasee-marcaje-situatie"><span><?php echo esc_html( ( $n + 1 ) . ' / ' . count( $intrebari ) ); ?></span><?php echo esc_html( $q['situatie'] ); ?></p>
						<div class="trasee-marcaje-variante" role="group" aria-label="Variante de răspuns">
							<?php foreach ( $q['variante'] as $i => $v ) : ?>
								<button type="button" data-varianta="<?php echo esc_attr( $i ); ?>"><?php echo esc_html( $v ); ?></button>
							<?php endforeach; ?>
						</div>
						<details class="trasee-marcaje-raspuns">
							<summary>Vezi răspunsul</summary>
							<p><strong><?php echo esc_html( $q['variante'][ $q['corect'] ] ); ?>.</strong> <?php echo esc_html( $q['explicatie'] ); ?></p>
						</details>
					</div>
				</li>
			<?php endforeach; ?>
		</ol>
		<p class="trasee-marcaje-scor" data-trasee-scor aria-live="polite"></p>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'marcaje_test', 'trasee_sc_marcaje_test' );
