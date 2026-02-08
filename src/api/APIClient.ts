import { APIRequestContext, APIResponse } from '@playwright/test';
import logger from '../utils/Logger';

export class APIClient {
    constructor(private request: APIRequestContext) { }

    private async logResponse(response: APIResponse, endpoint: string, method: string) {
        const status = response.status();
        const statusText = response.statusText();
        logger.info(`API ${method} ${endpoint} - ${status} ${statusText}`);

        if (!response.ok()) {
            logger.error(`API Request Failed: ${await response.text()}`);
        }
    }

    async get(endpoint: string, params?: { [key: string]: string | number | boolean }) {
        logger.info(`GET Request: ${endpoint}`);
        const response = await this.request.get(endpoint, { params });
        await this.logResponse(response, endpoint, 'GET');
        return response;
    }

    async post(endpoint: string, data: object) {
        logger.info(`POST Request: ${endpoint}`);
        const response = await this.request.post(endpoint, { data });
        await this.logResponse(response, endpoint, 'POST');
        return response;
    }

    async put(endpoint: string, data: object) {
        logger.info(`PUT Request: ${endpoint}`);
        const response = await this.request.put(endpoint, { data });
        await this.logResponse(response, endpoint, 'PUT');
        return response;
    }

    async delete(endpoint: string) {
        logger.info(`DELETE Request: ${endpoint}`);
        const response = await this.request.delete(endpoint);
        await this.logResponse(response, endpoint, 'DELETE');
        return response;
    }
}
