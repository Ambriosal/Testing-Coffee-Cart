// tests/selenium/config/selenium.config.ts

import { Builder, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import firefox from 'selenium-webdriver/firefox';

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

  switch (config.browser) {
    case 'chrome':
      const chromeOptions = new chrome.Options();
      if (config.headless) {
        chromeOptions.addArguments('--headless=new');
      }
      chromeOptions.addArguments('--no-sandbox');
      chromeOptions.addArguments('--disable-dev-shm-usage');
      chromeOptions.addArguments('--window-size=1280,720');
      
      driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(chromeOptions)
        .build();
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
}

export async function quitDriver(driver: WebDriver): Promise<void> {
  if (driver) {
    await driver.quit();
  }
}