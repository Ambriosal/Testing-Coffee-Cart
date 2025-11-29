/// <reference types="cypress" />

describe('Cart Total Calculation', () => {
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

    it('should display correct total sum of all individual item prices in cart', () => {
        // Precondition: Ensure web application is launched
        cy.visit('/')

        // Wait for the page to load and coffee list to appear
        cy.get('.cup').should('be.visible')

        // Precondition: An item should be added to cart prior to testing
        cy.get('.cup').first().click()

        // Wait for cart to update
        cy.get('.pay').should('be.visible')

        // Test Step 1: Select a variety of drinks from menu
        // Get all available cups and add multiple different items
        cy.get('.cup').then(($cups) => {
            const totalCups = $cups.length
            const itemsToAdd = Math.min(4, totalCups) // Add up to 4 different items (including the first one)
            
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

            // Test Step 3: Observe total price of selected drink(s) in cart
            // Calculate expected total from individual item prices
            let expectedTotal = 0
            const itemDetails: Array<{ name: string; unitPrice: number; quantity: number; itemTotal: number }> = []

            // Get all cart items and calculate expected total
            cy.get('.list ul:not(.cart-preview) > li.list-item').then(($items) => {
                const actualCartItems = $items.filter((_index: number, el: any) => {
                    const $el = Cypress.$(el)
                    // Get first div text to verify it's not header text
                    const firstDivText = $el.find('div').first().text().trim()
                    const isHeaderText = firstDivText === 'Item' || firstDivText === 'Unit' || firstDivText === 'Total'
                    // Must have list-item class and not be header text
                    return $el.hasClass('list-item') && !isHeaderText && firstDivText.length > 0
                })

                // Process each cart item to extract details and calculate totals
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

                    // Verify the name exists in our oracle (coffee list)
                    expect(coffeePrices).to.have.property(displayedName)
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

                    // Third div (index 2) contains total price for this item
                    const totalText = $divs.eq(2).text().trim()
                    const totalMatch = totalText.match(/\$([\d.]+)/)
                    const displayedItemTotal = totalMatch ? parseFloat(totalMatch[1]) : 0

                    // Verify unit price matches oracle
                    expect(displayedUnitPrice, 
                        `Unit price should match oracle price for ${displayedName}`).to.equal(oraclePrice)

                    // Verify item total is correct (unit price * quantity)
                    const expectedItemTotal = oraclePrice * displayedQuantity
                    expect(displayedItemTotal, 
                        `Item total should be ${expectedItemTotal} (${oraclePrice} * ${displayedQuantity}) for ${displayedName}`).to.equal(expectedItemTotal)

                    // Accumulate expected total
                    expectedTotal += expectedItemTotal

                    // Store item details for logging
                    itemDetails.push({
                        name: displayedName,
                        unitPrice: displayedUnitPrice,
                        quantity: displayedQuantity,
                        itemTotal: displayedItemTotal
                    })

                    cy.log(`Item ${_index + 1}: ${displayedName}`)
                    cy.log(`  Unit Price: $${displayedUnitPrice} x Quantity: ${displayedQuantity} = $${displayedItemTotal}`)
                })

                // Test Step 4: Compare the displayed total price of selected drink(s) to oracle
                // Expected Results: Cart displays the correct total price of selected drink(s)
                cy.get('.pay').then(($payButton) => {
                    const totalText = $payButton.text()
                    const totalMatch = totalText.match(/\$([\d.]+)/)
                    const displayedCartTotal = totalMatch ? parseFloat(totalMatch[1]) : 0

                    // Verify the displayed cart total matches the sum of all individual item totals
                    expect(displayedCartTotal, 
                        `Cart total should be $${expectedTotal.toFixed(2)} (sum of all individual item prices)`).to.equal(expectedTotal)

                    // Log detailed breakdown
                    cy.log(`Cart Total Calculation Verification:`)
                    cy.log(`  Number of items: ${itemDetails.length}`)
                    itemDetails.forEach((item, index) => {
                        cy.log(`  ${index + 1}. ${item.name}: $${item.unitPrice.toFixed(2)} x ${item.quantity} = $${item.itemTotal.toFixed(2)}`)
                    })
                    cy.log(`  Sum of individual item totals: $${expectedTotal.toFixed(2)}`)
                    cy.log(`  Displayed cart total: $${displayedCartTotal.toFixed(2)}`)
                    cy.log(`  ✓ Total calculation is correct`)
                })
            })
        })
    })
})

