
describe('Payment Form Tests', () => {

    beforeEach(() => {
        cy.visit('/');
    });
    
    it('should display cart items summary when hovering over the total button', () => {
        // Pre-condition: Add an item to the cart
        cy.get('[data-cy="Espresso"]').click();

        //  Verify item was added (Total updates)
        cy.get('[data-test="checkout"]').should('contain', '$');

        //Hover over the Total button
        cy.get('[data-test="checkout"]').realHover();

        //Assertions
        cy.get('.cart-preview').should('have.class', 'show');
        
        cy.get('.cart-preview').should('be.visible');

        cy.get('.cart-preview').within(() => {
             // Check that the item added (Espresso) is listed
             cy.contains('Espresso').should('be.visible');
             
             // Check for quantity
             cy.contains('x 1').should('be.visible');
        });
    });
});