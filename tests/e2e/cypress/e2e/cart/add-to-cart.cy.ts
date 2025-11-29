/// <reference types="cypress" />

describe('Add to Cart - Single Coffee', () => {
    it('should add a single coffee to the cart and update total', () => {
        // Visit the app
        cy.visit('/')

        // Wait for the page to load and coffee list to appear
        cy.get('.cup').should('be.visible')

        // Click the first coffee cup
        cy.get('.cup').first().click()

        // Wait for the cart total to update
        cy.get('.pay').should('be.visible')

        // Verify the cart total updates (first coffee is Espresso, costs $10.00)
        // The Pay button shows "Total: $X.XX"
        cy.get('.pay')
          .should('contain', '$10.00')
    })
})