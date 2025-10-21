// tests/e2e/cypress/e2e/cart/promo-third-drink.cy.ts

// describe('Cart Promotions', () => {
//   beforeEach(() => {
//     // Clear cart before each test
//     cy.clearCookies()
//     cy.clearLocalStorage()
    
//     // Navigate to the application
//     cy.visit('/')
//   })

//   it('should display Mocha $4 promo after adding 3rd drink', () => {
//     // Step 1: Navigate to menu
//     cy.visit('/menu') // Update path if different
    
//     // Wait for menu to load
//     cy.get('[data-testid="menu-container"]', { timeout: 10000 })
//       .should('be.visible')
    
//     // Step 2: Select first drink and add to cart
//     cy.get('[data-testid="drink-item"]').first().within(() => {
//       cy.get('[data-testid="add-to-cart-btn"]').click()
//     })
    
//     // Step 3: Verify cart shows 1 item
//     cy.get('[data-testid="cart-count"]')
//       .should('contain', '1')
    
//     // Step 4: Select second drink and add to cart
//     cy.get('[data-testid="drink-item"]').eq(1).within(() => {
//       cy.get('[data-testid="add-to-cart-btn"]').click()
//     })
    
//     // Step 5: Verify cart shows 2 items
//     cy.get('[data-testid="cart-count"]')
//       .should('contain', '2')
    
//     // Step 6: Select third drink and add to cart
//     cy.get('[data-testid="drink-item"]').eq(2).within(() => {
//       cy.get('[data-testid="add-to-cart-btn"]').click()
//     })
    
//     // Step 7: Verify cart shows 3 items
//     cy.get('[data-testid="cart-count"]')
//       .should('contain', '3')
    
//     // Step 8: Verify promo popup appears
//     cy.get('[data-testid="promo-popup"]', { timeout: 5000 })
//       .should('be.visible')
//       .and('contain', 'Mocha')
//       .and('contain', '$4')
    
//     // Additional verification: Promo remains visible
//     cy.wait(2000) // Wait 2 seconds
//     cy.get('[data-testid="promo-popup"]')
//       .should('be.visible') // Still visible
    
//     // Post-condition verification: 3 drinks in cart
//     cy.get('[data-testid="cart-count"]')
//       .should('contain', '3')
//   })

//   // Alternative test with more flexible selectors
//   it('should display Mocha $4 promo after adding 3rd drink (flexible selectors)', () => {
//     cy.visit('/menu')
    
//     // Add first drink - using multiple selector strategies
//     cy.contains('button', 'Add to Cart').first().click()
//     cy.get('[class*="cart"]').should('contain', '1')
    
//     // Add second drink
//     cy.contains('button', 'Add to Cart').first().click()
//     cy.get('[class*="cart"]').should('contain', '2')
    
//     // Add third drink
//     cy.contains('button', 'Add to Cart').first().click()
//     cy.get('[class*="cart"]').should('contain', '3')
    
//     // Verify promo with flexible selectors
//     cy.get('[class*="promo"], [class*="modal"], [class*="popup"]')
//       .should('be.visible')
//       .and('contain.text', 'Mocha')
//       .and('contain.text', '4')
//   })
// })