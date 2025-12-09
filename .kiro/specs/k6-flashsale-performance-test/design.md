# Design Document

## Overview

This design document outlines the architecture and implementation approach for a k6-based performance testing framework targeting the Flash Sale voucher exchange API. The system uses a modular architecture with clear separation of concerns: configuration management, data handling, business flow logic, metrics collection, and test orchestration.

The framework supports two primary test types:
- **Load Testing**: Validates system performance under expected steady-state load (default 8 VUs)
- **Stress Testing**: Identifies system breaking points by gradually increasing load (1→8 VUs)

All code uses k6's JavaScript ES modules runtime without Node.js dependencies, ensuring compatibility with k6's execution model.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Test Scripts Layer                       │
│  (load.flashSale.test.js, stress.flashSale.test.js)        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ├──────────────────────────────────────┐
                     │                                      │
┌────────────────────▼──────────┐    ┌────────────────────▼──────┐
│      Flow Layer                │    │    Metrics Layer          │
│  (flashSale.flow.js)          │    │  (metrics.js)             │
│  - API call orchestration      │    │  - Custom metrics         │
│  - Response validation         │    │  - Report generation      │
└────────────────────┬───────────┘    └───────────────────────────┘
                     │
         ┌───────────┼───────────┐
         │           │           │
┌────────▼─────┐ ┌──▼──────┐ ┌──▼────────┐
│ Config Layer │ │ Env     │ │ Data      │
│ (config.js)  │ │(env.js) │ │Helper     │
│              │ │         │ │(flashSale │
│              │ │         │ │.data.js)  │
└──────────────┘ └─────────┘ └─────┬─────┘
                                    │
                            ┌───────▼────────┐
                            │  CSV Data      │
                            │  (flashSale    │
                            │  .accessToken  │
                            │  .csv)         │
                            └────────────────┘
```

### Directory Structure

```
k6-performance-test/
├── lib/
│   ├── env.js              # Environment variable aggregation
│   ├── config.js           # Base configuration (URL, timeout)
│   └── metrics.js          # Custom metrics + report handlers
├── helpers/
│   └── reward/
│       └── flashSale.data.js   # CSV reader + token selector
├── flows/
│   └── reward/
│       └── flashSale.flow.js   # API call logic
├── scripts/
│   └── reward/
│       └── flashSale/
│           ├── load.flashSale.test.js    # Load test
│           └── stress.flashSale.test.js  # Stress test
└── data/
    └── reward/
        └── flashSale.accessToken.csv     # Access tokens
```

## Components and Interfaces

### 1. Environment Configuration (lib/env.js)

**Purpose**: Centralize all environment variable reading with defaults

**Interface**:
```javascript
export const env = {
  // Backend
  BASE_URL: string,
  
  // Business parameters
  FLASHSALE_ID: string,
  FLASHSALE_CAMPAIGN_ID: string,
  
  // Load test parameters
  TARGET_VUS: number,
  RAMP_UP_DURATION: string,
  STEADY_DURATION: string,
  RAMP_DOWN_DURATION: string,
  
  // Stress test parameters
  START_VUS: number,
  MAX_VUS: number,
  STEP_VUS: number,
  STEP_DURATION: string,
  HOLD_DURATION: string,
  STRESS_RAMP_DOWN: string,
}
```

**Implementation Notes**:
- Uses k6's `__ENV` object to read environment variables
- Provides sensible defaults for all parameters
- Converts numeric strings to numbers where needed
- Single source of truth for all configuration

### 2. Base Configuration (lib/config.js)

**Purpose**: Provide derived configuration from environment

**Interface**:
```javascript
export const config = {
  baseUrl: string,
  timeout: string,
}
```

**Implementation Notes**:
- Imports from env.js
- Keeps configuration DRY
- Easy to extend with additional derived config

### 3. Metrics and Reporting (lib/metrics.js)

**Purpose**: Define custom metrics and handle report generation

**Interface**:
```javascript
// Custom metrics
export const rewardFlashSaleLoadDuration: Trend
export const rewardFlashSaleStressDuration: Trend

// Report handler (called automatically by k6)
export function handleSummary(data: object): object
```

**Implementation Notes**:
- Uses k6's `Trend` metric for duration tracking
- `handleSummary` returns object mapping filenames to content
- Leverages k6 jslib for HTML and text report generation
- Automatically invoked by k6 after test completion

### 4. Data Helper (helpers/reward/flashSale.data.js)

**Purpose**: Load CSV data and provide token selection logic

**Interface**:
```javascript
export function getFlashSaleToken(vuId: number, iter: number): string
```

**Implementation Notes**:
- Uses k6's `SharedArray` for memory-efficient data sharing across VUs
- Uses papaparse jslib for CSV parsing
- Token selection: `index = (vuId + iter) % tokenCount`
- Throws error if CSV is empty
- Distributes tokens evenly across VUs and iterations

### 5. Flow Logic (flows/reward/flashSale.flow.js)

**Purpose**: Encapsulate the Flash Sale purchase API call

**Interface**:
```javascript
export function runFlashSaleFlow(accessToken: string): Response
```

**Implementation Notes**:
- Constructs POST request to purchaseFlashSale endpoint
- Builds JSON payload with Flash Sale ID and Campaign ID
- Sets Authorization header with Bearer token
- Validates response status (200 or 201)
- Returns k6 Response object for further processing
- Uses k6's `check()` for response validation

### 6. Load Test Script (scripts/reward/flashSale/load.flashSale.test.js)

**Purpose**: Execute load test scenario

**Key Elements**:
- **Options**: Defines 3-stage load profile (ramp-up → steady → ramp-down)
- **Thresholds**: 
  - `http_req_failed < 2%`
  - `http_req_duration p(95) < 800ms`
  - `reward_flashsale_load_duration p(95) < 2000ms`
- **Tags**: `feature=reward`, `flow=flash_sale`, `test_type=load`
- **Default Function**: 
  - Gets token for current VU/iteration
  - Executes flow
  - Records custom metric
  - Sleeps 1 second between iterations

### 7. Stress Test Script (scripts/reward/flashSale/stress.flashSale.test.js)

**Purpose**: Execute stress test scenario

**Key Elements**:
- **Options**: Dynamically builds stages from ENV (step-up → hold → ramp-down)
- **Thresholds**: 
  - `http_req_failed < 5%` (more lenient)
  - `http_req_duration p(95) < 2000ms`
  - `reward_flashsale_stress_duration p(95) < 5000ms`
- **Tags**: `feature=reward`, `flow=flash_sale`, `test_type=stress`
- **Stage Building**: Loops from START_VUS to MAX_VUS in STEP_VUS increments

## Data Models

### CSV Data Structure

**File**: `data/reward/flashSale.accessToken.csv`

```csv
access_token
token_user_1
token_user_2
token_user_3
token_user_4
token_user_5
token_user_6
token_user_7
token_user_8
```

**Schema**:
- Single column: `access_token` (string)
- Each row represents one user's Bearer token
- Minimum 1 token required
- Recommended: 8 tokens for default 8 VU load test

### Request Payload

```json
{
  "id": "<FLASHSALE_ID>",
  "campaignId": "<FLASHSALE_CAMPAIGN_ID>"
}
```

### API Response

Expected status codes: 200 or 201
Response body structure is not validated (only status code matters for performance testing)

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Request payload contains correct IDs
*For any* test execution, the request payload should contain the configured FLASHSALE_ID and FLASHSALE_CAMPAIGN_ID
**Validates: Requirements 1.1**

### Property 2: Authorization header is present
*For any* API request, the Authorization header should exist and follow Bearer token format
**Validates: Requirements 1.2**

### Property 3: Stress test stages are correctly generated
*For any* valid stress test configuration (START_VUS, MAX_VUS, STEP_VUS), the generated stages array should increment VUs by STEP_VUS from START_VUS to MAX_VUS
**Validates: Requirements 2.1**

### Property 4: CSV tokens are fully loaded
*For any* valid CSV file with N tokens, the SharedArray should contain exactly N token entries
**Validates: Requirements 3.1**

### Property 5: Token selection uses modulo correctly
*For any* VU ID and iteration number, the selected token index should equal (vuId + iteration) % tokenCount
**Validates: Requirements 3.3**

### Property 6: Token distribution across VUs
*For any* set of concurrent VUs with the same iteration and sufficient tokens, each VU should receive a different token
**Validates: Requirements 3.4**

### Property 7: Environment defaults are applied
*For any* missing environment variable, the system should use the documented default value
**Validates: Requirements 4.1**

### Property 8: Report files are generated
*For any* test execution, handleSummary should return an object containing both 'summary.html' and 'summary.txt' keys
**Validates: Requirements 5.1, 5.2**

### Property 9: Metric duration accuracy
*For any* operation execution, the recorded custom metric duration should match the elapsed time between start and end
**Validates: Requirements 6.1, 6.2, 6.3**

### Property 10: Response validation logic
*For any* HTTP response, the check should pass if and only if the status code is 200 or 201
**Validates: Requirements 7.1**

## Error Handling

### CSV Data Errors
- **Empty CSV**: Throw descriptive error immediately during initialization
- **Missing CSV file**: k6's `open()` will throw error, no additional handling needed
- **Malformed CSV**: papaparse handles gracefully, may result in empty array (caught by empty check)

### API Errors
- **Timeout**: Configured at 30s, k6 will mark request as failed
- **Non-200/201 responses**: Recorded as failed check, included in metrics
- **Network errors**: k6 handles automatically, recorded in http_req_failed metric

### Configuration Errors
- **Invalid ENV values**: Use defaults for invalid/missing values
- **Type mismatches**: Convert strings to numbers where needed (TARGET_VUS, etc.)

### Test Execution Errors
- **Threshold violations**: k6 exits with non-zero code
- **Script errors**: k6 reports and halts execution

## Testing Strategy

This is a testing framework project, so traditional unit/integration tests are not applicable. Instead, validation occurs through:

### Manual Validation
1. **Smoke test**: Run with minimal VUs (1-2) to verify basic functionality
2. **Configuration test**: Verify ENV variables are correctly read and applied
3. **CSV test**: Test with various CSV sizes (1, 8, 100 tokens)
4. **Report test**: Verify summary.html and summary.txt are generated with expected content

### k6 Built-in Validation
- **Thresholds**: Automatically validate performance criteria
- **Checks**: Track success/failure rates of API calls
- **Metrics**: Monitor all HTTP and custom metrics

### Property-Based Testing Approach
While we cannot use traditional PBT libraries (k6 doesn't support them), we apply PBT principles:
- **Token selection**: Manually test with various VU/iteration combinations
- **Stage generation**: Verify with different START/MAX/STEP combinations
- **Configuration**: Test with various ENV combinations

### Test Execution Workflow
1. Create CSV with test tokens
2. Set environment variables
3. Run load test: `k6 run scripts/reward/flashSale/load.flashSale.test.js`
4. Verify reports generated
5. Run stress test: `k6 run scripts/reward/flashSale/stress.flashSale.test.js`
6. Verify reports generated
7. Check threshold pass/fail status

## Implementation Notes

### k6 Constraints
- No Node.js runtime - only k6's JavaScript runtime
- No npm packages - only k6 jslib (CDN-hosted)
- SharedArray for memory efficiency across VUs
- ES modules only (import/export)

### Performance Considerations
- SharedArray prevents data duplication across VUs
- CSV loaded once at init, shared across all VUs
- Minimal processing in default function (hot path)
- 1-second sleep prevents overwhelming the API

### Extensibility
- Add new test types: Create new script in scripts/reward/flashSale/
- Add new flows: Create new flow in flows/reward/
- Add new metrics: Define in lib/metrics.js
- Add new ENV vars: Add to lib/env.js

### Best Practices
- Keep flows pure and reusable
- Centralize all configuration in lib/
- Use descriptive metric names
- Tag all tests for filtering
- Document ENV variables with defaults
