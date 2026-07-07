describe('Parcours utilisateur - Application liste de courses', () => {
  const NB_PRODUITS = 98;

  beforeEach(() => {
    cy.visit('/index.html');
  });

  describe('1. Affichage initial', () => {
    it('affiche les produits dans #liste-produits', () => {
      cy.get('#liste-produits li').should('have.length', NB_PRODUITS);
      cy.get('#liste-produits .card-title').first().should('exist');
    });

    it('affiche le nombre de produits dans #compteur-produits', () => {
      cy.get('#compteur-produits').should('contain.text', `${NB_PRODUITS} produits`);
    });
  });

  describe('2. Recherche de produit', () => {
    it('filtre la liste en fonction du mot-clé saisi', () => {
      cy.get('#recherche').type('Carotte');
      cy.get('#liste-produits li').should('have.length', 1);
      cy.get('#liste-produits .card-title').should('contain.text', 'Carotte');
      cy.get('#compteur-produits').should('contain.text', '1 produit');
    });
  });

  describe('3. Tri des produits', () => {
    it('trie par nom en ordre alphabétique', () => {
      cy.get('#tri').select('nom');

      cy.get('#liste-produits .card-title').then($titres => {
        const noms = [...$titres].map(el => el.textContent.trim());
        const tries = [...noms].sort((a, b) => a.localeCompare(b, 'fr'));
        expect(noms).to.deep.equal(tries);
      });
    });

    it('trie par prix en ordre croissant', () => {
      cy.get('#tri').select('prix');

      cy.get('#liste-produits .prix').then($prix => {
        const valeurs = [...$prix].map(el => parseFloat(el.textContent));
        const tries = [...valeurs].sort((a, b) => a - b);
        expect(valeurs).to.deep.equal(tries);
      });
    });
  });

  describe('4. Réinitialisation des filtres', () => {
    it('vide la recherche, remet le tri par défaut et réaffiche tous les produits', () => {
      cy.get('#recherche').type('Carotte');
      cy.get('#tri').select('prix');
      cy.get('#liste-produits li').should('have.length', 1);

      cy.get('#reset-filtres').click();

      cy.get('#recherche').should('have.value', '');
      cy.get('#tri').should('have.value', 'nom');
      cy.get('#liste-produits li').should('have.length', NB_PRODUITS);
      cy.get('#compteur-produits').should('contain.text', `${NB_PRODUITS} produits`);
    });
  });

  describe('5. Ajout d\'un produit à la liste', () => {
    it('ajoute le produit dans le localStorage avec la bonne structure', () => {
      cy.get('.btn-ajouter[data-nom="Lait"]').click();

      cy.window().then(win => {
        const liste = JSON.parse(win.localStorage.getItem('listeCourses'));
        expect(liste).to.have.length(1);
        expect(liste[0]).to.have.property('nom', 'Lait');
        expect(liste[0]).to.have.property('prix_unitaire').that.is.a('number');
        expect(liste[0]).to.have.property('quantite', 1);
      });
    });
  });

  describe('6. Navigation vers la liste de courses', () => {
    it('affiche les produits ajoutés et le total général', () => {
      cy.get('.btn-ajouter[data-nom="Lait"]').click();
      cy.get('.btn-ajouter[data-nom="Pain"]').click();

      cy.get('a[href="/liste.html"]').click();

      cy.get('#liste-course-body tr').should('have.length', 2);
      cy.get('#liste-course-body').should('contain.text', 'Lait');
      cy.get('#liste-course-body').should('contain.text', 'Pain');
      cy.get('#total-general').should('not.contain.text', '0.00 €');
    });
  });

  describe('7. Modification de la quantité', () => {
    beforeEach(() => {
      cy.get('.btn-ajouter[data-nom="Lait"]').click();
      cy.get('a[href="/liste.html"]').click();
    });

    it('met à jour la quantité, le sous-total et le total général', () => {
      cy.get('#liste-course-body input[type="number"]').first()
        .invoke('val', 3)
        .trigger('input');

      cy.get('.td-sous-total').first().invoke('text').then(texte => {
        const sousTotal = parseFloat(texte);
        expect(sousTotal).to.be.greaterThan(0);
      });

      cy.get('#total-general').invoke('text').then(texte => {
        const total = parseFloat(texte);
        expect(total).to.be.greaterThan(0);
      });

      cy.window().then(win => {
        const liste = JSON.parse(win.localStorage.getItem('listeCourses'));
        expect(liste[0].quantite).to.equal(3);
      });
    });
  });

  describe('8. Suppression d\'un produit', () => {
    beforeEach(() => {
      cy.get('.btn-ajouter[data-nom="Lait"]').click();
      cy.get('.btn-ajouter[data-nom="Pain"]').click();
      cy.get('a[href="/liste.html"]').click();
    });

    it('supprime la ligne et met à jour le localStorage', () => {
      cy.get('[data-delete="0"]').click();

      cy.get('#liste-course-body tr').should('have.length', 1);
      cy.get('#liste-course-body').should('not.contain.text', 'Lait');

      cy.window().then(win => {
        const liste = JSON.parse(win.localStorage.getItem('listeCourses'));
        expect(liste).to.have.length(1);
        expect(liste[0].nom).to.equal('Pain');
      });
    });
  });

  describe('9. Vider la liste', () => {
    beforeEach(() => {
      cy.get('.btn-ajouter[data-nom="Lait"]').click();
      cy.get('a[href="/liste.html"]').click();
    });

    it('supprime toutes les lignes et remet le total à zéro après confirmation', () => {
      cy.window().then(win => {
        cy.stub(win, 'confirm').returns(true);
      });

      cy.get('#vider-liste').click();

      cy.get('#liste-course-body .empty-row').should('exist');
      cy.get('#total-general').should('contain.text', '0.00 €');

      cy.window().then(win => {
        const liste = JSON.parse(win.localStorage.getItem('listeCourses'));
        expect(liste).to.deep.equal([]);
      });
    });
  });
});
