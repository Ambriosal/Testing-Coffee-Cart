const { test, describe, beforeEach, afterEach } = require('node:test');
const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');

const user = {
    name: "John Dorothy",
    email: "John.Dorothy12@example.com"
};

describe('Payment Form Tests', () => {
    let driver;

    beforeEach(async () => {
        driver = await new Builder().forBrowser('chrome').build();
        await driver.get('https://coffee-cart.app/');
    });

    afterEach(async () => {
        // This handles the cleanup automatically
        if (driver) {
            await driver.quit();
        }
    });

    test('should reset the payment form after a successful submission', async () => {
        // Click Checkout
        const checkoutBtn = await driver.wait(
            until.elementLocated(By.css('[data-test="checkout"]')),
            10000
        );
        await driver.wait(until.elementIsVisible(checkoutBtn), 10000);
        await checkoutBtn.click();

        //Wait for modal to be visible
        const modal = await driver.wait(
            until.elementLocated(By.css('.modal-content')),
            10000
        );
        await driver.wait(until.elementIsVisible(modal), 10000);

        //Fill inputs
        await driver.findElement(By.id('name')).sendKeys(user.name);
        await driver.findElement(By.id('email')).sendKeys(user.email);

        //Submit
        const submitBtn = await driver.findElement(By.id('submit-payment'));
        await submitBtn.click();

        await driver.wait(until.elementIsNotVisible(modal), 10000);

        // Wait for success snackbar
        const snackbar = await driver.wait(
            until.elementLocated(By.css('.snackbar.success')),
            10000
        );
        await driver.wait(until.elementIsVisible(snackbar), 10000);

        //NEED TO WAIT FOR SNACKBAR TO DISAPPEAR BEFORE REOPENING FORM
        await driver.wait(until.elementIsNotVisible(snackbar), 10000);

        // --- Verifiying if the form has reset ---

        // 7. Reopen form
        const checkoutBtn2 = await driver.wait(
            until.elementLocated(By.css('[data-test="checkout"]')),
            10000
        );
        await driver.wait(until.elementIsVisible(checkoutBtn2), 10000);
        await checkoutBtn2.click();

        //Waiting for modal to reappear
        const modalReopened = await driver.wait(
            until.elementLocated(By.css('.modal-content')),
            10000
        );
        await driver.wait(until.elementIsVisible(modalReopened), 10000);

        //Form is clear
        const nameValue = await driver.findElement(By.id('name')).getAttribute('value');
        const emailValue = await driver.findElement(By.id('email')).getAttribute('value');

        assert.strictEqual(nameValue, '', 'Name field was not cleared');
        assert.strictEqual(emailValue, '', 'Email field was not cleared');

    });
});