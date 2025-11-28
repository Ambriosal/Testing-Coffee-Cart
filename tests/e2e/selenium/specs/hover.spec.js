const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');

(async function mugHoverTest() {
    let driver = await new Builder().forBrowser('chrome').build();

    try {
        await driver.get('https://coffee-cart.app/');

        // Element to be found
        let mugParent = await driver.findElement(By.css('[data-cy="Espresso"]'));

        const actions = driver.actions({ async: true });

        // Move mouse to the element 
        await actions.move({ origin: mugParent }).perform();

        //Checking CSS States

        // Check Highlight (Border Color)
        let borderColor = await mugParent.getCssValue('border-color');
        console.log('Border Color found:', borderColor);
        assert.ok(borderColor.includes('218, 165, 32') || borderColor.includes('goldenrod'));

        // Check Tilt (Transform)
        let cupContainer = await mugParent.findElement(By.xpath('./..'));

        let transformValue = await cupContainer.getCssValue('transform');
        console.log('Transform found:', transformValue);

        // Assert it is not 'none'
        assert.notStrictEqual(transformValue, 'none');
        assert.ok(transformValue.includes('matrix'));

        // 5. Move Mouse Away
        let body = await driver.findElement(By.css('body'));
        await actions.move({ origin: body }).perform();

        // Check that it reverted
        let resetTransform = await cupContainer.getCssValue('transform');
        assert.strictEqual(resetTransform, 'none', 'Mug did not reset position!');

        console.log('Test PASSED: Mug highlighted and tilted correctly.');

    } catch (error) {
        console.error('Test FAIL:', error);
    } finally {
        // Need to quit the driver manually
        await driver.quit();
    }
})();