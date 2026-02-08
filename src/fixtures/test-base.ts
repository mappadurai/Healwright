import { test as base } from '@playwright/test';
import { BasePage } from '../pages/BasePage';
import logger from '../utils/Logger';

// Declare the types of your fixtures.
type MyFixtures = {
    basePage: BasePage;
};

// Extend base test by providing "basePage".
export const test = base.extend<MyFixtures>({
    basePage: async ({ page }, use) => {
        logger.info('Test Setup: Initializing BasePage');
        const basePage = new BasePage(page);
        await use(basePage);
        logger.info('Test Teardown');
    },
});

export { expect } from '@playwright/test';
