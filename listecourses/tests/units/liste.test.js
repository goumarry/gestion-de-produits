/**
 * @jest-environment jsdom
 */

import {
  getListe,
  saveListe,
  calculerSousTotal,
  calculerTotal,
  modifierQuantite,
  supprimerItem,
  viderListe,
  renderListe,
  initListe,
} from '../../src/liste.js';

const listeTest = [
  { nom: 'Banane', prix_unitaire: 1.5, quantite: 2 },
  { nom: 'Pomme', prix_unitaire: 2.0, quantite: 3 },
  { nom: 'Lait', prix_unitaire: 1.2, quantite: 1 },
];

function setupListeDOM() {
  document.body.innerHTML = `
    <table>
      <tbody id="liste-course-body"></tbody>
    </table>
    <span id="total-general" class="total-value">0.00 €</span>
    <button id="vider-liste">Vider la liste</button>
  `;
}

beforeEach(() => {
  localStorage.clear();
  setupListeDOM();
});

describe('affichage du tableau', () => {
  test('affiche autant de lignes que d\'éléments dans le localStorage', () => {
    saveListe(listeTest);
    renderListe(getListe());

    const lignes = document.querySelectorAll('#liste-course-body tr:not(.empty-row)');
    expect(lignes).toHaveLength(3);
  });

  test('affiche une ligne vide quand la liste est vide', () => {
    renderListe([]);

    const emptyRow = document.querySelector('.empty-row');
    expect(emptyRow).not.toBeNull();
    expect(emptyRow.textContent).toContain('Votre liste de courses est vide');
  });

  test('affiche le nom, le prix et la quantité de chaque produit', () => {
    renderListe([listeTest[0]]);

    const ligne = document.querySelector('#liste-course-body tr');
    const cellules = ligne.querySelectorAll('td');
    expect(cellules[0].textContent).toBe('Banane');
    expect(cellules[1].textContent).toBe('1.50 €');
    expect(cellules[2].querySelector('input').value).toBe('2');
  });
});

describe('affichage du total', () => {
  test('calcule correctement le sous-total d\'un item', () => {
    expect(calculerSousTotal({ prix_unitaire: 1.5, quantite: 2 })).toBe(3);
  });

  test('calcule correctement le total général', () => {
  // Banane: 1.5*2=3, Pomme: 2*3=6, Lait: 1.2*1=1.2 => 10.2
    expect(calculerTotal(listeTest)).toBe(10.2);
  });

  test('affiche le total dans #total-general', () => {
    renderListe(listeTest);

    expect(document.getElementById('total-general').textContent).toBe('10.20 €');
  });

  test('affiche 0.00 € quand la liste est vide', () => {
    renderListe([]);

    expect(document.getElementById('total-general').textContent).toBe('0.00 €');
  });
});

describe('modification de quantité', () => {
  test('modifierQuantite met à jour la quantité dans le tableau logique', () => {
    const maj = modifierQuantite(listeTest, 0, 5);

    expect(maj[0].quantite).toBe(5);
    expect(maj[1].quantite).toBe(3);
  });

  test('modifie la quantité via l\'input et met à jour le localStorage', () => {
    saveListe(listeTest);
    initListe();

    const input = document.querySelector('input[data-index="0"]');
    input.value = '5';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(getListe()[0].quantite).toBe(5);
    expect(document.querySelector('.td-sous-total').textContent).toBe('7.50 €');
    expect(document.getElementById('total-general').textContent).toBe('14.70 €');
  });

  test('impose une quantité minimale de 1', () => {
    const maj = modifierQuantite(listeTest, 1, 0);
    expect(maj[1].quantite).toBe(1);
  });
});

describe('suppression individuelle', () => {
  test('supprimerItem retire l\'élément du tableau logique', () => {
    const maj = supprimerItem(listeTest, 1);

    expect(maj).toHaveLength(2);
    expect(maj.find(p => p.nom === 'Pomme')).toBeUndefined();
  });

  test('retire le produit du DOM et du localStorage au clic sur Supprimer', () => {
    saveListe(listeTest);
    initListe();

    document.querySelector('[data-delete="1"]').click();

    expect(getListe()).toHaveLength(2);
    expect(getListe().find(p => p.nom === 'Pomme')).toBeUndefined();
    expect(document.querySelectorAll('#liste-course-body tr')).toHaveLength(2);
    expect(document.getElementById('total-general').textContent).toBe('4.20 €');
  });
});

describe('bouton "Vider la liste"', () => {
  beforeEach(() => {
    global.confirm = jest.fn(() => true);
  });

  test('viderListe retourne un tableau vide', () => {
    expect(viderListe()).toEqual([]);
  });

  test('supprime tous les éléments et remet le total à zéro', () => {
    saveListe(listeTest);
    initListe();

    document.getElementById('vider-liste').click();

    expect(getListe()).toEqual([]);
    expect(document.querySelector('.empty-row')).not.toBeNull();
    expect(document.getElementById('total-general').textContent).toBe('0.00 €');
  });

  test('ne vide pas la liste si l\'utilisateur annule', () => {
    global.confirm = jest.fn(() => false);
    saveListe(listeTest);
    initListe();

    document.getElementById('vider-liste').click();

    expect(getListe()).toHaveLength(3);
    expect(document.querySelectorAll('#liste-course-body tr')).toHaveLength(3);
  });
});
