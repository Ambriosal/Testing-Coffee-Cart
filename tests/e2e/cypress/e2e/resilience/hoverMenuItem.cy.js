// This is the file: cypress/e2e/menu.cy.js

// 'describe' creates a test suite, a collection of related tests.
describe('E-Coffee Cafe Menu Tests', () => {

    // 'beforeEach' runs before every test ('it' block) in this suite.
    // This is perfect for your pre-conditions.
    beforeEach(() => {
        // 1. Pre-condition: Menu page open
        // Assuming your site is running on localhost or a base URL
        // defined in cypress.config.js. Update '/' if it's a specific page
        // like '/menu.html'.
        cy.visit('/');
    });

    // 'it' is your actual test case.
    it('Should highlight and tilt the mug on hover', () => {


        const mugSelector = '[data-cy="Espresso"]';

        // 2. Pre-condition: Mug items are visible
        // We use the data-cy selector we added.
        // .should('be.visible') checks that it's not hidden.
        cy.get(mugSelector).should('be.visible');

        // 3. Step: Move mouse over item
        // Cypress doesn't have a simple .hover() command. Instead, you
        // trigger the JavaScript event that a hover fires.
        cy.get(mugSelector).parent().trigger('mouseover');

        // 4. Expected: Mug item highlights orange and tilts
        // Cypress can check CSS properties directly.
        // You MUST use the 'Inspect' tool to find the *exact*
        // CSS values the browser applies for the highlight and tilt.

        // Check for the orange highlight (replace with your actual color)
        cy.get(mugSelector).should(
            'have.css',
            'border-color',
            'rgb(218, 165, 32)' // goldenrod
        );

        // Check for the tilt (this is usually a 'transform' property)
        cy.get(mugSelector).parent().should(
            'have.css',
            'transform',
            'matrix(0.99756, -0.06976, 0.06976, 0.99756, 0, 0)' // Example for a tilt
        );

        // 5. Post-Condition: Mouse moves away
        cy.get(mugSelector).trigger('mouseout');

        // 6. (Optional) Assert that it reverts to the original state
        cy.get(mugSelector).should(
            'have.css',
            'border-color',
            'rgb(0, 0, 0)'
        );

        cy.get(mugSelector).parent().should(
            'have.css',
            'transform',
            'none'
        );

    });
});