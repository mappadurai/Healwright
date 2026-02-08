import OpenAI from 'openai';
import logger from '../Logger';
import { AIProvider } from './AIProvider';

export class OpenAIProvider implements AIProvider {
    private openai: OpenAI;

    constructor(apiKey: string) {
        this.openai = new OpenAI({ apiKey });
    }

    getName(): string {
        return 'OpenAI GPT';
    }

    async healSelector(failedSelector: string, htmlSnapshot: string, elementName: string): Promise<string | null> {
        try {
            const response = await this.openai.chat.completions.create({
                model: "gpt-4o-mini", // Cost effective and capable
                messages: [
                    {
                        role: "system",
                        content: "You are a test automation expert. You help find CSS selectors for failed tests."
                    },
                    {
                        role: "user",
                        content: `I am running a Playwright automation test. A selector failed. 
                        
                        Original Selector: "${failedSelector}"
                        Element Description: "${elementName}"
                        
                        Here is a snippet of the page HTML:
                        \`\`\`html
                        ${htmlSnapshot}
                        \`\`\`
                        
                        Please analyze the HTML and find the most likely CSS selector for the element described.
                        Return ONLY the CSS selector string. DO NOT include any explanation, markdown, or text.
                        If you cannot find it, return "NOT_FOUND".`
                    }
                ],
                max_tokens: 100,
            });

            const text = response.choices[0].message.content?.trim() || "";
            return this.extractSelector(text);
        } catch (error) {
            logger.error(`OpenAI Analysis failed: ${error}`);
            return null;
        }
    }

    private extractSelector(text: string): string | null {
        if (text === "NOT_FOUND" || !text) return null;

        // Strip backticks or quotes if the AI added them despite instructions
        const cleaned = text.replace(/```css|```|`/g, '').trim();
        const quoteMatch = cleaned.match(/^"(.+)"$|^'(.+)'$/);
        if (quoteMatch) {
            return (quoteMatch[1] || quoteMatch[2]).trim();
        }

        return (cleaned && cleaned.length < 200) ? cleaned : null;
    }
}
