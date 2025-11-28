describe('E-Coffee Cafe Menu Tests', () => {

    beforeEach(() => {
        cy.visit('/');
    });

    it('Should maintain hover physics after multiple rapid interactions', () => {

        // --Set up selectors---
        const mug1Selector = '[data-cy="Espresso"]';
        const mug2Selector = '[data-cy="Cappuccino"]';

        // Expected tilt
        const tiltedMatrix = 'matrix(0.997564, -0.0697565, 0.0697565, 0.997564, 0, 0)';

        //Hover over the first mug ---
        cy.get(mug1Selector).parent().realHover();

        // Assert Mug 1 is tilted
        cy.get(mug1Selector).parent().should('have.css', 'transform', tiltedMatrix);

        //Move mouse over to second mug
        cy.get(mug2Selector).parent().realHover();
        cy.get(mug2Selector).parent().should('have.css', 'transform', tiltedMatrix);

        // CRITICAL ASSERTION: Mug 1 should have RESET to normal
        cy.get(mug1Selector).parent().should('have.css', 'transform', 'none');


        // Move mouse back to the first mug ---
        cy.get(mug1Selector).parent().realHover();

        // Assert Mug 1 is tilted again
        cy.get(mug1Selector).parent().should('have.css', 'transform', tiltedMatrix);
        // Assert Mug 2 has reset
        cy.get(mug2Selector).parent().should('have.css', 'transform', 'none');
    });
});