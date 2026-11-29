<?php
/**
 * Traducerea în română a textelor Paid Memberships Pro care se văd pe site.
 *
 * Responsabil: P2.
 *
 * Traducerea oficială ro_RO a PMPro e incompletă: mesajul pentru conținutul premium,
 * pagina de plată și pagina de cont rămâneau în engleză. Aici traducem doar textele
 * de pe site (nu din panoul de administrare), cu formularea exactă din PMPro 3.9.3.
 *
 * Dacă după o actualizare PMPro un text reapare în engleză, înseamnă că s-a schimbat
 * formularea originală: o cauți în paid-memberships-pro.pot și o corectezi aici.
 *
 * @package trasee-core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Textele traduse: textul original din PMPro => traducerea.
 * Păstrează exact marcajele %s, %1$s, %d și HTML-ul din original.
 *
 * @return array<string, string>
 */
function trasee_traduceri_pmpro() {
	return array(
		// Conținut premium (paywall).
		'Membership Required'                                   => 'Conținut pentru abonați',
		' You must be a member to access this content.'         => ' Acest conținut e disponibil doar pentru abonații Drumeț.',
		'View Membership Levels'                                => 'Vezi abonamentele',

		// Pagina de plată (checkout).
		'Membership Checkout'                                   => 'Plată abonament',
		'Membership Information'                                => 'Abonamentul ales',
		'You have selected the %s membership level.'            => 'Ai ales abonamentul %s.',
		'The price for membership is <strong>%1$s per %2$s</strong>.' => 'Prețul abonamentului este <strong>%1$s pe %2$s</strong>.',
		'The price for membership is <strong>%1$s every %2$d %3$s</strong>.' => 'Prețul abonamentului este <strong>%1$s la fiecare %2$d %3$s</strong>.',
		'The price for membership is <strong>%s</strong> now'   => 'Prețul abonamentului este <strong>%s</strong> acum',
		'Membership expires after %1$d %2$s.'                   => 'Abonamentul expiră după %1$d %2$s.',
		'You are logged in as <strong>%s</strong>. If you would like to use a different account for this membership, <a href="%s">log out now</a>.' => 'Ești autentificat ca <strong>%s</strong>. Dacă vrei să folosești alt cont pentru acest abonament, <a href="%s">deconectează-te</a>.',
		'Account Information'                                   => 'Informații cont',
		'Already have an account?'                              => 'Ai deja cont?',
		'Log in here'                                           => 'Autentifică-te aici',
		'Username'                                              => 'Nume de utilizator',
		'Password'                                              => 'Parolă',
		'Confirm Password'                                      => 'Confirmă parola',
		'Email Address'                                         => 'Adresă de email',
		'Confirm Email Address'                                 => 'Confirmă adresa de email',
		'Payment Information'                                   => 'Date de plată',
		'Card Number'                                           => 'Numărul cardului',
		'I agree to the <a href="%1$s" target="_blank">%2$s</a>' => 'Sunt de acord cu <a href="%1$s" target="_blank">%2$s</a>',
		'Submit and Check Out'                                  => 'Plătește',
		'Submit and Confirm'                                    => 'Confirmă',
		'Apply discount code'                                   => 'Aplică codul de reducere',
		'Apply'                                                 => 'Aplică',

		// Confirmare.
		'Membership Confirmation'                               => 'Confirmare abonament',
		'Your current membership level of %s will be removed when you complete your purchase.' => 'Abonamentul tău actual, %s, va fi înlocuit după finalizarea plății.',
		'Below are details about your membership account and a receipt for your initial membership order. A welcome email with a copy of your initial membership order has been sent to %s.' => 'Mai jos găsești detaliile abonamentului și chitanța plății. Ți-am trimis și un email de bun venit, cu o copie a comenzii, la %s.',
		'Order #%s'                                             => 'Comanda #%s',
		'Order date'                                            => 'Data comenzii',
		'Pay to'                                                => 'Plătit către',
		'Bill to'                                               => 'Facturat către',
		'%1$s paid on %2$s'                                     => '%1$s plătit pe %2$s',
		'%1$s for order #%2$s'                                  => '%1$s, comanda #%2$s',
		'Print or Save as PDF'                                  => 'Tipărește sau salvează ca PDF',
		'&larr; View All Orders'                                => '&larr; Vezi toate plățile',
		'View All Orders &rarr;'                                => 'Vezi toate plățile &rarr;',
		'Total'                                                 => 'Total',
		'Thank you for becoming a member!'                      => 'Mulțumim că te-ai abonat!',
		'Thank you for your membership to %s. Your %s membership is now active.' => 'Mulțumim pentru abonamentul la %s. Abonamentul tău %s este acum activ.',
		'Thank you for your membership to %1$s. Your %2$s membership will be activated once the payment has been completed.' => 'Mulțumim pentru abonamentul la %1$s. Abonamentul tău %2$s se activează imediat ce plata e finalizată.',

		// Contul meu.
		'Membership Account'                                    => 'Contul meu',
		'Change Password'                                       => 'Schimbă parola',
		'Edit Profile'                                          => 'Editează profilul',
		'Log Out'                                               => 'Deconectare',
		'You do not have an active membership.'                 => 'Nu ai un abonament activ.',
		'Choose a membership level.'                            => 'Alege un abonament.',
		"You do not have an active membership. <a href='%s'>Choose a membership level.</a>" => "Nu ai un abonament activ. <a href='%s'>Alege un abonament.</a>",
		'Choose a level'                                        => 'Alege un abonament',
		'Change Membership'                                     => 'Schimbă abonamentul',
		'Next payment on'                                       => 'Următoarea plată pe',
		'Expires'                                               => 'Expiră',
		'Expired'                                               => 'Expirat',
		'Order History'                                         => 'Istoricul plăților',
		'View All Orders'                                       => 'Vezi toate plățile',
		'View Your Membership Account &rarr;'                   => 'Înapoi la contul tău &rarr;',
		'Membership Levels'                                     => 'Abonamente',
		'Price'                                                 => 'Preț',
		'Billing Information'                                   => 'Date de facturare',
		'Update Billing Information'                            => 'Actualizează datele de facturare',

		// Anulare (întrebările de confirmare sunt la plural, mai jos).
		'Cancel Membership'                                     => 'Anulează abonamentul',
		'Your membership has been cancelled.'                   => 'Abonamentul tău a fost anulat.',

		// Profil.
		'Your Profile'                                          => 'Profilul tău',
		'First Name'                                            => 'Prenume',
		'Last Name'                                             => 'Nume',
		'Display name publicly as'                              => 'Numele afișat public',
		'Update Profile'                                        => 'Actualizează profilul',
		'Site administrators must use the WordPress dashboard to update their email address.' => 'Administratorii își schimbă adresa de email din panoul WordPress.',

		// Autentificare.
		'Log In'                                                => 'Autentificare',
		'Username or Email Address'                             => 'Nume de utilizator sau email',
		'Lost Password?'                                        => 'Ai uitat parola?',
	);
}

/**
 * Textele cu formă de singular și plural (_n în PMPro):
 * singularul original => array( traducerea la singular, traducerea la plural ).
 *
 * @return array<string, string[]>
 */
function trasee_traduceri_pmpro_plural() {
	return array(
		'Are you sure you want to cancel your membership?'    => array( 'Sigur vrei să anulezi abonamentul?', 'Sigur vrei să anulezi toate abonamentele?' ),
		'Are you sure you want to cancel your %s membership?' => array( 'Sigur vrei să anulezi abonamentul %s?', 'Sigur vrei să anulezi abonamentele %s?' ),
		'Yes, cancel this membership'                         => array( 'Da, anulează abonamentul', 'Da, anulează abonamentele' ),
		'Yes, cancel my membership'                           => array( 'Da, anulează abonamentul', 'Da, anulează toate abonamentele' ),
	);
}

/**
 * Înlocuiește textele PMPro cu traducerea noastră, doar pe site.
 *
 * @param string $traducere Textul tradus de WordPress (sau originalul, dacă lipsește traducerea).
 * @param string $text      Textul original.
 * @param string $domeniu   Domeniul de traducere.
 * @return string
 */
function trasee_traduce_pmpro( $traducere, $text, $domeniu ) {
	if ( 'paid-memberships-pro' !== $domeniu || is_admin() ) {
		return $traducere;
	}

	static $traduceri = null;
	if ( null === $traduceri ) {
		$traduceri = trasee_traduceri_pmpro();
	}

	return isset( $traduceri[ $text ] ) ? $traduceri[ $text ] : $traducere;
}
add_filter( 'gettext', 'trasee_traduce_pmpro', 10, 3 );

/**
 * La fel, pentru textele cu singular și plural.
 *
 * @param string $traducere Textul tradus de WordPress.
 * @param string $singular  Originalul la singular.
 * @param string $plural    Originalul la plural.
 * @param int    $numar     Numărul care alege forma.
 * @param string $domeniu   Domeniul de traducere.
 * @return string
 */
function trasee_traduce_pmpro_plural( $traducere, $singular, $plural, $numar, $domeniu ) {
	if ( 'paid-memberships-pro' !== $domeniu || is_admin() ) {
		return $traducere;
	}

	$traduceri = trasee_traduceri_pmpro_plural();
	if ( ! isset( $traduceri[ $singular ] ) ) {
		return $traducere;
	}
	return 1 === (int) $numar ? $traduceri[ $singular ][0] : $traduceri[ $singular ][1];
}
add_filter( 'ngettext', 'trasee_traduce_pmpro_plural', 10, 5 );
