import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'https://coffee-cart.app/', // UPDATE to your app's URL
    specPattern: 'e2e/cypress/e2e/**/*.cy.{js,ts}',
    supportFile: 'e2e/cypress/support/e2e.ts',
    fixturesFolder: 'e2e/cypress/fixtures',
    videosFolder: 'e2e/cypress/videos',
    screenshotsFolder: 'e2e/cypress/screenshots',
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10000,
    video: false, // Turn off to speed up tests initially
  },
})