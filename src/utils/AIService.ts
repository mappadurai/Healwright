import logger from './Logger';
import { AIProvider } from './ai/AIProvider';
import { AnthropicProvider } from './ai/AnthropicProvider';
import { OpenAIProvider } from './ai/OpenAIProvider';
import { GeminiProvider } from './ai/GeminiProvider';

export class AIService {
    private provider: AIProvider | null = null;
    private enabled: boolean;

    constructor() {
        this.enabled = process.env.ENABLE_AI_HEALING === 'true';

        if (!this.enabled) {
            return;
        }

        const providerType = (process.env.AI_PROVIDER || 'anthropic').toLowerCase();

        try {
            switch (providerType) {
                case 'anthropic':
                    const anthropicKey = process.env.ANTHROPIC_API_KEY;
                    if (anthropicKey) {
                        this.provider = new AnthropicProvider(anthropicKey);
                    } else {
                        logger.error('ANTHROPIC_API_KEY is missing.');
                    }
                    break;
                case 'openai':
                    const openaiKey = process.env.OPENAI_API_KEY;
                    if (openaiKey && openaiKey !== 'your_openai_key_here') {
                        this.provider = new OpenAIProvider(openaiKey);
                    } else {
                        logger.error('OPENAI_API_KEY is missing or invalid.');
                    }
                    break;
                case 'gemini':
                    const geminiKey = process.env.GEMINI_API_KEY;
                    if (geminiKey && geminiKey !== 'your_gemini_key_here') {
                        this.provider = new GeminiProvider(geminiKey);
                    } else {
                        logger.error('GEMINI_API_KEY is missing or invalid.');
                    }
                    break;
                default:
                    logger.error(`Unsupported AI provider: ${providerType}`);
            }

            if (this.provider) {
                logger.info(`AI Healing Service Initialized (Provider: ${this.provider.getName()})`);
            } else {
                this.enabled = false;
                logger.warn('AI Healing disabled due to configuration issues.');
            }
        } catch (error) {
            logger.error(`Failed to initialize AI Service: ${error}`);
            this.enabled = false;
        }
    }

    async healSelector(failedSelector: string, htmlSnapshot: string, elementName: string): Promise<string | null> {
        if (!this.enabled || !this.provider) {
            return null;
        }

        logger.info(`AI Healing: Running analysis using ${this.provider.getName()} for "${elementName}"...`);
        return await this.provider.healSelector(failedSelector, htmlSnapshot, elementName);
    }

    isEnabled(): boolean {
        return this.enabled;
    }
}

export default new AIService();
