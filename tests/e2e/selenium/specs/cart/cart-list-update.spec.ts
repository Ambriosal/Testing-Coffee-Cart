import { createDriver, quitDriver, config } from "../../config/selenium.config";
import { By, until, WebDriver } from "selenium-webdriver";
import { expect } from 'chai';

describe("Coffee cart - Cart List Update", function() {
    this.timeout(30000);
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

    it('verifies cart list is updated immediately after adding an item', async function() {
        // Precondition: Ensure at least one item is already in cart
        // Wait for the page to load and coffee list to appear
        await driver.wait(until.elementsLocated(By.css('.cup')), 10000);
        
        // Add first item to cart (precondition)
        const firstCup = await driver.findElement(By.css('.cup'));
        await firstCup.click();
        
        // Wait for cart to update
        await driver.wait(until.elementLocated(By.css('.pay')), 5000);
        
        // Get the initial total
        const initialPayButton = await driver.findElement(By.css('.pay'));
        const initialTotalText = await initialPayButton.getText();
        const initialPriceMatch = initialTotalText.match(/\$[\d.]+/);
        const initialTotal = initialPriceMatch ? parseFloat(initialPriceMatch[0].replace('$', '')) : 0;
        
        // Test Step 1: Click on a mug to add another item
        // Wait a moment for the page to be ready
        await driver.sleep(500);
        
        // Click on the second coffee cup (or first one again to add quantity)
        const cups = await driver.findElements(By.css('.cup'));
        if (cups.length > 1) {
            // Click second cup to add a different item
            await cups[1].click();
        } else {
            // If only one cup, click it again to increase quantity
            await firstCup.click();
        }
        
        // Wait for cart to update
        await driver.sleep(1000);
        
        // Test Step 2: Click on cart icon to navigate to cart page
        const cartLink = await driver.findElement(By.css('a[aria-label="Cart page"]'));
        await cartLink.click();
        
        // Wait for cart page to load
        await driver.wait(until.urlContains('/cart'), 5000);
        await driver.wait(until.elementsLocated(By.css('.list-item')), 5000);
        
        // Test Step 3: Verify cart contents are updated with the new item
        // Wait for cart items to be visible
        await driver.wait(until.elementsLocated(By.css('li.list-item')), 5000);
        
        // Get all list items and filter out the header
        const allListItems = await driver.findElements(By.css('ul > li'));
        let firstCartItem = null;
        let itemName = '';
        
        // Debug: Log all items found
        console.log(`Found ${allListItems.length} list items`);
        
        // Find the first actual cart item (not the header)
        for (let i = 0; i < allListItems.length; i++) {
            try {
                const item = allListItems[i];
                const classList = await item.getAttribute('class');
                console.log(`Item ${i} classes: ${classList}`);
                
                // Skip header row
                if (classList && classList.includes('list-header')) {
                    console.log(`Skipping item ${i} - it's a header`);
                    continue;
                }
                // This should be a cart item
                if (classList && classList.includes('list-item')) {
                    // Get the first div which contains the item name
                    const firstDiv = await item.findElement(By.css('div:first-child'));
                    const text = (await firstDiv.getText()).trim();
                    console.log(`Item ${i} first div text: "${text}"`);
                    // Make sure it's not empty and not header text
                    if (text && text !== 'Item' && text !== 'Unit' && text !== 'Total') {
                        firstCartItem = item;
                        itemName = text;
                        console.log(`Found cart item with name: "${itemName}"`);
                        break;
                    }
                }
            } catch (e: any) {
                console.log(`Error processing item ${i}:`, e?.message || e);
                continue;
            }
        }
        
        expect(firstCartItem !== null, 'Should find at least one cart item').to.be.true;
        expect(itemName.length > 0, 'Item name should be displayed').to.be.true;
        
        // Expected Result: Total amount in cart should reflect price of the mug/drink clicked
        const payButton = await driver.findElement(By.css('.pay'));
        const totalText = await payButton.getText();
        const priceMatch = totalText.match(/\$[\d.]+/);
        const finalTotal = priceMatch ? parseFloat(priceMatch[0].replace('$', '')) : 0;
        
        // Verify total has increased (should be greater than initial total)
        expect(finalTotal).to.be.greaterThan(initialTotal, 
            `Cart total ($${finalTotal.toFixed(2)}) should be greater than initial total ($${initialTotal.toFixed(2)})`);
        
        // Verify total is displayed correctly
        expect(finalTotal).to.be.greaterThan(0, 'Cart total should be greater than zero');
    });
});

