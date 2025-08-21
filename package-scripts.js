module.exports = {
  scripts: {
    // Playwright test scripts
    "test:e2e": "playwright test",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:chrome": "playwright test --project=chromium",
    "test:e2e:firefox": "playwright test --project=firefox",
    "test:e2e:safari": "playwright test --project=webkit",
    "test:e2e:mobile": "playwright test --project='Mobile Chrome'",
    
    // Specific test suites
    "test:auth": "playwright test auth.spec.ts",
    "test:visual": "playwright test visual.spec.ts",
    "test:e2e:basic": "playwright test e2e.spec.ts",
    
    // Report generation
    "test:report": "playwright show-report",
    "test:report:open": "playwright show-report --host=0.0.0.0 --port=8080",
    
    // Installation and setup
    "test:install": "playwright install",
    "test:install:deps": "playwright install-deps",
    
    // CI/CD scripts
    "test:ci": "playwright test --reporter=github",
    "test:ci:chrome": "playwright test --project=chromium --reporter=github",
    
    // Development helpers
    "test:record": "playwright codegen localhost:3000",
    "test:trace": "playwright test --trace=on",
    "test:screenshots": "playwright test --update-snapshots"
  }
};