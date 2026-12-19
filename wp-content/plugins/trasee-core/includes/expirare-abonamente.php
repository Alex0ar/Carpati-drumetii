<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function trasee_abonamente_expirate( $user_id = null, $limita = 50 ) {
	global $wpdb;

	if ( empty( $wpdb->pmpro_memberships_users ) ) {
		return array();
	}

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

function trasee_inchide_abonamente_expirate( $user_id = null ) {
	if ( ! function_exists( 'pmpro_cancelMembershipLevel' ) ) {
		return 0;
	}

	$inchise = 0;
	foreach ( trasee_abonamente_expirate( $user_id ) as $rand ) {
		if ( pmpro_cancelMembershipLevel( (int) $rand->membership_id, (int) $rand->user_id, 'expired' ) ) {
			do_action( 'pmpro_membership_post_membership_expiry', (int) $rand->user_id, (int) $rand->membership_id );
			$inchise++;
		}
	}
	return $inchise;
}

function trasee_expira_utilizatorul_curent() {
	if ( is_user_logged_in() ) {
		trasee_inchide_abonamente_expirate( get_current_user_id() );
	}
}
add_action( 'init', 'trasee_expira_utilizatorul_curent', 20 );

function trasee_expira_toti_membrii() {
	if ( current_user_can( 'manage_options' ) ) {
		trasee_inchide_abonamente_expirate();
	}
}
add_action( 'admin_init', 'trasee_expira_toti_membrii' );

