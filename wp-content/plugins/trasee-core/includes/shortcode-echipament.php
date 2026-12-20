<?php
/**
 * [rucsac_interactiv]: alegi sezonul și durata turei și vezi ce pui în rucsac, pe zone.
 * [straturi]: regula celor 3 straturi, arătată strat cu strat.
 *
 * Responsabil: P1. Lista de obiecte include toate cele 23 de obiecte din lista de pe pagina
 * Echipament (P5), plus obiectele pentru ture cu nopți la cabană.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Obiectele: [ cheie, text, zonă, sezoane, durate ].
 * Sezoane: 'toate' sau listă (vara, primavara, toamna, iarna). Durate: 'zi', 'cabana', 'multe'.
 * Zonele: sus (capacul), spate (greu, lângă spate), mijloc, jos, exterior, pe-tine.
 *
 * @return array
 */
function trasee_rucsac_obiecte() {
	$toate = array( 'vara', 'primavara', 'toamna', 'iarna' );
	$o     = array(
		// Pentru orice tură (lista de pe pagină).
		array( 'apa', 'Apă: 1,5–2 litri', 'spate', $toate, 'zi' ),
		array( 'mancare', 'Mâncare și ceva dulce pentru energie', 'mijloc', $toate, 'zi' ),
		array( 'telefon', 'Telefon încărcat și baterie externă', 'exterior', $toate, 'zi' ),
		array( 'gpx', 'Traseul GPX descărcat, pentru offline', 'exterior', $toate, 'zi' ),
		array( 'frontala', 'Frontală', 'sus', $toate, 'zi' ),
		array( 'trusa', 'Trusă de prim ajutor', 'sus', $toate, 'zi' ),
		array( 'ploaie', 'Geacă de ploaie', 'sus', $toate, 'zi' ),
		// Vara.
		array( 'crema', 'Cremă de protecție solară', 'exterior', array( 'vara' ), 'zi' ),
		array( 'sapca', 'Șapcă sau pălărie', 'pe-tine', array( 'vara' ), 'zi' ),
		array( 'ochelari', 'Ochelari de soare', 'exterior', array( 'vara', 'iarna' ), 'zi' ),
		array( 'strat-subtire', 'Strat subțire de schimb', 'mijloc', array( 'vara' ), 'zi' ),
		array( 'insecte', 'Spray împotriva insectelor', 'exterior', array( 'vara' ), 'zi' ),
		// Primăvara și toamna.
		array( 'strat-cald', 'Strat călduros (polar sau puf)', 'mijloc', array( 'primavara', 'toamna' ), 'zi' ),
		array( 'caciula-subtire', 'Căciulă și mănuși subțiri', 'sus', array( 'primavara', 'toamna' ), 'zi' ),
		array( 'ghete', 'Ghete impermeabile', 'pe-tine', array( 'primavara', 'toamna', 'iarna' ), 'zi' ),
		array( 'bete', 'Bețe de trekking, pentru noroi', 'exterior', array( 'primavara', 'toamna' ), 'zi' ),
		array( 'apus', 'Verifică ora apusului', 'pe-tine', array( 'primavara', 'toamna', 'iarna' ), 'zi' ),
		// Iarna.
		array( 'manusi-rezerva', 'Mănuși de rezervă', 'sus', array( 'iarna' ), 'zi' ),
		array( 'cagula', 'Căciulă și cagulă', 'sus', array( 'iarna' ), 'zi' ),
		array( 'puf', 'Geacă de puf', 'mijloc', array( 'iarna' ), 'zi' ),
		array( 'coltari', 'Colțari sau grămpeie', 'exterior', array( 'iarna' ), 'zi' ),
		array( 'baterii', 'Baterii de rezervă pentru frontală', 'sus', array( 'iarna' ), 'zi' ),
		array( 'termos', 'Termos cu ceai cald', 'spate', array( 'iarna' ), 'zi' ),
		// O noapte sau mai multe la cabană.
		array( 'sac', 'Sac-cearșaf sau sac de dormit ușor', 'jos', $toate, 'cabana' ),
		array( 'schimb', 'Haine de schimb și șosete uscate', 'jos', $toate, 'cabana' ),
		array( 'igiena', 'Trusă mică de igienă și prosop', 'jos', $toate, 'cabana' ),
		array( 'cash', 'Bani cash pentru cabană', 'exterior', $toate, 'cabana' ),
		array( 'rezervare', 'Rezervarea la cabană, confirmată', 'pe-tine', $toate, 'cabana' ),
		// Mai multe zile.
		array( 'ratie', 'Mâncare pentru fiecare zi, plus o rație de rezervă', 'spate', $toate, 'multe' ),
		array( 'baterie2', 'A doua baterie externă', 'mijloc', $toate, 'multe' ),
		array( 'pastile', 'Pastile sau filtru pentru apă', 'sus', $toate, 'multe' ),
	);
	return array_map(
		function ( $r ) {
			return array( 'cheie' => $r[0], 'text' => $r[1], 'zona' => $r[2], 'sezoane' => $r[3], 'durata' => $r[4] );
		},
		$o
	);
}

/**
 * [rucsac_interactiv]
 *
 * @return string
 */
function trasee_sc_rucsac_interactiv() {
	wp_enqueue_script( 'trasee-rucsac' );
	wp_enqueue_style( 'trasee-rucsac' );

	$zone = array(
		'sus'      => array( 'Capacul, sus', 'Ce scoți des: geaca de ploaie, frontala, trusa.' ),
		'spate'    => array( 'Lângă spate', 'Greutatea: apa și mâncarea, aproape de coloană.' ),
		'mijloc'   => array( 'La mijloc', 'Straturile călduroase și mâncarea de peste zi.' ),
		'jos'      => array( 'Jos', 'Ce îți trebuie seara, la cabană.' ),
		'exterior' => array( 'Buzunare și exterior', 'Telefonul, crema, bețele, colțarii.' ),
		'pe-tine'  => array( 'Pe tine', 'Ce porți sau verifici înainte de plecare.' ),
	);
	$planificator = get_page_by_path( 'planificator' );
	$link_plan    = $planificator ? get_permalink( $planificator ) : home_url( '/planificator/' );

	ob_start();
	?>
	<section class="trasee-rucsac-x" aria-labelledby="trasee-rucsac-x-titlu">
		<script type="application/json" data-trasee-obiecte><?php echo wp_json_encode( trasee_rucsac_obiecte(), JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>
		<div class="trasee-rucsac-x-cap">
			<p class="trasee-rucsac-x-eticheta">Rucsacul tău</p>
			<h2 id="trasee-rucsac-x-titlu">Ce pui în rucsac</h2>
			<div class="trasee-rucsac-x-alegeri">
				<fieldset>
					<legend>Sezonul</legend>
					<?php foreach ( array( 'primavara' => 'Primăvara', 'vara' => 'Vara', 'toamna' => 'Toamna', 'iarna' => 'Iarna' ) as $v => $t ) : ?>
						<label><input type="radio" name="trasee-sezon" value="<?php echo esc_attr( $v ); ?>"<?php checked( 'vara', $v ); ?>><span><?php echo esc_html( $t ); ?></span></label>
					<?php endforeach; ?>
				</fieldset>
				<fieldset>
					<legend>Durata</legend>
					<?php foreach ( array( 'zi' => 'O zi', 'cabana' => 'Cu o noapte la cabană', 'multe' => 'Mai multe zile' ) as $v => $t ) : ?>
						<label><input type="radio" name="trasee-durata" value="<?php echo esc_attr( $v ); ?>"<?php checked( 'zi', $v ); ?>><span><?php echo esc_html( $t ); ?></span></label>
					<?php endforeach; ?>
				</fieldset>
			</div>
		</div>

		<div class="trasee-rucsac-x-corp">
			<figure class="trasee-rucsac-x-desen" aria-hidden="true">
				<svg viewBox="0 0 300 400">
					<defs>
						<linearGradient id="trasee-rucsac-stofa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#25343d"/><stop offset="1" stop-color="#0C151C"/></linearGradient>
					</defs>
					<!-- bretelele și mânerul -->
					<path d="M110 40 C110 12 190 12 190 40" fill="none" stroke="#3a4a54" stroke-width="10" stroke-linecap="round"/>
					<!-- corpul -->
					<rect x="58" y="44" width="184" height="318" rx="46" fill="url(#trasee-rucsac-stofa)"/>
					<!-- zonele -->
					<g class="z" data-zona="sus"><rect x="70" y="56" width="160" height="62" rx="30"/><text x="150" y="93">Sus</text></g>
					<g class="z" data-zona="spate"><rect x="70" y="128" width="70" height="152" rx="18"/><text x="105" y="210">Spate</text></g>
					<g class="z" data-zona="mijloc"><rect x="148" y="128" width="82" height="152" rx="18"/><text x="189" y="210">Mijloc</text></g>
					<g class="z" data-zona="jos"><rect x="70" y="290" width="160" height="60" rx="26"/><text x="150" y="326">Jos</text></g>
					<!-- buzunarele laterale -->
					<g class="z" data-zona="exterior"><rect x="24" y="200" width="30" height="120" rx="12"/><rect x="246" y="200" width="30" height="120" rx="12"/></g>
					<!-- bețele, prinse pe lateral -->
					<path d="M262 190 L270 380 M38 190 L30 380" stroke="#8a969d" stroke-width="3" stroke-linecap="round" opacity=".55"/>
				</svg>
				<figcaption>
					<strong data-trasee-progres>0 / 0</strong>
					<span>obiecte în rucsac</span>
				</figcaption>
			</figure>

			<div class="trasee-rucsac-x-zone">
				<?php foreach ( $zone as $cheie => $z ) : ?>
					<div class="trasee-rucsac-x-zona" data-zona="<?php echo esc_attr( $cheie ); ?>">
						<h3><?php echo esc_html( $z[0] ); ?> <span data-trasee-numar></span></h3>
						<p><?php echo esc_html( $z[1] ); ?></p>
						<ul></ul>
					</div>
				<?php endforeach; ?>
			</div>
		</div>

		<p class="trasee-rucsac-x-plan">Câtă apă și mâncare îți trebuie pentru traseul tău? <a href="<?php echo esc_url( $link_plan ); ?>">Calculează în planificatorul de tură</a>, cu prognoza pentru ziua aleasă.</p>
		<noscript><p>Lista completă e mai jos, pe sezoane.</p></noscript>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'rucsac_interactiv', 'trasee_sc_rucsac_interactiv' );

/**
 * [straturi]
 *
 * @return string
 */
function trasee_sc_straturi() {
	wp_enqueue_script( 'trasee-rucsac' );
	wp_enqueue_style( 'trasee-rucsac' );

	$straturi = array(
		array( 'Stratul de bază', 'Îndepărtează transpirația de pe piele.', 'Tricou și colanți din lână merinos sau material sintetic. Nu bumbac: ține umezeala și te răcește.' ),
		array( 'Stratul intermediar', 'Păstrează căldura.', 'Polar sau geacă subțire de puf. Îl dai jos la urcare și îl pui la loc când te oprești.' ),
		array( 'Stratul de protecție', 'Oprește vântul și ploaia.', 'Geacă impermeabilă care respiră, cu glugă. Pe creastă, vântul contează mai mult decât temperatura.' ),
	);

	ob_start();
	?>
	<section class="trasee-straturi" aria-labelledby="trasee-straturi-titlu" data-trasee-straturi>
		<h3 id="trasee-straturi-titlu" class="screen-reader-text">Regula de 3 straturi, pas cu pas</h3>
		<figure class="trasee-straturi-desen" aria-hidden="true">
			<svg viewBox="0 0 260 300">
				<!-- straturile, de la exterior spre interior: cel mare stă în spate -->
				<path class="s3" d="M60 98 Q130 74 200 98 L232 246 Q130 270 28 246 Z"/>
				<path class="s2" d="M72 104 Q130 86 188 104 L214 232 Q130 252 46 232 Z"/>
				<path class="s1" d="M84 110 Q130 96 176 110 L196 218 Q130 234 64 218 Z"/>
				<!-- capul -->
				<circle class="s0" cx="130" cy="58" r="30"/>
				<text class="e3" x="226" y="140">3</text>
				<text class="e2" x="203" y="160">2</text>
				<text class="e1" x="180" y="180">1</text>
			</svg>
		</figure>
		<ol class="trasee-straturi-pasi">
			<?php foreach ( $straturi as $i => $s ) : ?>
				<li data-strat="<?php echo esc_attr( $i + 1 ); ?>">
					<button type="button" aria-pressed="false">
						<span class="trasee-straturi-nr"><?php echo esc_html( $i + 1 ); ?></span>
						<span><strong><?php echo esc_html( $s[0] ); ?></strong><em><?php echo esc_html( $s[1] ); ?></em></span>
					</button>
					<p><?php echo esc_html( $s[2] ); ?></p>
				</li>
			<?php endforeach; ?>
		</ol>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'straturi', 'trasee_sc_straturi' );

// Reurcat: primul deploy l-a lăsat gol pe server (InfinityFree).
