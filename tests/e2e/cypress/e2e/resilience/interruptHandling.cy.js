describe('E-Coffee Cafe Promo Tests', () => {

    beforeEach(() => {
        cy.visit('/');
    });

    it('Should resiliently handle the "Every 3rd Item" promo interruption', () => {
        // Setup selectors
        const espressoSelector = '[data-cy="Espresso"]';
        const totalSelector = '[data-test="checkout"]';

        //Add the first 2 items---
        cy.get(espressoSelector).click(); // Item 1
        cy.get(espressoSelector).click(); // Item 2

        // Assertion: Ensuring NO promo exists yet.
        cy.get('.promo').should('not.exist');

        // Add the 3rd Item
        cy.get(espressoSelector).click(); // Item 3

        // Identify the modal text to be sure it's the right offer.
        cy.get('.promo').should('be.visible');

        // Action: Accept the offer
        // Replace with the actual "Yes please!" button selector
        cy.get('.promo .yes').click();

        // Assertion: The interruption should end (Modal closes)
        cy.get('.promo').should('not.exist');

        // Verifications        
        // Check the Total Price
        cy.get(totalSelector).should('contain', '$34.00');

        // Check the Cart Contents (using realHover)
        cy.get(totalSelector).realHover();

        cy.get('.cart-preview').within(() => {
            // Verify Espresso count
            cy.contains('Espresso').should('be.visible');
            cy.contains('x 3').should('be.visible');

            // Verify Discounted Mocha presence
            cy.contains('Mocha').should('be.visible');
        });
    });
});