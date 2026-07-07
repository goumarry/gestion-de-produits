import './style.css';

/* ── LocalStorage helpers ── */
export function getListe() {
  try {
    return JSON.parse(localStorage.getItem('listeCourses')) || [];
  } catch {
    return [];
  }
}

export function saveListe(liste) {
  localStorage.setItem('listeCourses', JSON.stringify(liste));
}

/* ── Business logic ── */
export function calculerSousTotal(item) {
  return parseFloat((item.prix_unitaire * item.quantite).toFixed(2));
}

export function calculerTotal(liste) {
  return parseFloat(liste.reduce((acc, item) => acc + calculerSousTotal(item), 0).toFixed(2));
}

export function modifierQuantite(liste, index, nouvelleQuantite) {
  const qte = Math.max(1, parseInt(nouvelleQuantite, 10) || 1);
  const maj = [...liste];
  maj[index] = { ...maj[index], quantite: qte };
  return maj;
}

export function supprimerItem(liste, index) {
  return liste.filter((_, i) => i !== index);
}

export function viderListe() {
  return [];
}

/* ── Render ── */
export function renderListe(liste) {
  const tbody = document.getElementById('liste-course-body');
  const totalEl = document.getElementById('total-general');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (liste.length === 0) {
    tbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="5">Votre liste de courses est vide — ajoutez des produits depuis la page d'accueil !</td>
      </tr>
    `;
    totalEl.textContent = '0.00 €';
    return;
  }

  liste.forEach((item, index) => {
    const sousTotal = calculerSousTotal(item);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.nom}</td>
      <td>${item.prix_unitaire.toFixed(2)} €</td>
      <td>
        <input
          type="number"
          min="1"
          value="${item.quantite}"
          data-index="${index}"
          aria-label="Quantité de ${item.nom}"
        />
      </td>
      <td class="td-sous-total">${sousTotal.toFixed(2)} €</td>
      <td>
        <button class="btn-suppr" data-delete="${index}" aria-label="Supprimer ${item.nom}">
          Supprimer
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const total = calculerTotal(liste);
  totalEl.textContent = `${total.toFixed(2)} €`;
}

/* ── Init ── */
export function ajouterEcouteurs(getListeRef, setListeRef) {
  document.getElementById('liste-course-body').addEventListener('input', e => {
    if (e.target.type !== 'number') return;
    const index = parseInt(e.target.dataset.index, 10);
    const liste = modifierQuantite(getListeRef(), index, e.target.value);
    setListeRef(liste);
    saveListe(liste);
    renderListe(liste);
  });

  document.getElementById('liste-course-body').addEventListener('click', e => {
    const btn = e.target.closest('[data-delete]');
    if (!btn) return;
    const index = parseInt(btn.dataset.delete, 10);
    const liste = supprimerItem(getListeRef(), index);
    setListeRef(liste);
    saveListe(liste);
    renderListe(liste);
  });

  document.getElementById('vider-liste').addEventListener('click', () => {
    if (!confirm('Voulez-vous vraiment vider toute la liste de courses ?')) return;
    const liste = viderListe();
    setListeRef(liste);
    saveListe(liste);
    renderListe(liste);
  });
}

export function initListe() {
  let liste = getListe();
  renderListe(liste);
  ajouterEcouteurs(() => liste, value => { liste = value; });
}

if (typeof process === 'undefined' || process.env.NODE_ENV !== 'test') {
  initListe();
}
