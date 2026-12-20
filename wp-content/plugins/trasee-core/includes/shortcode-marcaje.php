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
			'variante'  => array( 'Urmez banda roșie', 'Urmez punctul roșu', 'Oricare, au aceeași culoare' ),
			'corect'    => 0,
			'explicatie' => 'Banda marchează traseul principal. Aceeași culoare nu înseamnă același traseu: forma contează.',
		),
		array(
			'situatie'  => 'Mergi de 10 minute și nu ai mai văzut niciun marcaj. Ceața se îndesește.',
			'sageti'    => array(),
			'variante'  => array( 'Continui, sigur apare unul', 'Tai drumul direct spre vale', 'Te întorci la ultimul marcaj văzut' ),
			'corect'    => 2,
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
		// Ceața: o potecă printre brazi, fără semne.
		return '<svg viewBox="0 0 360 180" role="img" aria-label="Potecă printre brazi care se pierde în ceață, fără niciun marcaj"><defs><linearGradient id="trasee-ceata-cer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3ced5"/><stop offset="1" stop-color="#eef2f4"/></linearGradient><linearGradient id="trasee-ceata-strat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7f8" stop-opacity="0"/><stop offset=".5" stop-color="#f4f7f8" stop-opacity=".92"/><stop offset="1" stop-color="#f4f7f8" stop-opacity="0"/></linearGradient></defs><rect width="360" height="180" rx="14" fill="url(#trasee-ceata-cer)"/><path d="M0 92 L58 50 L96 74 L150 30 L206 76 L252 52 L310 84 L360 62 V130 H0z" fill="#b3c0c8"/><path d="M18.9 107 h2.1 V112 h-2.1z M20 64 L26 86 H14z M20 76 L28 99 H12z M20 87 L30 109 H10z" fill="#93a5a8"/><path d="M47.1 108 h1.8 V112 h-1.8z M48 72 L53 90 H43z M48 82 L55 101 H41z M48 91 L56 109 H40z" fill="#93a5a8"/><path d="M74.9 107 h2.3 V112 h-2.3z M76 60 L82 84 H70z M76 72 L85 97 H67z M76 85 L86 108 H66z" fill="#93a5a8"/><path d="M111.2 108 h1.7 V112 h-1.7z M112 74 L117 91 H107z M112 83 L118 101 H106z M112 92 L120 109 H104z" fill="#93a5a8"/><path d="M139.0 108 h1.9 V112 h-1.9z M140 68 L145 88 H135z M140 79 L147 100 H133z M140 89 L149 109 H131z" fill="#93a5a8"/><path d="M221.1 108 h1.8 V112 h-1.8z M222 70 L227 89 H217z M222 80 L229 100 H215z M222 90 L230 109 H214z" fill="#93a5a8"/><path d="M248.9 107 h2.2 V112 h-2.2z M250 62 L256 85 H244z M250 74 L258 98 H242z M250 86 L260 108 H240z" fill="#93a5a8"/><path d="M283.1 108 h1.8 V112 h-1.8z M284 72 L289 90 H279z M284 82 L291 101 H277z M284 91 L292 109 H276z" fill="#93a5a8"/><path d="M310.8 107 h2.4 V112 h-2.4z M312 58 L319 83 H305z M312 71 L321 97 H303z M312 84 L323 108 H301z" fill="#93a5a8"/><path d="M341.0 108 h1.9 V112 h-1.9z M342 68 L347 88 H337z M342 79 L349 100 H335z M342 89 L351 109 H333z" fill="#93a5a8"/><rect y="66" width="360" height="62" fill="url(#trasee-ceata-strat)"/><path d="M0 124 C70 108 130 112 182 110 C240 108 300 112 360 122 V180 H0z" fill="#8fa08d"/><path d="M112 180 C140 158 206 152 202 136 C199 124 172 124 178 110 L185 110 C184 121 222 122 226 136 C231 154 196 160 190 180z" fill="#d9c7a2"/><path d="M90.5 131 h2.9 V138 h-2.9z M92 72 L100 102 H84z M92 88 L103 120 H81z M92 104 L105 133 H79z" fill="#55706a"/><path d="M266.4 133 h3.2 V140 h-3.2z M268 68 L277 101 H259z M268 85 L280 120 H256z M268 103 L282 135 H254z" fill="#55706a"/><path d="M123.0 125 h2.0 V130 h-2.0z M124 84 L130 105 H118z M124 95 L132 117 H116z M124 106 L133 127 H115z" fill="#55706a"/><rect y="92" width="360" height="52" fill="url(#trasee-ceata-strat)"/><path d="M31.4 164 h5.2 V176 h-5.2z M34 58 L49 112 H19z M34 86 L53 143 H15z M34 115 L58 168 H10z" fill="#213f3a"/><path d="M319.2 165 h5.6 V178 h-5.6z M322 50 L338 109 H306z M322 81 L343 142 H301z M322 111 L348 169 H296z" fill="#213f3a"/><path d="M72.4 171 h3.3 V178 h-3.3z M74 104 L83 138 H65z M74 122 L86 157 H62z M74 140 L89 173 H59z" fill="#213f3a"/></svg>';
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
