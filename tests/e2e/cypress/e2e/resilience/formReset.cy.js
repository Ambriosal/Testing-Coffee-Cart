// This 'describe' block groups all your payment-related tests
describe('Payment Form Tests', () => {

    // This 'beforeEach' runs before every 'it' block in THIS file
    beforeEach(() => {
        // 1. Visit the website
        cy.visit('/'); // Assumes the app is at the base URL

        // 2. (Ask yourself) Do I need to add an item to the cart
        //    for the 'Total' button to be visible?
        //    If YES, you MUST add those steps here.
        //    e.g., cy.get('[data-cy="Espresso"]').click();
    });

    it('should reset the payment form after a successful submission', () => {

        cy.fixture('user.json').then((user) => {

            // --- Step 1: Open form, fill, and submit ---
            cy.get('[data-test="checkout"]').click();
            cy.get('#name').type(user.name);
            cy.get('#email').type(user.email);
            cy.get('#submit-payment').click();

            // --- Reliability Step (The Correct Flow) ---

            // 1. Assert the modal is no longer visible
            // This is the correct assertion!
            cy.get('.modal-content').should('not.be.visible');

            // 2. Assert the success snackbar appeared
            cy.get('.snackbar.success').should('be.visible');

            // --- Step 2: Verify the form is reset ---

            // 3. Reopen form
            cy.get('[data-test="checkout"]').click();

            // 4. Expected: Form is clear
            cy.get('#name').should('have.value', '');
            cy.get('#email').should('have.value', '');
        });
    });
});