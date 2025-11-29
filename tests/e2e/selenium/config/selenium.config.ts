// tests/selenium/config/selenium.config.ts

import { Builder, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import firefox from 'selenium-webdriver/firefox';
import { ServiceBuilder } from 'selenium-webdriver/chrome';

// Define browser type as string literal union
export type BrowserType = 'chrome' | 'firefox' | 'safari' | 'edge';

export interface TestConfig {
  baseUrl: string;
  browser: BrowserType;
  headless: boolean;
  timeout: number;
  screenshotOnFailure: boolean;
}

export const config: TestConfig = {
  baseUrl: process.env.BASE_URL || 'https://coffee-cart.app/',
  browser: (process.env.BROWSER as BrowserType) || 'chrome',
  headless: process.env.HEADLESS === 'true',
  timeout: 10000,
  screenshotOnFailure: true,
};

export async function createDriver(): Promise<WebDriver> {
  let driver: WebDriver;

  try {
    switch (config.browser) {
      case 'chrome':
        console.log('Creating Chrome driver...');
        const chromeOptions = new chrome.Options();
        if (config.headless) {
          chromeOptions.addArguments('--headless=new');
        }
        chromeOptions.addArguments('--no-sandbox');
        chromeOptions.addArguments('--disable-dev-shm-usage');
        chromeOptions.addArguments('--window-size=1280,720');
        
        // Use chromedriver from node_modules if available
        let chromeService;
        try {
          const chromedriver = require('chromedriver');
          console.log('Using chromedriver from node_modules:', chromedriver.path);
          chromeService = new ServiceBuilder(chromedriver.path);
        } catch (e) {
          console.log('chromedriver package not found, using default service');
          chromeService = new ServiceBuilder();
        }
        
        console.log('Building Chrome WebDriver...');
        driver = await new Builder()
          .forBrowser('chrome')
          .setChromeOptions(chromeOptions)
          .setChromeService(chromeService)
          .build();
        console.log('Chrome driver created successfully');
        break;

      case 'firefox':
        const firefoxOptions = new firefox.Options();
        if (config.headless) {
          firefoxOptions.addArguments('-headless');
        }
        firefoxOptions.addArguments('--width=1280');
        firefoxOptions.addArguments('--height=720');
        
        driver = await new Builder()
          .forBrowser('firefox')
          .setFirefoxOptions(firefoxOptions)
          .build();
        break;

      case 'safari':
        driver = await new Builder()
          .forBrowser('safari')
          .build();
        break;

      case 'edge':
        driver = await new Builder()
          .forBrowser('MicrosoftEdge')
          .build();
        break;

      default:
        throw new Error(`Unsupported browser: ${config.browser}`);
    }

    // Set implicit wait
    await driver.manage().setTimeouts({ implicit: config.timeout });
    
    return driver;
  } catch (error: any) {
    console.error('Error creating WebDriver:', error);
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name
    });
    throw new Error(`Failed to create ${config.browser} driver: ${error?.message || error}`);
  }
}

export async function quitDriver(driver: WebDriver): Promise<void> {
  if (driver) {
    await driver.quit();
  }
}