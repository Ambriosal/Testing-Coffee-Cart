/// <reference types="cypress" />

describe('Cart Quantity Increment', () => {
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

    it('should increase quantity instead of creating duplicate entries when adding same drink multiple times', () => {
        // Precondition: Ensure web application is launched
        cy.visit('/')

        // Wait for the page to load and coffee list to appear
        cy.get('.cup').should('be.visible')

        // Precondition: An item should be added to cart prior to testing
        cy.get('.cup').first().click()

        // Wait for cart to update
        cy.get('.pay').should('be.visible')

        // Get the initial total
        cy.get('.pay').then(($payButton) => {
            const initialTotalText = $payButton.text()
            const initialPriceMatch = initialTotalText.match(/\$([\d.]+)/)
            const initialTotal = initialPriceMatch ? parseFloat(initialPriceMatch[1]) : 0

            // Test Step 1: Click on a drink from the menu that is already present in cart
            cy.get('.cup').first().click() // Click the same cup again

            // Wait for cart to update
            cy.wait(1000)

            // Test Step 2: Click on cart icon
            cy.get('a[aria-label="Cart page"]').click()

            // Wait for cart page to load
            cy.url().should('include', '/cart')
            cy.get('.list ul:not(.cart-preview) > li.list-item').should('be.visible')

            // Test Step 3: Observe quantity of selected drink(s)
            // Verify there's only ONE cart item (not duplicate entries)
            // Target only the CartPage's list (not the Pay component's cart-preview)
            cy.get('.list ul:not(.cart-preview) > li').then(($items) => {
                const actualCartItems = $items.filter((_index: number, el: any) => {
                    const $el = Cypress.$(el)
                    // Get first div text to verify it's not header text
                    const firstDivText = $el.find('div').first().text().trim()
                    const isHeaderText = firstDivText === 'Item' || firstDivText === 'Unit' || firstDivText === 'Total'
                    // Must have list-item class and not be header text
                    return $el.hasClass('list-item') && !isHeaderText && firstDivText.length > 0
                })
                expect(actualCartItems.length, 'Should have only 1 cart item entry (not duplicates)').to.equal(1)
            })

            // Get the cart item details (from main cart list, not Pay component's preview)
            cy.get('.list ul:not(.cart-preview) > li.list-item').first().then(($item) => {
                // Get all direct child divs from the list item
                const $divs = $item.children('div')

                // First div contains the item name
                const $nameDiv = $divs.eq(0)
                const $clone = $nameDiv.clone()
                $clone.find('*').remove() // Remove all nested elements
                const itemName = $clone.text().trim() || $nameDiv.text().split('\n')[0].trim()
                
                // Remove any "x N" pattern that might be included
                const cleanName = itemName.replace(/\s*x\s*\d+.*$/i, '').trim()
                const displayedName = cleanName || itemName

                // Verify name is not empty and not header text
                expect(displayedName.length).to.be.greaterThan(0, 'Item name should be displayed')
                expect(displayedName).to.not.equal('Item', 'Should not be header text')

                // Verify the name exists in our oracle (coffee list)
                expect(coffeePrices).to.have.property(displayedName)
                expect(coffeePrices[displayedName], 
                    `Coffee name "${displayedName}" should exist in coffee list`).to.be.a('number')

                // Get expected price from oracle
                const oraclePrice = coffeePrices[displayedName]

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

                // Extract unit price and quantity from "$X.XX x N" format
                const unitMatch = unitText.match(/\$([\d.]+)\s*x\s*(\d+)/)
                const displayedUnitPrice = unitMatch ? parseFloat(unitMatch[1]) : 0
                const displayedQuantity = unitMatch ? parseInt(unitMatch[2]) : 0

                // Third div (index 2) contains total price
                const totalText = $divs.eq(2).text().trim()
                const totalMatch = totalText.match(/\$([\d.]+)/)
                const displayedTotal = totalMatch ? parseFloat(totalMatch[1]) : 0

                // Test Step 4: Compare displayed name, price and quantity to oracle
                // Expected Results: Cart shows the correct quantity of the selected drink(s) of the same type
                // Verify quantity is 2 (since we added the same item twice)
                const expectedQuantity = 2
                expect(displayedQuantity, 
                    `Quantity should be ${expectedQuantity} (same item added twice)`).to.equal(expectedQuantity)

                // Verify unit price matches oracle
                expect(displayedUnitPrice, 
                    `Unit price should match oracle price for ${displayedName}`).to.equal(oraclePrice)

                // Verify total price is correct (unit price * quantity)
                const expectedTotal = oraclePrice * expectedQuantity
                expect(displayedTotal, 
                    `Total price should be ${expectedTotal} (${oraclePrice} * ${expectedQuantity})`).to.equal(expectedTotal)

                // Verify the total increased from initial (should be double)
                const expectedNewTotal = initialTotal * 2
                expect(displayedTotal, 
                    `Total should be double the initial total (${initialTotal} * 2 = ${expectedNewTotal})`).to.equal(expectedNewTotal)

                cy.log(`Verified quantity increment:`)
                cy.log(`  Item: ${displayedName}`)
                cy.log(`  Quantity: ${displayedQuantity} (expected: ${expectedQuantity})`)
                cy.log(`  Unit Price: $${displayedUnitPrice} (expected: $${oraclePrice})`)
                cy.log(`  Total: $${displayedTotal} (expected: $${expectedTotal})`)
                cy.log(`  Cart Items Count: 1 (expected: 1 - no duplicates)`)
            })
        })
    })
})

