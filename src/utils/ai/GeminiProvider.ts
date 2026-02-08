import { GoogleGenerativeAI } from '@google/generative-ai';
import logger from '../Logger';
import { AIProvider } from './AIProvider';

export class GeminiProvider implements AIProvider {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor(apiKey: string) {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    getName(): string {
        return 'Google Gemini';
    }

    async healSelector(failedSelector: string, htmlSnapshot: string, elementName: string): Promise<string | null> {
        try {
            const prompt = `I am running a Playwright automation test. A selector failed. 
                        
            Original Selector: "${failedSelector}"
            Element Description: "${elementName}"
            
            Here is a snippet of the page HTML:
            \`\`\`html
            ${htmlSnapshot}
            \`\`\`
            
            Please analyze the HTML and find the most likely CSS selector for the element described.
            Return ONLY the CSS selector string. DO NOT include any explanation, markdown, or text.
            If you cannot find it, return "NOT_FOUND".`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text().trim();

            return this.extractSelector(text);
        } catch (error) {
            logger.error(`Gemini Analysis failed: ${error}`);
            return null;
        }
    }

    private extractSelector(text: string): string | null {
        if (text === "NOT_FOUND" || !text) return null;

        // Strip backticks or quotes
        const cleaned = text.replace(/```css|```|`/g, '').trim();
        const lines = cleaned.split('\n');
        // Take the first line in case Gemini adds explanation despite instruction
        const firstLine = lines[0].trim();

        const quoteMatch = firstLine.match(/^"(.+)"$|^'(.+)'$/);
        if (quoteMatch) {
            return (quoteMatch[1] || quoteMatch[2]).trim();
        }

        return (firstLine && firstLine.length < 200) ? firstLine : null;
    }
}
