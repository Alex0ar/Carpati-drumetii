<?php
/**
 * [planificator_tura]: calculatorul de timp și checklist-ul, pe pagina Planificator de tură.
 *
 * Responsabil: P5.
 *
 * Ce trebuie să facă:
 * 1. Un formular cu: distanța (km), urcarea totală (m), opțional coborârea (m).
 * 2. Calculul timpului, după regula lui Naismith: ore = km / 5 + urcare / 600.
 *    Rezultatul se afișează în ore și minute, plus o marjă recomandată pentru pauze.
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

	ob_start();
	?>
	<section class="trasee-planificator">
		<form data-trasee-calculator hidden>
			<h2>Estimează durata turei</h2>
			<p>Calculul folosește distanța și urcarea totală. Ia în calcul separat terenul, coborârea, vremea și ritmul grupului.</p>
			<p>
				<label for="<?php echo esc_attr( $id . '-km' ); ?>">Distanța (km)</label><br>
				<input id="<?php echo esc_attr( $id . '-km' ); ?>" name="distanta" type="number" min="0.1" step="any" required style="box-sizing:border-box;min-height:44px;max-width:100%;font-family:inherit">
			</p>
			<p>
				<label for="<?php echo esc_attr( $id . '-urcare' ); ?>">Urcarea totală (m)</label><br>
				<input id="<?php echo esc_attr( $id . '-urcare' ); ?>" name="urcare" type="number" min="0" step="any" required style="box-sizing:border-box;min-height:44px;max-width:100%;font-family:inherit">
			</p>
			<p>
				<label for="<?php echo esc_attr( $id . '-coborare' ); ?>">Coborârea totală (m, opțional)</label><br>
				<input id="<?php echo esc_attr( $id . '-coborare' ); ?>" name="coborare" type="number" min="0" step="any" style="box-sizing:border-box;min-height:44px;max-width:100%;font-family:inherit">
			</p>
			<button type="submit" class="wp-element-button" style="min-height:44px">Calculează durata</button>
			<p><output aria-live="polite"></output></p>
		</form>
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
	</section>
	<?php
	return ob_get_clean();
}
add_shortcode( 'planificator_tura', 'trasee_sc_planificator_tura' );

