import './style.css';

/* ── State ── */
let produits = [];
let recherche = '';
let tri = 'nom';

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

/* ── Data helpers ── */
export function filtrerProduits(liste, terme) {
  if (!terme) return liste;
  const t = terme.toLowerCase();
  return liste.filter(p => p.nom.toLowerCase().includes(t));
}

export function trierProduits(liste, critere) {
  return [...liste].sort((a, b) => {
    if (critere === 'prix') return a.prix_unitaire - b.prix_unitaire;
    return a.nom.localeCompare(b.nom, 'fr');
  });
}

export function ajouterALaListe(liste, produit, quantite) {
  const qte = Math.max(1, parseInt(quantite, 10) || 1);
  const idx = liste.findIndex(item => item.nom === produit.nom);
  if (idx !== -1) {
    const maj = [...liste];
    maj[idx] = { ...maj[idx], quantite: maj[idx].quantite + qte };
    return maj;
  }
  return [...liste, { nom: produit.nom, prix_unitaire: produit.prix_unitaire, quantite: qte }];
}

/* ── Render ── */
export const afficherProduits = renderProduits;

export function renderProduits(liste) {
  const ul = document.getElementById('liste-produits');
  const compteur = document.getElementById('compteur-produits');
  if (!ul) return;

  compteur.textContent = `${liste.length} produit${liste.length > 1 ? 's' : ''}`;
  ul.innerHTML = '';

  if (liste.length === 0) {
    ul.innerHTML = '<li style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:2rem;font-style:italic;">Aucun produit trouvé</li>';
    return;
  }

  liste.forEach(produit => {
    const li = document.createElement('li');
    li.innerHTML = `
      <h2 class="card-title">${produit.nom}</h2>
      <div class="card-info">
        <span class="prix">${produit.prix_unitaire.toFixed(2)} €</span>
        <span class="stock">Stock : ${produit.quantite_stock} unité${produit.quantite_stock > 1 ? 's' : ''}</span>
      </div>
      <div class="card-actions">
        <input
          class="card-qty-input"
          type="number"
          min="1"
          max="${produit.quantite_stock}"
          value="1"
          aria-label="Quantité"
        />
        <button
          class="btn-ajouter"
          data-nom="${produit.nom}"
          aria-label="Ajouter ${produit.nom} à la liste de courses"
        >+ Ajouter</button>
      </div>
    `;
    ul.appendChild(li);
  });
}

/* ── Toast ── */
function showToast(message) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2800);
}

/* ── UI update ── */
export function refresh() {
  const filtered = filtrerProduits(produits, recherche);
  const sorted = trierProduits(filtered, tri);
  renderProduits(sorted);
}

export function setProduits(data) {
  produits = data;
}

export function setRecherche(terme) {
  recherche = terme;
}

export function setTri(critere) {
  tri = critere;
}

/* ── Event listeners ── */
export function ajouterEcouteurs() {
  document.getElementById('recherche').addEventListener('input', e => {
    recherche = e.target.value;
    refresh();
  });

  document.getElementById('tri').addEventListener('change', e => {
    tri = e.target.value;
    refresh();
  });

  document.getElementById('reset-filtres').addEventListener('click', () => {
    recherche = '';
    tri = 'nom';
    document.getElementById('recherche').value = '';
    document.getElementById('tri').value = 'nom';
    refresh();
  });

  document.getElementById('liste-produits').addEventListener('click', e => {
    const btn = e.target.closest('.btn-ajouter');
    if (!btn) return;

    const li = btn.closest('li');
    const qteInput = li.querySelector('.card-qty-input');
    const nom = btn.dataset.nom;
    const produit = produits.find(p => p.nom === nom);
    if (!produit) return;

    const liste = getListe();
    const nouvelleListe = ajouterALaListe(liste, produit, qteInput.value);
    saveListe(nouvelleListe);
    showToast(`✔ ${produit.nom} ajouté à la liste !`);
  });
}

/* ── Init ── */
export async function init() {
  const res = await fetch('/liste_produits_quotidien.json');
  produits = await res.json();
  refresh();
  ajouterEcouteurs();
}

export function initAvecProduits(data) {
  produits = data;
  recherche = '';
  tri = 'nom';
  refresh();
  ajouterEcouteurs();
}

if (typeof process === 'undefined' || process.env.NODE_ENV !== 'test') {
  init();
}
