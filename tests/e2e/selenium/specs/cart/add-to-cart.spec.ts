import { createDriver, quitDriver, config } from "../../config/selenium.config";
import { By, until, WebDriver } from "selenium-webdriver";
import { expect } from 'chai';

describe("Coffee cart - Add to Cart", function() {
    this.timeout(20000);
    let driver: WebDriver;

    before(async function() {
        this.timeout(30000);
        try {
            driver = await createDriver();
            await driver.get(config.baseUrl);
        } catch (error: any) {
            console.error('Failed to create driver or load page:', error.message);
            throw error;
        }
    });

    after(async function() {
        await quitDriver(driver);
    });

    it('adds one coffee to the cart', async function() {
        // Wait for the page to load and coffee list to appear
        await driver.wait(until.elementsLocated(By.css('.cup')), 10000);
        
        // Click the first coffee cup
        const firstCup = await driver.findElement(By.css('.cup'));
        await firstCup.click();
        
        // Wait for the cart total to update
        await driver.wait(until.elementLocated(By.css('.pay')), 5000);
        
        // Get the total from the Pay button (format: "Total: $X.XX")
        const payButton = await driver.findElement(By.css('.pay'));
        const totalText = await payButton.getText();
        
        // Extract the price from "Total: $X.XX" format
        const priceMatch = totalText.match(/\$[\d.]+/);
        const total = priceMatch ? priceMatch[0] : totalText;
        
        // First coffee (Espresso) costs $10.00
        expect(total).to.equal('$10.00');
    });
});