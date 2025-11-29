/// <reference types="cypress" />

describe('Cart List Update', () => {
    it('should update cart list immediately after adding an item', () => {
        // Precondition: Ensure web application is launched
        cy.visit('/')

        // Wait for the page to load and coffee list to appear
        cy.get('.cup').should('be.visible')

        // Precondition: At least one item has been added to cart
        cy.get('.cup').first().click()
        
        // Wait for cart to update
        cy.get('.pay').should('be.visible')
        
        // Get the initial total
        cy.get('.pay').then(($payButton) => {
            const initialTotalText = $payButton.text()
            const initialPriceMatch = initialTotalText.match(/\$([\d.]+)/)
            const initialTotal = initialPriceMatch ? parseFloat(initialPriceMatch[1]) : 0

            // Test Step 1: Click on mug to add another item
            cy.get('.cup').then(($cups) => {
                if ($cups.length > 1) {
                    // Click second cup to add a different item
                    cy.get('.cup').eq(1).click()
                } else {
                    // If only one cup, click it again to increase quantity
                    cy.get('.cup').first().click()
                }
            })

            // Wait for cart to update
            cy.wait(1000)

            // Test Step 2: Click on cart icon
            cy.get('a[aria-label="Cart page"]').click()

            // Wait for cart page to load
            cy.url().should('include', '/cart')
            cy.get('.list ul:not(.cart-preview) > li.list-item').should('be.visible')

            // Test Step 3: View cart contents is updated with item just added
            // Verify cart items are displayed (from main cart list, not Pay component's preview)
            cy.get('.list ul:not(.cart-preview) > li.list-item').should('have.length.greaterThan', 0)

            // Get the first cart item from main cart list (not Pay component's preview)
            cy.get('.list ul:not(.cart-preview) > li.list-item').first().within(() => {
                // Verify item name is displayed
                cy.get('div').first().should('not.be.empty')
                cy.get('div').first().should('not.contain', 'Item')
            })

            // Expected Results: Total amount in cart should reflect price of the mug/drink clicked
            cy.get('.pay').then(($payButton) => {
                const finalTotalText = $payButton.text()
                const finalPriceMatch = finalTotalText.match(/\$([\d.]+)/)
                const finalTotal = finalPriceMatch ? parseFloat(finalPriceMatch[1]) : 0

                // Verify total has increased (should be greater than initial total)
                expect(finalTotal).to.be.greaterThan(initialTotal, 
                    `Cart total ($${finalTotal.toFixed(2)}) should be greater than initial total ($${initialTotal.toFixed(2)})`)

                // Verify total is displayed correctly
                expect(finalTotal).to.be.greaterThan(0, 'Cart total should be greater than zero')
            })
        })
    })
})

