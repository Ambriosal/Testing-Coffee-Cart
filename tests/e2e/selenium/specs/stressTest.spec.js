const { test, describe, beforeEach, afterEach } = require('node:test');
const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');

describe('E-Coffee Cafe Stress Tests', () => {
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

    test('Should correctly handle rapid-fire clicks on a single item', async () => {
        // Setup Selectors
        const mugSelector = By.css('[data-cy="Espresso"]');
        const totalSelector = By.css('[data-test="checkout"]');

        // The Stress Test
        // In Selenium, we need to use a loop to simulate rapid clicks
        
        for (let i = 0; i < 10; i++) {
            // CRITICAL DIFFERENCE: Stale Elements
            // We MUST find the element inside the loop every single time.
            // If we found it once outside the loop, Selenium would crash on the 
            // 2nd click because the DOM updates and the reference becomes "stale".
            const mug = await driver.findElement(mugSelector);
            
            // Potential Failure Point: ElementClickIntercepted
            // If a "Added to cart" snackbar pops up over the button, 
            // Selenium will crash here. Cypress would auto-retry.
            await mug.click();
        }

        // Assertions ---
        // Wait for the total to update to $100.00
        const totalBtn = await driver.findElement(totalSelector);
        
        await driver.wait(async () => {
            const text = await totalBtn.getText();
            return text.includes('$100.00');
        }, 5000, 'Total did not update to $100.00 in time');


        // Equivalent to cy.realHover()
        const actions = driver.actions({async: true});
        await actions.move({origin: totalBtn}).perform();

        // Check inside the dropdown
        // Need to wait for the 'show' class or visibility
        const cartPreview = await driver.wait(
            until.elementLocated(By.css('.cart-preview.show')), 
            2000
        );
        
        const previewText = await cartPreview.getText();

        // Assertions
        assert.ok(previewText.includes('Espresso'), 'Espresso not found in cart');
        assert.ok(previewText.includes('x 10'), 'Quantity "x 10" not found in cart');
    });
});