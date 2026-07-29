describe('Full User Journey E2E', () => {

  it('user navigates, sees ranked POIs, and expands details', () => {

    // ---------------------------
    // Mock backend APIs
    // ---------------------------

    cy.intercept('GET', '/api/cities', {
      body: {
        success: true,
        cities: ['Toronto']
      }
    });

    cy.intercept('GET', '/api/preferences/2', {
      body: {
        user_id: '2',
        preference_list: ['Food and Drink']
      }
    });

    cy.intercept('GET', '/api/pois*', {
      body: [
        {
          id: 1,
          name: 'Museum A',
          category: 'Museums',
          city: 'Toronto',
          lat: 43.65,
          lng: -79.38,
          visitDuration: 1,
          rating: 4.8
        },
        {
          id: 2,
          name: 'Cafe B',
          category: 'Food and Drink',
          city: 'Toronto',
          lat: 43.651,
          lng: -79.381,
          visitDuration: 1,
          rating: 4.6
        }
      ]
    });

    // ---------------------------
    // Start app
    // ---------------------------

    cy.visit('/');

    // Fake login
    cy.window().then((win) => {
      win.localStorage.setItem('user_id', '2');
    });

    // ---------------------------
    // Navigate to Discovery Mode
    // ---------------------------

    cy.contains('Discovery Mode').click();

    // ---------------------------
    // Verify POIs loaded
    // ---------------------------

    cy.contains('Cafe B').should('exist');
    cy.contains('Museum A').should('exist');

    // ---------------------------
    // Verify ranking (preferred first)
    // ---------------------------

    cy.get('[data-cy=poi-card]').eq(0).should('contain', 'Cafe B');
    cy.get('[data-cy=poi-card]').eq(1).should('contain', 'Museum A');

    // ---------------------------
    // Click "More Info" on first POI
    // ---------------------------

    cy.get('[data-cy=poi-card]')
      .first()
      .within(() => {
        cy.get('[data-cy=more-info-btn]').click();
      });

    // ---------------------------
    // Verify expanded content
    // ---------------------------

    cy.contains('selected because it fits naturally').should('exist');

  });

});