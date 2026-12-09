<?php
/**
 * Expirarea abonamentelor PMPro fără cron.
 *
 * Responsabil: P2.
 *
 * PMPro închide abonamentele expirate (de ex. Pasul de weekend, 3 zile) dintr-o sarcină
 * programată. Pe InfinityFree, sarcinile programate (WP-Cron / Action Scheduler) nu rulează,
 * așa că un abonament cu dată de sfârșit rămânea activ pentru totdeauna.
 *
 * Aici facem același lucru „la cerere”:
 * - la fiecare încărcare de pagină, pentru utilizatorul autentificat;
 * - în panoul de administrare, pentru toți membrii (ca lista Members să fie corectă).
 * Un abonament e expirat dacă e „active” și data lui de sfârșit a trecut. Îl închidem cu
 * pmpro_cancelMembershipLevel( ..., 'expired' ), funcția pe care o folosește și PMPro.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Găsește abonamentele active a căror dată de sfârșit a trecut.
 *
 * @param int|null $user_id Doar pentru acest utilizator; null = toți.
 * @param int      $limita  Câte rânduri cel mult.
 * @return array<int, object{user_id:string, membership_id:string}>
 */
function trasee_abonamente_expirate( $user_id = null, $limita = 50 ) {
	global $wpdb;

	if ( empty( $wpdb->pmpro_memberships_users ) ) {
		return array();
	}

	// PMPro salvează enddate în ora locală a site-ului, la fel ca current_time( 'mysql' ).
	$acum = current_time( 'mysql' );
	$sql  = "SELECT user_id, membership_id FROM {$wpdb->pmpro_memberships_users}
		WHERE status = 'active'
		AND enddate IS NOT NULL
		AND enddate <> '0000-00-00 00:00:00'
		AND enddate <= %s";
	$args = array( $acum );

	if ( null !== $user_id ) {
		$sql   .= ' AND user_id = %d';
		$args[] = (int) $user_id;
	}

	$sql   .= ' LIMIT %d';
	$args[] = (int) $limita;

	return (array) $wpdb->get_results( $wpdb->prepare( $sql, $args ) );
}

/**
 * Închide abonamentele expirate găsite.
 *
 * @param int|null $user_id Doar pentru acest utilizator; null = toți.
 * @return int Câte abonamente au fost închise.
 */
function trasee_inchide_abonamente_expirate( $user_id = null ) {
	if ( ! function_exists( 'pmpro_cancelMembershipLevel' ) ) {
		return 0;
	}

	$inchise = 0;
	foreach ( trasee_abonamente_expirate( $user_id ) as $rand ) {
		if ( pmpro_cancelMembershipLevel( (int) $rand->membership_id, (int) $rand->user_id, 'expired' ) ) {
			// Același hook pe care îl declanșează cronul PMPro după expirare.
			do_action( 'pmpro_membership_post_membership_expiry', (int) $rand->user_id, (int) $rand->membership_id );
			$inchise++;
		}
	}
	return $inchise;
}

/**
 * Pe site: verifică doar utilizatorul curent (o singură interogare mică).
 */
function trasee_expira_utilizatorul_curent() {
	if ( is_user_logged_in() ) {
		trasee_inchide_abonamente_expirate( get_current_user_id() );
	}
}
add_action( 'init', 'trasee_expira_utilizatorul_curent', 20 );

/**
 * În panoul de administrare: verifică toți membrii.
 */
function trasee_expira_toti_membrii() {
	if ( current_user_can( 'manage_options' ) ) {
		trasee_inchide_abonamente_expirate();
	}
}
add_action( 'admin_init', 'trasee_expira_toti_membrii' );
