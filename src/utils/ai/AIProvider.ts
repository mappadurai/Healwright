export interface AIProvider {
    healSelector(failedSelector: string, htmlSnapshot: string, elementName: string): Promise<string | null>;
    getName(): string;
}
