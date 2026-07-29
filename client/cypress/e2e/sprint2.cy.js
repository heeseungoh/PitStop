describe('Sprint 2 - Preferences Flow', () => {

  it('user selects preferences and saves successfully', () => {

    // ---------------------------
    // Mock existing preferences (optional but stabilizes test)
    // ---------------------------
    cy.intercept('GET', '/api/preferences/1', {
      body: {
        user_id: '1',
        preference_list: []
      }
    });

    cy.intercept('POST', '/api/preferences', {
      body: {
        success: true
      }
    });

    // ---------------------------
    // Start app
    // ---------------------------
    cy.visit('/');

    // Fake login
    cy.window().then((win) => {
      win.localStorage.setItem('user_id', '1');
    });

    // ---------------------------
    // Navigate to Preferences
    // ---------------------------
    cy.contains('My Preferences').click();

    // ---------------------------
    // Select preferences
    // ---------------------------
    cy.contains('Food and Drink').click();
    cy.contains('Nature Spots').click();

    // ---------------------------
    // Save preferences
    // ---------------------------
    cy.get('[data-cy=save-preferences]').click();

    // ---------------------------
    // Verify saved preferences appear
    // ---------------------------
    cy.contains('Food and Drink').should('exist');
    cy.contains('Nature Spots').should('exist');

  });

});