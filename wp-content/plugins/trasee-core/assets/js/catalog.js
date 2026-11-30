/**
 * Filtrele din [catalog_trasee].
 *
 * Responsabil: P4.
 *
 * Primește din HTML:
 *   select-urile de filtre (masiv, dificultate, durată)
 *   cardurile cu data-masiv, data-dificultate, data-durata
 */
(function () {
	'use strict';

	function initializareCatalog() {
		const cataloage = document.querySelectorAll('.trasee-catalog');

		cataloage.forEach(function (catalog) {
			const masiv = catalog.querySelector('.trasee-filtru-masiv');
			const dificultate = catalog.querySelector('.trasee-filtru-dificultate');
			const durata = catalog.querySelector('.trasee-filtru-durata');
			const rezultate = catalog.querySelector('.trasee-rezultate');
			const carduri = catalog.querySelectorAll('.trasee-card');

			if (!masiv || !dificultate || !durata || !rezultate) {
				return;
			}

			function filtreaza() {
				let total = 0;

				carduri.forEach(function (card) {
					const masive = card.dataset.masiv.split(' ');
					const dificultati = card.dataset.dificultate.split(' ');
					const ore = parseFloat(card.dataset.durata);

					const masivCorect =
						masiv.value === '' || masive.includes(masiv.value);

					const dificultateCorecta =
						dificultate.value === '' ||
						dificultati.includes(dificultate.value);

					let durataCorecta = durata.value === '';

					if (durata.value === 'sub4') {
						durataCorecta = ore < 4;
					} else if (durata.value === '4-7') {
						durataCorecta = ore >= 4 && ore <= 7;
					} else if (durata.value === 'peste7') {
						durataCorecta = ore > 7;
					}

					const vizibil =
						masivCorect && dificultateCorecta && durataCorecta;

					card.hidden = !vizibil;

					if (vizibil) {
						total++;
					}
				});

				rezultate.textContent = 'Trasee afișate: ' + total;
			}

			masiv.addEventListener('change', filtreaza);
			dificultate.addEventListener('change', filtreaza);
			durata.addEventListener('change', filtreaza);

			filtreaza();
		});
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initializareCatalog);
	} else {
		initializareCatalog();
	}
})();