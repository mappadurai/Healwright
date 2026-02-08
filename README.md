# Healwright - AI-Powered Self-Healing Playwright Framework

An enterprise-grade test automation framework built with Playwright, TypeScript, and a custom Self-Healing mechanism.

## Features

- **Self-Healing Locators**: Automatically recovers from selector changes using robust fallback strategies (ID, Text, Attributes).
- **API Testing**: Dedicated `APIClient` for backend validation and data seeding.
- **Reporting**: Integrated **Monocart Reporter** and **Winston Logger** for detailed insights.
- **Data Management**: Utilities for CSV/JSON data loading and dynamic data generation via Faker.
- **CI/CD Ready**: GitHub Actions workflow included.
- **Dockerized**: Includes `Dockerfile` for containerized execution.

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm

### Installation

```bash
git clone <repository-url>
cd self_healing
npm install
npx playwright install --with-deps
```

## Running Tests

### UI Tests
Run all UI tests in parallel:
```bash
npx playwright test
```

### API Tests
(Assuming you add API tests in `src/tests/api`)
```bash
npx playwright test src/tests/api
```

### Viewing Reports
After execution, the Monocart report is available at:
```
test-results/report.html
```

## Self-Healing Mechanism

The `BasePage` class wraps Playwright's core interactions. Use `smartClick`, `smartFill`, `smartSelectOption`, `smartCheck`, and `smartUncheck` to enable self-healing.

```typescript
// Example Usage in Page Object
await this.smartClick('#submit-btn', 'Submit Button');
```

If `#submit-btn` is not found, the framework will:
1.  **Log a warning**: Detailed execution logs will track the failure.
2.  **Heuristic Recovery**: Attempt to find elements via partial ID matching or text content matching.
3.  **AI Analysis (Optional)**: If heuristics fail, capture a page HTML snapshot and send it to an AI provider (**Claude**, **GPT-4o**, or **Gemini**) to find the replacement selector.
4.  **Verification**: The test only proceeds if the healed selector is found on the current page.

### AI Configuration
To enable AI healing, set `ENABLE_AI_HEALING=true` in your `.env` and choose your provider:
- `AI_PROVIDER=anthropic` (Default)
- `AI_PROVIDER=openai`
- `AI_PROVIDER=gemini`

## Debugging

### IDE Debugging
The project includes a `.vscode/launch.json` for VS Code debugging.
1. Set a breakpoint in `src/pages/BasePage.ts` or your test file.
2. Press **F5** and select **"Debug Playwright Test"**.
3. Note: The timeout is increased to **60s** automatically during debug sessions.

### UI Mode
```bash
npx playwright test --ui
```


## Project Structure

- `src/pages`: Page Objects with Self-Healing logic.
- `src/tests`: Test specifications.
- `src/utils`: Helpers (Logger, DataManager).
- `src/api`: API Client wrapper.
- `src/fixtures`: Custom test fixtures.
- `config`: Environment configuration.

## Docker Execution

Build the image:
```bash
docker build -t playwright-framework .
```

Run tests:
```bash
docker run -it playwright-framework
```
