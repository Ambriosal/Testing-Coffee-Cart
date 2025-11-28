describe('E-Coffee Cafe Stress Tests', () => {

    beforeEach(() => {
        cy.visit('/');
    });

    it('Should correctly handle rapid-fire clicks on a single item', () => {
        // Setup
        const mugSelector = '[data-cy="Espresso"]';
        const totalSelector = '[data-test="checkout"]';
        
        // - The Stress Test ---
        Cypress._.times(10, () => {
            cy.get(mugSelector).click();
        });

        cy.get(totalSelector).should('contain', '$100.00');

        // - Assert Cart Logic ---
        cy.get(totalSelector).realHover();

        // Check inside the dropdown
        cy.get('.cart-preview').within(() => {
            cy.contains('Espresso').should('be.visible');
            cy.contains('x 10').should('be.visible');
        });
    });
});