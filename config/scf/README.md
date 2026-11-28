# Câmpurile Secure Custom Fields

> **Responsabil: P4.**

Aici stă exportul JSON al tipului de conținut `traseu`, al taxonomiilor și al câmpurilor. Cu el, oricine își poate reface structura pe site-ul local, fără s-o construiască de mână.

## Export (P4, după fiecare schimbare)

1. Pe site-ul online: **SCF → Tools → Export**.
2. Bifezi grupul de câmpuri „Traseu”, tipul de conținut `traseu` și taxonomiile `masiv` și `dificultate`.
3. Descarci JSON-ul și îl salvezi aici ca `trasee-scf.json`.
4. Îl adaugi în repo printr-un PR.

## Import (fiecare membru, pe site-ul local)

1. **SCF → Tools → Import**.
2. Alegi `config/scf/trasee-scf.json` din repo.

Numele câmpurilor sunt în `docs/CONVENTII.md`. Codul le folosește, deci nu se redenumesc.
