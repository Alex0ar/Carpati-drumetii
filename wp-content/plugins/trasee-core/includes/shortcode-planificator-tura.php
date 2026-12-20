<?php
/**
 * [planificator_tura]: calculatorul de timp și checklist-ul, pe pagina Planificator de tură.
 *
 * Responsabil: P5. Extins de P1 (decembrie 2026): alegerea traseului, data și ora, ritmul,
 * pauzele, ora de sosire față de apus, prognoza, apă și mâncare, echipament și rezumatul.
 *
 * Ce face:
 * 1. Un formular cu: distanța (km), urcarea totală (m), opțional coborârea (m).
 *    Alegerea unuia dintre trasee completează singură aceste câmpuri.
 * 2. Calculul timpului, după regula lui Naismith: ore = km / 5 + urcare / 600,
 *    plus 10 minute la fiecare 300 m de coborâre, apoi ajustat după ritmul grupului.
 *    Rezultatul se afișează în ore și minute, cu pauzele și ora de sosire.
 * 3. Un checklist bifabil, cu trei grupe: înainte de plecare, în rucsac, pe traseu.
 *    Bifele se salvează în browser (localStorage), ca să nu se piardă la reîncărcare.
 * 4. Calculul și bifele le face assets/js/planificator.js. Fără JavaScript, lista rămâne lizibilă.
 * 5. Etichete <label> pe toate câmpurile, butoane de cel puțin 44 px pe telefon.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Randează planificatorul.
 *
 * @return string HTML.
 */
function trasee_sc_planificator_tura() {
	wp_enqueue_script( 'trasee-planificator' );
	wp_enqueue_style( 'trasee-planificator' );
	$id = wp_unique_id( 'trasee-planificator-' );
	$grupe = array(
		'Înainte de plecare' => array(
			'vreme' => 'Verific prognoza și condițiile de pe traseu.',
			'ruta'  => 'Descarc harta offline și anunț pe cineva despre traseu și ora întoarcerii.',
		),
		'În rucsac' => array(
			'apa'     => 'Iau apă și mâncare pentru tură.',
			'haine'   => 'Pun haine de rezervă și protecție pentru ploaie.',
			'urgenta' => 'Iau frontală, trusă de prim ajutor și baterie externă.',
		),
		'Pe traseu' => array(
			'marcaj'     => 'Urmăresc marcajele și verific poziția la intersecții.',
			'intoarcere' => 'Respect ora de întoarcere stabilită.',
		),
	);

	// Traseele, cu distanța, urcarea, coborârea și punctele pentru meteo (doar din gpx_public).
	$trasee = function_exists( 'trasee_toate_datele' ) ? trasee_toate_datele() : array();

	// Un link de pe pagina traseului poate preselecta traseul: /planificator/?tura=slug
	// (nu ?traseu=: e parametrul WordPress al tipului Traseu și ar deschide pagina traseului).
	$ales = isset( $_GET['tura'] ) ? sanitize_title( wp_unslash( $_GET['tura'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended

	$camp = 'box-sizing:border-box;min-height:44px;max-width:100%;font-family:inherit';

	ob_start();
	?>
	<section class="trasee-planificator" data-trasee-ales="<?php echo esc_attr( $ales ); ?>">
		<script type="application/json" data-trasee-date><?php echo wp_json_encode( $trasee, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP ); ?></script>

		<div class="trasee-plan">
			<form data-trasee-calculator hidden class="trasee-plan-formular">
				<h2>Estimează durata turei</h2>
				<p>Calculul folosește distanța și urcarea totală. Ia în calcul separat terenul, coborârea, vremea și ritmul grupului.</p>

				<fieldset class="trasee-plan-grup">
					<legend><span>1</span> Traseul</legend>
					<p class="trasee-plan-camp trasee-plan-camp--lat">
						<label for="<?php echo esc_attr( $id . '-traseu' ); ?>">Alege un traseu</label>
						<select id="<?php echo esc_attr( $id . '-traseu' ); ?>" name="traseu" style="<?php echo esc_attr( $camp ); ?>">
							<option value="">Alt traseu: completez eu datele</option>
							<?php foreach ( $trasee as $t ) : ?>
								<option value="<?php echo esc_attr( $t['slug'] ); ?>"<?php selected( $ales, $t['slug'] ); ?>><?php echo esc_html( $t['titlu'] ); ?></option>
							<?php endforeach; ?>
						</select>
					</p>
					<div class="trasee-plan-segmente" role="radiogroup" aria-label="Sensul turei">
						<label><input type="radio" name="sens" value="dus" checked> <span>Doar dus</span></label>
						<label><input type="radio" name="sens" value="dus-intors"> <span>Dus-întors</span></label>
					</div>
					<p class="trasee-plan-link" data-trasee-link-traseu hidden></p>
				</fieldset>

				<fieldset class="trasee-plan-grup">
					<legend><span>2</span> Distanța și diferența de nivel</legend>
					<div class="trasee-plan-rand">
						<p class="trasee-plan-camp">
							<label for="<?php echo esc_attr( $id . '-km' ); ?>">Distanța (km)</label>
							<input id="<?php echo esc_attr( $id . '-km' ); ?>" name="distanta" type="number" min="0.1" step="any" required inputmode="decimal" style="<?php echo esc_attr( $camp ); ?>">
						</p>
						<p class="trasee-plan-camp">
							<label for="<?php echo esc_attr( $id . '-urcare' ); ?>">Urcarea totală (m)</label>
							<input id="<?php echo esc_attr( $id . '-urcare' ); ?>" name="urcare" type="number" min="0" step="any" required inputmode="numeric" style="<?php echo esc_attr( $camp ); ?>">
						</p>
						<p class="trasee-plan-camp">
							<label for="<?php echo esc_attr( $id . '-coborare' ); ?>">Coborârea totală (m, opțional)</label>
							<input id="<?php echo esc_attr( $id . '-coborare' ); ?>" name="coborare" type="number" min="0" step="any" inputmode="numeric" style="<?php echo esc_attr( $camp ); ?>">
						</p>
					</div>
				</fieldset>

				<fieldset class="trasee-plan-grup">
					<legend><span>3</span> Ziua și grupul</legend>
					<div class="trasee-plan-rand">
						<p class="trasee-plan-camp">
							<label for="<?php echo esc_attr( $id . '-data' ); ?>">Data turei</label>
							<input id="<?php echo esc_attr( $id . '-data' ); ?>" name="data" type="date" style="<?php echo esc_attr( $camp ); ?>">
						</p>
						<p class="trasee-plan-camp">
							<label for="<?php echo esc_attr( $id . '-ora' ); ?>">Ora de plecare</label>
							<input id="<?php echo esc_attr( $id . '-ora' ); ?>" name="ora" type="time" value="08:00" style="<?php echo esc_attr( $camp ); ?>">
						</p>
						<p class="trasee-plan-camp">
							<label for="<?php echo esc_attr( $id . '-pauze' ); ?>">Pauze</label>
							<select id="<?php echo esc_attr( $id . '-pauze' ); ?>" name="pauze" style="<?php echo esc_attr( $camp ); ?>">
								<option value="scurte">Scurte (10 min/oră)</option>
								<option value="masa">Cu masă (+30 min)</option>
								<option value="fara">Fără pauze</option>
							</select>
						</p>
					</div>
					<div class="trasee-plan-segmente" role="radiogroup" aria-label="Ritmul grupului">
						<label><input type="radio" name="ritm" value="lent"> <span>Lent</span></label>
						<label><input type="radio" name="ritm" value="normal" checked> <span>Normal</span></label>
						<label><input type="radio" name="ritm" value="rapid"> <span>Rapid</span></label>
					</div>
				</fieldset>

				<button type="submit" class="wp-element-button" style="min-height:44px">Calculează durata</button>
				<p><output aria-live="polite"></output></p>
			</form>

			<aside class="trasee-plan-rezultat" data-trasee-rezultat hidden aria-live="polite"></aside>
		</div>

		<noscript><p>Pentru o estimare manuală, împarte distanța în kilometri la 5, urcarea în metri la 600 și adună rezultatele în ore. Bifele rămân disponibile în această pagină.</p></noscript>

		<h2>Checklist pentru tură</h2>
		<?php foreach ( $grupe as $titlu => $elemente ) : ?>
			<fieldset>
				<legend><?php echo esc_html( $titlu ); ?></legend>
				<ul>
					<?php foreach ( $elemente as $cheie => $text ) : ?>
						<li>
							<label style="display:flex;align-items:center;gap:.5rem;min-height:44px">
								<input type="checkbox" data-trasee-bifa="<?php echo esc_attr( $cheie ); ?>">
								<span><?php echo esc_html( $text ); ?></span>
							</label>
						</li>
					<?php endforeach; ?>
				</ul>
			</fieldset>
		<?php endforeach; ?>
		<fieldset data-trasee-echipament hidden>
			<legend>Echipament pentru tura ta</legend>
			<ul></ul>
		</fieldset>
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'planificator_tura', 'trasee_sc_planificator_tura' );
