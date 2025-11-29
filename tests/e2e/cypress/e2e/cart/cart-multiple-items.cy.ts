/// <reference types="cypress" />

describe('Cart Multiple Items', () => {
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

    it('should display multiple different drinks as separate items in cart', () => {
        // Precondition: Ensure web application is launched
        cy.visit('/')

        // Wait for the page to load and coffee list to appear
        cy.get('.cup').should('be.visible')

        // Precondition: An item should be added to cart prior to testing
        cy.get('.cup').first().click()

        // Wait for cart to update
        cy.get('.pay').should('be.visible')

        // Test Step 1: Select variety of drinks from menu
        // Get all available cups and add 2-3 different items
        cy.get('.cup').then(($cups) => {
            const totalCups = $cups.length
            const itemsToAdd = Math.min(3, totalCups) // Add up to 3 different items (including the first one)
            
            cy.log(`Adding ${itemsToAdd} different items to cart`)

            // Add additional different items (skip the first one as it's already added)
            for (let i = 1; i < itemsToAdd; i++) {
                cy.get('.cup').eq(i).click()
                cy.wait(500) // Small wait between clicks
            }

            // Test Step 2: Click on cart icon
            cy.get('a[aria-label="Cart page"]').click()

            // Wait for cart page to load
            cy.url().should('include', '/cart')
            cy.get('.list ul:not(.cart-preview) > li.list-item').should('be.visible')

            // Test Step 3: Observe name, price and quantity of selected drink(s)
            // Verify all items are displayed as separate entries
            cy.get('.list ul:not(.cart-preview) > li.list-item').then(($items) => {
                const actualCartItems = $items.filter((_index: number, el: any) => {
                    const $el = Cypress.$(el)
                    // Get first div text to verify it's not header text
                    const firstDivText = $el.find('div').first().text().trim()
                    const isHeaderText = firstDivText === 'Item' || firstDivText === 'Unit' || firstDivText === 'Total'
                    // Must have list-item class and not be header text
                    return $el.hasClass('list-item') && !isHeaderText && firstDivText.length > 0
                })

                // Verify we have the expected number of separate items
                expect(actualCartItems.length, 
                    `Should have ${itemsToAdd} separate cart items (one for each different drink)`).to.equal(itemsToAdd)

                // Test Step 4: Compare displayed name, price and quantity of selected drink(s) to oracle
                const itemNames: string[] = []
                let totalExpectedPrice = 0

                // Verify each cart item
                actualCartItems.each((_index: number, el: any) => {
                    const $item = Cypress.$(el)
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

                    // Verify this is a unique item (not a duplicate)
                    expect(itemNames).to.not.include(displayedName, 
                        `Item "${displayedName}" should appear only once (each drink should be a separate entry)`)
                    itemNames.push(displayedName)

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

                    // Verify unit price matches oracle
                    expect(displayedUnitPrice, 
                        `Unit price should match oracle price for ${displayedName}`).to.equal(oraclePrice)

                    // Verify quantity is 1 for each different item
                    expect(displayedQuantity, 
                        `Quantity should be 1 for ${displayedName} (each different drink should have quantity 1)`).to.equal(1)

                    // Verify total price is correct (unit price * quantity)
                    const expectedTotal = oraclePrice * displayedQuantity
                    expect(displayedTotal, 
                        `Total price should be ${expectedTotal} (${oraclePrice} * ${displayedQuantity}) for ${displayedName}`).to.equal(expectedTotal)

                    // Accumulate expected total
                    totalExpectedPrice += expectedTotal

                    cy.log(`Verified cart item ${_index + 1}:`)
                    cy.log(`  Name: ${displayedName}`)
                    cy.log(`  Unit Price: $${displayedUnitPrice} (expected: $${oraclePrice})`)
                    cy.log(`  Quantity: ${displayedQuantity} (expected: 1)`)
                    cy.log(`  Total: $${displayedTotal} (expected: $${expectedTotal})`)
                })

                // Expected Results: Cart shows the correct name, price and quantity of the selected drink(s)
                // Verify the overall cart total matches the sum of all items
                cy.get('.pay').then(($payButton) => {
                    const totalText = $payButton.text()
                    const totalMatch = totalText.match(/\$([\d.]+)/)
                    const displayedCartTotal = totalMatch ? parseFloat(totalMatch[1]) : 0

                    expect(displayedCartTotal, 
                        `Cart total should be $${totalExpectedPrice.toFixed(2)} (sum of all ${itemsToAdd} items)`).to.equal(totalExpectedPrice)

                    cy.log(`Cart Summary:`)
                    cy.log(`  Total Items: ${itemsToAdd} (each as separate entry)`)
                    cy.log(`  Items: ${itemNames.join(', ')}`)
                    cy.log(`  Cart Total: $${displayedCartTotal} (expected: $${totalExpectedPrice.toFixed(2)})`)
                })
            })
        })
    })
})

