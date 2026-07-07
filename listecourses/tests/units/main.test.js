/**
 * @jest-environment jsdom
 */

import {
  afficherProduits,
  filtrerProduits,
  trierProduits,
  getListe,
  saveListe,
  ajouterALaListe,
  initAvecProduits,
  setRecherche,
  setTri,
  refresh,
} from '../../src/main.js';

const produitsTest = [
  { nom: 'Banane', quantite_stock: 50, prix_unitaire: 1.5 },
  { nom: 'Pomme', quantite_stock: 30, prix_unitaire: 2.0 },
  { nom: 'Carotte', quantite_stock: 80, prix_unitaire: 0.8 },
  { nom: 'Lait', quantite_stock: 20, prix_unitaire: 1.2 },
];

function setupIndexDOM() {
  document.body.innerHTML = `
    <span id="compteur-produits" class="badge"></span>
    <input type="text" id="recherche" />
    <select id="tri">
      <option value="nom">Trier par nom</option>
      <option value="prix">Trier par prix</option>
    </select>
    <button id="reset-filtres">Réinitialiser</button>
    <ul id="liste-produits"></ul>
  `;
}

beforeEach(() => {
  localStorage.clear();
  setupIndexDOM();
});

describe('afficherProduits', () => {
  test('affiche le bon nombre de produits dans le DOM', () => {
    afficherProduits(produitsTest);

    const items = document.querySelectorAll('#liste-produits li');
    expect(items).toHaveLength(4);
  });

  test('met à jour #compteur-produits avec le nombre de produits', () => {
    afficherProduits(produitsTest);

    const compteur = document.getElementById('compteur-produits');
    expect(compteur.textContent).toBe('4 produits');
  });

  test('affiche "1 produit" au singulier', () => {
    afficherProduits([produitsTest[0]]);

    expect(document.getElementById('compteur-produits').textContent).toBe('1 produit');
  });

  test('affiche un message quand la liste est vide', () => {
    afficherProduits([]);

    expect(document.querySelectorAll('#liste-produits li')).toHaveLength(1);
    expect(document.getElementById('liste-produits').textContent).toContain('Aucun produit trouvé');
    expect(document.getElementById('compteur-produits').textContent).toBe('0 produit');
  });

  test('affiche le nom et le prix de chaque produit', () => {
    afficherProduits([produitsTest[0]]);

    const card = document.querySelector('#liste-produits li');
    expect(card.querySelector('.card-title').textContent).toBe('Banane');
    expect(card.querySelector('.prix').textContent).toBe('1.50 €');
  });
});

describe('recherche (filtrerProduits)', () => {
  test('retourne tous les produits si le terme est vide', () => {
    expect(filtrerProduits(produitsTest, '')).toHaveLength(4);
  });

  test('filtre les produits par mot-clé (insensible à la casse)', () => {
    const resultat = filtrerProduits(produitsTest, 'pom');

    expect(resultat).toHaveLength(1);
    expect(resultat[0].nom).toBe('Pomme');
  });

  test('filtre via le champ de recherche et met à jour le DOM', () => {
    initAvecProduits(produitsTest);

    const input = document.getElementById('recherche');
    input.value = 'lait';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const items = document.querySelectorAll('#liste-produits li');
    expect(items).toHaveLength(1);
    expect(items[0].querySelector('.card-title').textContent).toBe('Lait');
  });
});

describe('tri (trierProduits)', () => {
  test('trie par nom en ordre croissant', () => {
    const tries = trierProduits(produitsTest, 'nom');

    expect(tries.map(p => p.nom)).toEqual(['Banane', 'Carotte', 'Lait', 'Pomme']);
  });

  test('trie par prix en ordre croissant', () => {
    const tries = trierProduits(produitsTest, 'prix');

    expect(tries.map(p => p.prix_unitaire)).toEqual([0.8, 1.2, 1.5, 2.0]);
  });

  test('trie via le select et met à jour le DOM', () => {
    initAvecProduits(produitsTest);

    const select = document.getElementById('tri');
    select.value = 'prix';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    const titres = [...document.querySelectorAll('.card-title')].map(el => el.textContent);
    expect(titres).toEqual(['Carotte', 'Lait', 'Banane', 'Pomme']);
  });

  test('réinitialise recherche et tri via le bouton reset', () => {
    initAvecProduits(produitsTest);

    setRecherche('lait');
    setTri('prix');
    refresh();

    document.getElementById('reset-filtres').click();

    expect(document.getElementById('recherche').value).toBe('');
    expect(document.getElementById('tri').value).toBe('nom');
    expect(document.querySelectorAll('#liste-produits li')).toHaveLength(4);
  });
});

describe('localStorage', () => {
  test('ajoute un nouveau produit dans listeCourses', () => {
    const produit = { nom: 'Pain', prix_unitaire: 1.1 };
    const nouvelleListe = ajouterALaListe([], produit, 2);

    saveListe(nouvelleListe);

    expect(getListe()).toEqual([
      { nom: 'Pain', prix_unitaire: 1.1, quantite: 2 },
    ]);
  });

  test('incrémente la quantité si le produit est déjà dans la liste', () => {
    const produit = { nom: 'Pain', prix_unitaire: 1.1 };
    const listeInitiale = [{ nom: 'Pain', prix_unitaire: 1.1, quantite: 2 }];
    const nouvelleListe = ajouterALaListe(listeInitiale, produit, 3);

    expect(nouvelleListe).toEqual([
      { nom: 'Pain', prix_unitaire: 1.1, quantite: 5 },
    ]);
  });

  test('utilise une quantité minimale de 1', () => {
    const produit = { nom: 'Pain', prix_unitaire: 1.1 };
    const nouvelleListe = ajouterALaListe([], produit, 0);

    expect(nouvelleListe[0].quantite).toBe(1);
  });
});

describe('ajouterEcouteurs', () => {
  test('ajoute un produit au localStorage au clic sur le bouton', () => {
    initAvecProduits([produitsTest[0]]);

    const btn = document.querySelector('.btn-ajouter');
    btn.click();

    expect(getListe()).toEqual([
      { nom: 'Banane', prix_unitaire: 1.5, quantite: 1 },
    ]);
  });

  test('ajoute la quantité saisie dans l\'input', () => {
    initAvecProduits([produitsTest[0]]);

    document.querySelector('.card-qty-input').value = '3';
    document.querySelector('.btn-ajouter').click();

    expect(getListe()[0].quantite).toBe(3);
  });

  test('met à jour la quantité si le produit existe déjà', () => {
    saveListe([{ nom: 'Banane', prix_unitaire: 1.5, quantite: 2 }]);
    initAvecProduits([produitsTest[0]]);

    document.querySelector('.card-qty-input').value = '2';
    document.querySelector('.btn-ajouter').click();

    expect(getListe()).toEqual([
      { nom: 'Banane', prix_unitaire: 1.5, quantite: 4 },
    ]);
  });

  test('n\'appelle pas fetch à l\'initialisation avec initAvecProduits', () => {
    global.fetch = jest.fn();

    initAvecProduits(produitsTest);

    expect(global.fetch).not.toHaveBeenCalled();
  });
});
