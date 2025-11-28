const { test, describe, beforeEach, afterEach } = require('node:test');
const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');

describe('E-Coffee Cafe Promo Tests', () => {
    let driver;

    beforeEach(async () => {
        driver = await new Builder().forBrowser('chrome').build();
        await driver.get('https://coffee-cart.app/');
    });

    afterEach(async () => {
        if (driver) {
            await driver.quit();
        }
    });

    test('Should handle the "Every 3rd Item" promo interruption', async () => {
        const espressoSelector = By.css('[data-cy="Espresso"]');
        const totalSelector = By.css('[data-test="checkout"]');

        //Add the first 2 items --
        
        // Click 1
        await driver.findElement(espressoSelector).click();
        
        // Click 2
        // if the "Added to Cart" snackbar covers the button.
        await driver.findElement(espressoSelector).click();


        // --- ASSERTION: Ensure NO promo exists yet ---
        // Comparison Point: NEGATIVE ASSERTIONS
        // In Cypress: cy.get('.promo').should('not.exist')
        // in Selenium: You cannot .findElement() something that doesn't exist (it throws an error).
        // Instead it must Use .findElements() (plural) and check if the array length is 0.
        
        const promos = await driver.findElements(By.css('.promo'));
        assert.strictEqual(promos.length, 0, 'Promo appeared too early!');


        // Now add the 3rd item ---
        await driver.findElement(espressoSelector).click();

        // interruption Handler ---
        
        // Wait for modal to appear (Equivalent to .should('be.visible'))
        const promoModal = await driver.wait(
            until.elementLocated(By.css('.promo')), 
            5000,
            "Promo modal did not appear"
        );
        await driver.wait(until.elementIsVisible(promoModal), 5000);

        // Action: Accept the offer
        const yesBtn = await promoModal.findElement(By.css('.yes'));
        await yesBtn.click();


        // Verify Modal Closes ---
        // In  Cypress: .should('not.exist')
        // Selenium: We use 'stalenessOf'. This waits for the element reference 
        // to become invalid (removed from DOM).
        await driver.wait(until.stalenessOf(promoModal), 5000);


        // --- Verifications!!

        // Check Total Price ($34.00)
        const totalBtn = await driver.findElement(totalSelector);
        
        // Custom wait for text update
        await driver.wait(async () => {
            const text = await totalBtn.getText();
            return text.includes('$34.00');
        }, 5000, 'Total did not update to $34.00');


        // Check Cart Contents (Hover)
        const actions = driver.actions({async: true});
        await actions.move({origin: totalBtn}).perform();

        // Wait for preview visibility
        const cartPreview = await driver.wait(
            until.elementLocated(By.css('.cart-preview')), 
            2000
        );
        // Wait for the 'show' class or visibility
        await driver.wait(until.elementIsVisible(cartPreview), 2000);

        // Assert Text
        const previewText = await cartPreview.getText();
        
        // Verification of Espresso count
        assert.ok(previewText.includes('Espresso'), 'Espresso missing from cart');
        assert.ok(previewText.includes('x 3'), 'Espresso quantity incorrect');
        
        // Verify Discounted Mocha presence
        assert.ok(previewText.includes('Mocha'), 'Mocha missing from cart');
    });
});