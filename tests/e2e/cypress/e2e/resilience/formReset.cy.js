// This 'describe' block groups all your payment-related tests
describe('Payment Form Tests', () => {

    beforeEach(() => {
        // Visit the website
        cy.visit('/'); 

    });

    it('should reset the payment form after a successful submission', () => {

        cy.fixture('user.json').then((user) => {

            //Open form, fill, and submit ---
            cy.get('[data-test="checkout"]').click();
            cy.get('#name').type(user.name);
            cy.get('#email').type(user.email);
            cy.get('#submit-payment').click();


            // 1. Assert the modal is no longer visible
            cy.get('.modal-content').should('not.be.visible');

            // 2. Assert the success snackbar appeared
            cy.get('.snackbar.success').should('be.visible');

            // --- Step 2: Verify the form is reset ---

            // 3. Reopen form
            cy.get('[data-test="checkout"]').click();

            //  Expectation: Form fields should be empty
            cy.get('#name').should('have.value', '');
            cy.get('#email').should('have.value', '');
        });
    });
});