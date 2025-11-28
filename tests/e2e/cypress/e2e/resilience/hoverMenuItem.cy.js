// cypress/e2e/menu.cy.js

describe('E-Coffee Cafe Menu Tests', () => {

    beforeEach(() => {
        cy.visit('/');
    });

    it('Should highlight and tilt the mug on hover', () => {

        const mugSelector = '[data-cy="Espresso"]';

        // 1. Pre-condition: Mug items are visible
        cy.get(mugSelector).should('be.visible');

        // 2. Step: Real Hover
        // This moves the simulated cursor over the element.
        cy.get(mugSelector).parent().realHover();

        // Expected: Check CSS States
        
        // Check for the orange highlight
        cy.get(mugSelector).should(
            'have.css',
            'border-color',
            'rgb(218, 165, 32)' // goldenrod
        );

        // Check for the tilt (Transform on the parent element)
        //Using the matrix value for -4deg
        cy.get(mugSelector).parent().should(
            'have.css',
            'transform',
            'matrix(0.997564, -0.0697565, 0.0697565, 0.997564, 0, 0)'
        );

        // 4. Post-Condition: Mouse moves away (Real Un-hover)
        cy.get('body').realHover({ position: 'bottomRight' });

        // 5. Assert that it reverts to the original state
        cy.get(mugSelector).should(
            'have.css',
            'border-color',
            'rgb(0, 0, 0)' // Black
        );

        cy.get(mugSelector).parent().should(
            'have.css',
            'transform',
            'none'
        );
    });
});