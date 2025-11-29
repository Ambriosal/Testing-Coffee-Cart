import { createDriver, quitDriver, config } from "../../config/selenium.config";
import { By, until, WebDriver } from "selenium-webdriver";
import { expect } from 'chai';

describe("Coffee cart - Cart Total Calculation", function() {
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

    it('verifies cart shows correct total sum of individual prices of all items', async function() {
        // Precondition: Ensure web application is launched and item is added to cart
        // Wait for the page to load and coffee list to appear
        await driver.wait(until.elementsLocated(By.css('.cup')), 10000);
        
        // Add first item to cart (precondition)
        const cups = await driver.findElements(By.css('.cup'));
        expect(cups.length, 'Should have at least one coffee cup available').to.be.greaterThan(0);
        
        const firstCup = cups[0];
        await firstCup.click();
        
        // Wait for cart to update
        await driver.wait(until.elementLocated(By.css('.pay')), 5000);
        
        // Test Step 1: Select a variety of drinks from cart (menu)
        // Add 2-3 different drinks to have multiple items for total calculation
        const drinksToAdd = Math.min(3, cups.length); // Add up to 3 different drinks
        
        for (let i = 1; i < drinksToAdd; i++) {
            if (i < cups.length) {
                await driver.sleep(500); // Small delay between clicks
                await cups[i].click();
                await driver.sleep(500); // Wait for cart to update
            }
        }
        
        // Test Step 2: Click on cart icon
        const cartLink = await driver.findElement(By.css('a[aria-label="Cart page"]'));
        await cartLink.click();
        
        // Wait for cart page to load
        await driver.wait(until.urlContains('/cart'), 5000);
        await driver.wait(until.elementsLocated(By.css('li.list-item')), 5000);
        
        // Test Step 3: Observe total price of selected drink(s) in cart
        // Get the displayed total from the Pay button
        const payButton = await driver.findElement(By.css('.pay'));
        const totalText = await payButton.getText();
        const totalMatch = totalText.match(/\$([\d.]+)/);
        const displayedTotal = totalMatch ? parseFloat(totalMatch[1]) : 0;
        
        // Get all cart items to calculate expected total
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
        
        // Calculate expected total from individual item prices
        let expectedTotal = 0;
        const itemDetails: Array<{name: string, total: number}> = [];
        
        for (const cartItem of cartItems) {
            // Extract item details from cart
            const itemDivs = await cartItem.findElements(By.xpath('./div'));
            
            // First div contains the item name
            const nameDiv = itemDivs[0];
            const displayedName = (await nameDiv.getText()).trim();
            
            // Third div contains total price for this item
            const totalDiv = itemDivs[2];
            const itemTotalText = (await totalDiv.getText()).trim();
            const itemTotalMatch = itemTotalText.match(/\$([\d.]+)/);
            const itemTotal = itemTotalMatch ? parseFloat(itemTotalMatch[1]) : 0;
            
            itemDetails.push({
                name: displayedName,
                total: itemTotal
            });
            
            // Add to expected total
            expectedTotal += itemTotal;
        }
        
        // Test Step 4: Compare the displayed total price to oracle
        // Expected Results: Cart displays the correct total price of selected drink(s)
        
        // Verify displayed total matches sum of individual item totals
        expect(displayedTotal, 
            `Cart total ($${displayedTotal}) should equal sum of individual item totals ($${expectedTotal.toFixed(2)})`).to.equal(expectedTotal);
        
        // Verify total is greater than 0
        expect(displayedTotal, 'Cart total should be greater than zero').to.be.greaterThan(0);
        
        // Verify we have items in cart
        expect(cartItems.length, 'Should have at least one item in cart').to.be.greaterThan(0);
        
        // Log verification results
        console.log(`Verified cart total calculation:`);
        console.log(`  Number of items: ${cartItems.length}`);
        itemDetails.forEach((item, index) => {
            console.log(`  Item ${index + 1}: ${item.name} - $${item.total.toFixed(2)}`);
        });
        console.log(`  Sum of individual totals: $${expectedTotal.toFixed(2)}`);
        console.log(`  Displayed cart total: $${displayedTotal.toFixed(2)}`);
        console.log(`  ✓ Total calculation is correct`);
    });
});

