import { createDriver, quitDriver, config } from "../../config/selenium.config";
import { By, until, WebDriver } from "selenium-webdriver";
import { expect } from 'chai';

describe("Coffee cart - Cart Multiple Items", function() {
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

    it('verifies adding multiple different drinks displays each as a separate item in the cart', async function() {
        // Precondition: Ensure web application is launched, item added to cart, and menu is open
        // Wait for the page to load and coffee list to appear
        await driver.wait(until.elementsLocated(By.css('.cup')), 10000);
        
        // Add first item to cart (precondition)
        const cups = await driver.findElements(By.css('.cup'));
        expect(cups.length, 'Should have at least one coffee cup available').to.be.greaterThan(0);
        
        const firstCup = cups[0];
        await firstCup.click();
        
        // Wait for cart to update
        await driver.wait(until.elementLocated(By.css('.pay')), 5000);
        
        // Test Step 1: Select variety of drinks from menu
        // Add 2-3 different drinks (depending on how many are available)
        const drinksToAdd = Math.min(3, cups.length); // Add up to 3 different drinks
        const addedDrinkIndices: number[] = [0]; // First drink already added
        
        for (let i = 1; i < drinksToAdd; i++) {
            if (i < cups.length) {
                await driver.sleep(500); // Small delay between clicks
                await cups[i].click();
                addedDrinkIndices.push(i);
                await driver.sleep(500); // Wait for cart to update
            }
        }
        
        // Test Step 2: Click on cart icon
        const cartLink = await driver.findElement(By.css('a[aria-label="Cart page"]'));
        await cartLink.click();
        
        // Wait for cart page to load
        await driver.wait(until.urlContains('/cart'), 5000);
        await driver.wait(until.elementsLocated(By.css('li.list-item')), 5000);
        
        // Test Step 3: Observe name, price and quantity of selected drink(s)
        // Get all cart items (excluding header)
        const allListItems = await driver.findElements(By.css('ul > li'));
        const cartItems: any[] = [];
        
        // Find all actual cart items (not the header)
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
                        cartItems.push(item);
                    }
                }
            } catch (e: any) {
                continue;
            }
        }
        
        // Expected Results: Cart shows the correct name, price and quantity of the selected drink(s)
        // Verify that we have the expected number of separate items (one for each different drink)
        expect(cartItems.length, 
            `Should have ${drinksToAdd} separate cart items (one for each different drink)`).to.equal(drinksToAdd);
        
        // Test Step 4: Compare displayed name, price and quantity of selected drink(s) to oracle
        const cartItemDetails: Array<{name: string, unitPrice: number, quantity: number, total: number}> = [];
        
        for (const cartItem of cartItems) {
            // Extract item details from cart
            const itemDivs = await cartItem.findElements(By.xpath('./div'));
            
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
            
            cartItemDetails.push({
                name: displayedName,
                unitPrice: displayedUnitPrice,
                quantity: displayedQuantity,
                total: displayedTotal
            });
        }
        
        // Verify each item
        for (const itemDetail of cartItemDetails) {
            // Verify name is not empty and exists in oracle
            expect(itemDetail.name.length > 0, 'Item name should be displayed').to.be.true;
            expect(itemDetail.name !== 'Item', 'Should not be header text').to.be.true;
            expect(coffeePrices.hasOwnProperty(itemDetail.name), 
                `Coffee name "${itemDetail.name}" should exist in coffee list`).to.be.true;
            
            // Get expected price from oracle
            const oraclePrice = coffeePrices[itemDetail.name];
            
            // Verify unit price matches oracle
            expect(itemDetail.unitPrice, 
                `Unit price should match oracle price for ${itemDetail.name}`).to.equal(oraclePrice);
            
            // Verify quantity is 1 for each different drink (they should be separate items)
            expect(itemDetail.quantity, 
                `Quantity should be 1 for ${itemDetail.name} (each different drink is a separate item)`).to.equal(1);
            
            // Verify total price is correct (unit price * quantity)
            const expectedTotal = oraclePrice * itemDetail.quantity;
            expect(itemDetail.total, 
                `Total price should be ${expectedTotal} (${oraclePrice} * ${itemDetail.quantity}) for ${itemDetail.name}`).to.equal(expectedTotal);
        }
        
        // Verify that all items are different (no duplicates)
        const itemNames = cartItemDetails.map(item => item.name);
        const uniqueNames = new Set(itemNames);
        expect(uniqueNames.size, 
            `All items should be different drinks, but found ${itemNames.length - uniqueNames.size} duplicate(s)`).to.equal(itemNames.length);
        
        // Log verification results
        console.log(`Verified ${cartItemDetails.length} separate cart items:`);
        cartItemDetails.forEach((item, index) => {
            console.log(`  Item ${index + 1}: ${item.name} - $${item.unitPrice} x ${item.quantity} = $${item.total}`);
        });
    });
});

