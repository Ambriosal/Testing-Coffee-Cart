import { createDriver, quitDriver, config } from "../../config/selenium.config";
import { By, until, WebDriver } from "selenium-webdriver";
import { expect } from 'chai';

describe("Coffee cart - Cart Quantity Increment", function() {
    this.timeout(30000);
    let driver: WebDriver;

    // Oracle data - expected coffee prices
    const coffeePrices: { [key: string]: number } = {
        'Espresso': 10.00,
        'Espresso Macchiato': 12.00,
        'Cappuccino': 19.00,
        'Mocha': 8.00,
        'Flat White': 18.00,
        'Americano': 7.00,
        'Cafe Latte': 16.00,
        'Espresso Con Panna': 14.00,
        'Cafe Breve': 15.00,
        '(Discounted) Mocha': 4.00
    };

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

    it('verifies adding same drink multiple times increases quantity instead of creating duplicates', async function() {
        // Precondition: Ensure web application is launched and item is added to cart
        // Wait for the page to load and coffee list to appear
        await driver.wait(until.elementsLocated(By.css('.cup')), 10000);
        
        // Add first item to cart (precondition)
        const firstCup = await driver.findElement(By.css('.cup'));
        await firstCup.click();
        
        // Wait for cart to update
        await driver.wait(until.elementLocated(By.css('.pay')), 5000);
        
        // Verify initial cart state - get initial total
        const initialPayButton = await driver.findElement(By.css('.pay'));
        const initialTotalText = await initialPayButton.getText();
        const initialPriceMatch = initialTotalText.match(/\$([\d.]+)/);
        const initialTotal = initialPriceMatch ? parseFloat(initialPriceMatch[1]) : 0;
        
        // Test Step 1: Click on a drink from the menu that is already present in cart
        // Click the same cup again to add another of the same item
        await driver.sleep(500); // Small delay to ensure page is ready
        await firstCup.click();
        
        // Wait for cart to update
        await driver.sleep(1000);
        
        // Test Step 2: Click on cart icon
        const cartLink = await driver.findElement(By.css('a[aria-label="Cart page"]'));
        await cartLink.click();
        
        // Wait for cart page to load
        await driver.wait(until.urlContains('/cart'), 5000);
        await driver.wait(until.elementsLocated(By.css('li.list-item')), 5000);
        
        // Test Step 3: Observe quantity of selected drink(s)
        // Get all cart items (excluding header)
        const allListItems = await driver.findElements(By.css('ul > li'));
        let firstCartItem = null;
        
        // Find the first actual cart item (not the header)
        for (const item of allListItems) {
            try {
                const classList = await item.getAttribute('class');
                if (classList && classList.includes('list-header')) {
                    continue;
                }
                if (classList && classList.includes('list-item')) {
                    // Verify it has content (not empty)
                    const firstDiv = await item.findElement(By.css('div:first-child'));
                    const text = (await firstDiv.getText()).trim();
                    if (text && text !== 'Item' && text !== 'Unit' && text !== 'Total') {
                        firstCartItem = item;
                        break;
                    }
                }
            } catch (e: any) {
                continue;
            }
        }
        
        // Throw error if cart item not found
        if (!firstCartItem) {
            throw new Error('Could not find any cart items. Cart may be empty or items not loaded.');
        }
        
        // Extract item details from cart
        const itemDivs = await firstCartItem.findElements(By.xpath('./div'));
        
        // First div contains the item name
        const nameDiv = itemDivs[0];
        const displayedName = (await nameDiv.getText()).trim();
        
        // Second div contains unit price and quantity (format: "$X.XX x N")
        const unitDiv = itemDivs[1];
        let unitText = '';
        try {
            // Try to get text from span.unit-desc first (more specific)
            const unitDescSpan = await unitDiv.findElement(By.css('span.unit-desc'));
            unitText = (await unitDescSpan.getText()).trim();
        } catch (e) {
            // Fallback to div text
            unitText = (await unitDiv.getText()).trim();
        }
        
        // Extract unit price and quantity from "$X.XX x N" format
        const unitMatch = unitText.match(/\$([\d.]+)\s*x\s*(\d+)/);
        const displayedUnitPrice = unitMatch ? parseFloat(unitMatch[1]) : 0;
        const displayedQuantity = unitMatch ? parseInt(unitMatch[2]) : 0;
        
        // Third div contains total price
        const totalDiv = itemDivs[2];
        const totalText = (await totalDiv.getText()).trim();
        const totalMatch = totalText.match(/\$([\d.]+)/);
        const displayedTotal = totalMatch ? parseFloat(totalMatch[1]) : 0;
        
        // Test Step 4: Compare displayed name, price and quantity to oracle
        // Verify name is not empty and matches expected format
        expect(displayedName.length > 0, 'Item name should be displayed').to.be.true;
        expect(displayedName !== 'Item', 'Should not be header text').to.be.true;
        
        // Verify the name exists in our oracle (coffee list)
        expect(coffeePrices.hasOwnProperty(displayedName), 
            `Coffee name "${displayedName}" should exist in coffee list`).to.be.true;
        
        // Get expected price from oracle
        const oraclePrice = coffeePrices[displayedName];
        
        // Expected Results: Cart shows the correct quantity of the selected drink(s) of the same type
        // Verify quantity is 2 (since we added the same item twice)
        const expectedQuantity = 2;
        expect(displayedQuantity, 
            `Quantity should be ${expectedQuantity} (same item added twice)`).to.equal(expectedQuantity);
        
        // Verify unit price matches oracle
        expect(displayedUnitPrice, 
            `Unit price should match oracle price for ${displayedName}`).to.equal(oraclePrice);
        
        // Verify total price is correct (unit price * quantity)
        const expectedTotal = oraclePrice * expectedQuantity;
        expect(displayedTotal, 
            `Total price should be ${expectedTotal} (${oraclePrice} * ${expectedQuantity})`).to.equal(expectedTotal);
        
        // Verify that there's only ONE cart item (not duplicate entries)
        const allCartItems = await driver.findElements(By.css('li.list-item'));
        const actualCartItemCount = allCartItems.length;
        
        // Filter out header and empty items to get actual cart items
        let validCartItemCount = 0;
        for (const item of allCartItems) {
            try {
                const classList = await item.getAttribute('class');
                if (classList && !classList.includes('list-header')) {
                    const firstDiv = await item.findElement(By.css('div:first-child'));
                    const text = (await firstDiv.getText()).trim();
                    if (text && text !== 'Item' && text !== 'Unit' && text !== 'Total') {
                        validCartItemCount++;
                    }
                }
            } catch (e: any) {
                continue;
            }
        }
        
        expect(validCartItemCount, 
            `Should have only 1 cart item entry (not duplicates), but found ${validCartItemCount}`).to.equal(1);
        
        // Verify the total increased from initial (should be double)
        const expectedNewTotal = initialTotal * 2;
        expect(displayedTotal, 
            `Total should be double the initial total (${initialTotal} * 2 = ${expectedNewTotal})`).to.equal(expectedNewTotal);
        
        console.log(`Verified quantity increment:`);
        console.log(`  Item: ${displayedName}`);
        console.log(`  Quantity: ${displayedQuantity} (expected: ${expectedQuantity})`);
        console.log(`  Unit Price: $${displayedUnitPrice} (expected: $${oraclePrice})`);
        console.log(`  Total: $${displayedTotal} (expected: $${expectedTotal})`);
        console.log(`  Cart Items Count: ${validCartItemCount} (expected: 1 - no duplicates)`);
    });
});

