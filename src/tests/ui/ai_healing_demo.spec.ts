import { test } from '../../fixtures/test-base';
import path from 'path';

test.describe('AI Self-Healing Demonstration', () => {

    test('should use AI to find a complex element', async ({ basePage }) => {
        const filePath = path.resolve(__dirname, '../../data/healing-demo.html');
        await basePage.navigate(`file://${filePath}`);

        // Scenario: 
        // We want to click the "Confirm Action" button.
        // It is defined in HTML as a <span> with a random ID: <span id="random-id-gen-999">Confirm Action</span>.
        // BUT our test tries to click '#checkout-confirm-btn'.
        // 1. Partial ID '#checkout-confirm-btn' -> #random-id-gen-999 (NO MATCH)
        // 2. Text 'text=' (NO MATCH, our selector is an ID)
        // 3. AI Service -> Should analyze HTML, see "Confirm Action" is the only button-like element in the area, 
        //    and return its actual ID or a robust selector.

        await basePage.smartClick('#checkout-confirm-btn', 'Checkout Confirm Button');
    });

});
