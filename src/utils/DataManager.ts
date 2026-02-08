import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { faker } from '@faker-js/faker';
import logger from './Logger';

export class DataManager {

    /**
     * Loads a JSON file from the data directory.
     * @param fileName The name of the JSON file (e.g., 'users.json')
     */
    static loadJson(fileName: string): any {
        try {
            const filePath = path.resolve(__dirname, '../../data', fileName);
            const data = fs.readFileSync(filePath, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            logger.error(`Failed to load JSON file: ${fileName}`, error);
            throw error;
        }
    }

    /**
     * Loads a CSV file from the data directory.
     * @param fileName The name of the CSV file (e.g., 'products.csv')
     */
    static loadCsv(fileName: string): any[] {
        try {
            const filePath = path.resolve(__dirname, '../../data', fileName);
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            return parse(fileContent, {
                columns: true,
                skip_empty_lines: true,
            });
        } catch (error) {
            logger.error(`Failed to load CSV file: ${fileName}`, error);
            throw error;
        }
    }

    /**
     * Generates a fake user object.
     */
    static generateUser() {
        return {
            firstName: faker.person.firstName(),
            lastName: faker.person.lastName(),
            email: faker.internet.email(),
            password: faker.internet.password(),
            phone: faker.phone.number(),
        };
    }
}
