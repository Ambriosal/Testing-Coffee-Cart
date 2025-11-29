/// <reference types="cypress" />

describe('Cart Item Details', () => {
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

    it('should show correct name, price and quantity of selected drink', () => {
        // Precondition: Ensure web application is launched and item is added to cart
        cy.visit('/')

        // Wait for the page to load and coffee list to appear
        cy.get('.cup').should('be.visible')

        // Precondition: Add first item to cart
        cy.get('.cup').first().click()

        // Wait for cart to update
        cy.get('.pay').should('be.visible')

        // Test Step 1: Click on cart icon
        cy.get('a[aria-label="Cart page"]').click()

        // Wait for cart page to load
        cy.url().should('include', '/cart')
        cy.get('.list ul:not(.cart-preview) > li.list-item').should('be.visible')

        // Test Step 2: Observe name, price and quantity of selected drink(s)
        // Get the first cart item from main cart list (not Pay component's preview)
        cy.get('.list ul:not(.cart-preview) > li.list-item').first().then(($item) => {
            // Get all direct child divs from the list item
            const $divs = $item.children('div')
            
            // First div contains the item name
            const $nameDiv = $divs.eq(0)
            // Get only the direct text content, not from nested elements
            const $clone = $nameDiv.clone()
            $clone.find('*').remove() // Remove all nested elements
            const itemName = $clone.text().trim() || $nameDiv.text().split('\n')[0].trim()
            
            cy.log(`Extracted item name: "${itemName}"`)
            
            // Remove any "x N" pattern that might be included
            const cleanName = itemName.replace(/\s*x\s*\d+.*$/i, '').trim()
            const finalItemName = cleanName || itemName
            
            cy.log(`Cleaned item name: "${finalItemName}"`)

            // Verify name is not empty and not header text
            expect(finalItemName.length).to.be.greaterThan(0, 'Item name should be displayed')
            expect(finalItemName).to.not.equal('Item', 'Should not be header text')

            // Verify the name exists in our oracle (coffee list)
            expect(coffeePrices).to.have.property(finalItemName)
            expect(coffeePrices[finalItemName], 
                `Coffee name "${finalItemName}" should exist in coffee list`).to.be.a('number')

            // Get expected price from oracle
            const oraclePrice = coffeePrices[finalItemName]

            // Second div (index 1) contains unit price and quantity
            const $unitDiv = $divs.eq(1)
            // Get text specifically from span.unit-desc (the div also contains buttons)
            const $span = $unitDiv.find('span.unit-desc')
            let unitText = $span.length > 0 ? $span.text().trim() : ''
            
            // If span not found, try to extract from div text (but filter out button text)
            if (!unitText) {
                const divText = $unitDiv.text().trim()
                // Try to match the pattern in the div text
                const textMatch = divText.match(/\$[\d.]+\s*x\s*\d+/)
                if (textMatch) {
                    unitText = textMatch[0]
                }
            }
            
            cy.log(`Extracted unit text: "${unitText}"`)
            
            // Extract unit price and quantity from "$X.XX x N" format
            const unitMatch = unitText.match(/\$([\d.]+)\s*x\s*(\d+)/)
            const displayedUnitPrice = unitMatch ? parseFloat(unitMatch[1]) : 0
            const displayedQuantity = unitMatch ? parseInt(unitMatch[2]) : 1

            // Test Step 3: Compare displayed name, price and quantity to oracle
            // Verify unit price matches oracle
            expect(displayedUnitPrice, 
                `Unit price should match oracle price for ${finalItemName}`).to.equal(oraclePrice)

            // Verify quantity is correct (should be 1 for first item)
            expect(displayedQuantity, 
                `Quantity should be 1`).to.equal(1)

            // Third div (index 2) contains total price
            const totalText = $divs.eq(2).text().trim()
            const totalMatch = totalText.match(/\$([\d.]+)/)
            const displayedTotal = totalMatch ? parseFloat(totalMatch[1]) : 0

            // Verify total price is correct (unit price * quantity)
            const expectedTotal = oraclePrice * displayedQuantity
            expect(displayedTotal, 
                `Total price should be ${expectedTotal} (${oraclePrice} * ${displayedQuantity})`).to.equal(expectedTotal)

            // Expected Results: Cart shows the correct name, price and quantity
            cy.log(`Verified cart item details:`)
            cy.log(`  Name: ${finalItemName} (expected: valid coffee name)`)
            cy.log(`  Unit Price: $${displayedUnitPrice} (expected: $${oraclePrice})`)
            cy.log(`  Quantity: ${displayedQuantity} (expected: 1)`)
            cy.log(`  Total: $${displayedTotal} (expected: $${expectedTotal})`)
        })
    })
})

