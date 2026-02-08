import { Anthropic } from '@anthropic-ai/sdk';
import logger from '../Logger';
import { AIProvider } from './AIProvider';

export class AnthropicProvider implements AIProvider {
    private anthropic: Anthropic;

    constructor(apiKey: string) {
        this.anthropic = new Anthropic({ apiKey });
    }

    getName(): string {
        return 'Anthropic Claude';
    }

    async healSelector(failedSelector: string, htmlSnapshot: string, elementName: string): Promise<string | null> {
        try {
            const msg = await this.anthropic.messages.create({
                model: "claude-3-haiku-20240307",
                max_tokens: 1024,
                messages: [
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
                        Example response format: #my-id or .my-class
                        If you cannot find it, return "NOT_FOUND".`
                    }
                ]
            });

            const contentBlock = msg.content[0];
            if (contentBlock.type === 'text') {
                return this.extractSelector(contentBlock.text.trim());
            }
            return null;
        } catch (error) {
            logger.error(`Anthropic Analysis failed: ${error}`);
            return null;
        }
    }

    private extractSelector(text: string): string | null {
        if (text === "NOT_FOUND") return null;

        // Extraction logic
        const codeBlockMatch = text.match(/```(?:css)?\n?([\s\S]*?)\n?```/);
        if (codeBlockMatch) {
            text = codeBlockMatch[1].trim();
        } else {
            const quoteMatch = text.match(/"([^"]+)"/);
            if (quoteMatch && quoteMatch[1].length < 100) {
                text = quoteMatch[1].trim();
            }
        }

        return (text && text.length < 200) ? text : null;
    }
}
