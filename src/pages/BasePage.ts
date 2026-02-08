import { Page, test, Locator } from '@playwright/test';
import logger from '../utils/Logger';
import aiService from '../utils/AIService';

export class BasePage {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Navigates to a URL.
     */
    async navigate(url: string) {
        await test.step(`Navigate to ${url}`, async () => {
            logger.info(`Navigating to: ${url}`);
            await this.page.goto(url);
        });
    }

    /**
     * Centralized Self-Healing Wrapper.
     * executing an action, and if it fails, attempts to heal the selector and retry.
     * 
     * @param actionCallback - Function that takes a selector and performs the Playwright action.
     * @param selector - The primary selector.
     * @param name - Human readable name for logging.
     */
    private async retryWithHealing(
        actionCallback: (selector: string) => Promise<any>,
        selector: string,
        name: string
    ) {
        try {
            logger.info(`Attempting interaction: ${selector} (${name})`);
            // Attempt 1: Primary Selector (Short timeout to fail fast)
            // We need to ensure the actionCallback uses a timeout if possible, 
            // but for simplicity, we assume the caller handles or we trust default fast failure if configured.
            // *Correction*: We can't easily pass timeout into a generic callback unless we define a stricter signature.
            // Ideally, we pass the locator, but healing needs the *string* selector to find alternatives.

            await actionCallback(selector);

        } catch (error) {
            logger.warn(`Primary selector failed for ${name}: ${selector}. Initiating Self-Healing...`);
            const healedSelector = await this.healSelector(selector, name);

            if (healedSelector) {
                logger.info(`Self-Healing successful! ${name} healed with: ${healedSelector}`);
                // Attempt 2: Healed Selector
                await actionCallback(healedSelector);
            } else {
                logger.error(`Self-Healing failed for ${name}.`);
                throw error;
            }
        }
    }

    /**
     * Smart Click
     */
    async smartClick(selector: string, name: string = 'Element') {
        await test.step(`Click ${name}`, async () => {
            await this.retryWithHealing(
                async (sel) => await this.page.click(sel, { timeout: 2000 }),
                selector,
                name
            );
        });
    }

    /**
     * Smart Fill
     */
    async smartFill(selector: string, value: string, name: string = 'Input') {
        await test.step(`Fill ${name} with ${value}`, async () => {
            await this.retryWithHealing(
                async (sel) => await this.page.fill(sel, value, { timeout: 2000 }),
                selector,
                name
            );
        });
    }

    /**
     * Smart Select Option
     */
    async smartSelectOption(selector: string, value: string, name: string = 'Dropdown') {
        await test.step(`Select ${value} in ${name}`, async () => {
            await this.retryWithHealing(
                async (sel) => await this.page.selectOption(sel, value, { timeout: 2000 }),
                selector,
                name
            );
        });
    }

    /**
     * Smart Check
     */
    async smartCheck(selector: string, name: string = 'Checkbox') {
        await test.step(`Check ${name}`, async () => {
            await this.retryWithHealing(
                async (sel) => await this.page.check(sel, { timeout: 2000 }),
                selector,
                name
            );
        });
    }

    /**
    * Smart Uncheck
    */
    async smartUncheck(selector: string, name: string = 'Checkbox') {
        await test.step(`Uncheck ${name}`, async () => {
            await this.retryWithHealing(
                async (sel) => await this.page.uncheck(sel, { timeout: 2000 }),
                selector,
                name
            );
        });
    }


    /**
     * Heuristic logic to find a fallback selector.
     */
    private async healSelector(failedSelector: string, name: string = 'Element'): Promise<string | null> {
        logger.info(`Initiating healing logic for "${name}" using selector: ${failedSelector}`);
        // 1. Try to recover if it looks like an ID selector
        if (failedSelector.startsWith('#')) {
            const id = failedSelector.substring(1);
            // Try searching for partial ID match
            const elements = await this.page.locator(`[id*="${id}"]`).all();
            if (elements.length > 0) {
                const potentialMatch = elements[0];
                if (await potentialMatch.isVisible()) {
                    logger.info(`Healed using partial ID match: [id*="${id}"]`);
                    return `[id*="${id}"]`;
                }
            }
        }

        // 2. Fallback: Text content matching
        if (failedSelector.includes('text=')) {
            const textPart = failedSelector.split('text=')[1];
            const cleanText = textPart.replace(/^['"]|['"]$/g, '');
            const newSelector = `text=${cleanText}`;
            if (await this.page.locator(newSelector).count() > 0) {
                return newSelector;
            }
        }

        // 3. Fallback: AI-Based Healing
        try {
            // Capture a simplified snapshot of the body to send to AI
            // Limit the length to avoid token limits if necessary, though 3.5 Sonnet has a large window.
            const htmlSnapshot = await this.page.evaluate(() => document.body.outerHTML);

            // Just take the first 50000 chars to be safe/fast, or sanitize/minify if needed
            const truncatedSnapshot = htmlSnapshot.substring(0, 50000);

            logger.info(`Requesting AI Healing for "${name}"...`);
            const aiHealedSelector = await aiService.healSelector(failedSelector, truncatedSnapshot, name);

            if (aiHealedSelector) {
                if (await this.page.locator(aiHealedSelector).count() > 0) {
                    return aiHealedSelector;
                } else {
                    logger.warn(`AI suggested selector '${aiHealedSelector}' but it was not found on page.`);
                }
            }
        } catch (e) {
            logger.error(`AI Healing attempt failed in BasePage: ${e}`);
        }

        return null;
    }
}
