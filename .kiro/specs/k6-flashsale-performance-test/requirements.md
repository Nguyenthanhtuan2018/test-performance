# Requirements Document

## Introduction

This document specifies the requirements for a k6 performance testing project designed to test the Flash Sale voucher exchange API. The system SHALL enable load testing and stress testing of the purchaseFlashSale endpoint using multiple user tokens from CSV files, with automated HTML and text report generation after each test run.

## Glossary

- **k6**: An open-source load testing tool that uses JavaScript (ES modules) for test scripting
- **VU (Virtual User)**: A simulated user executing test scenarios concurrently in k6
- **Load Test**: A performance test that maintains a steady number of VUs to measure system behavior under expected load
- **Stress Test**: A performance test that gradually increases VUs to identify system breaking points
- **Flash Sale**: A time-limited promotional campaign where users can exchange points for vouchers
- **Access Token**: A Bearer token used for API authentication, stored in CSV format
- **Test System**: The k6 performance testing framework and associated test scripts
- **API Endpoint**: The purchaseFlashSale REST API at /b2c/v3/mobile/reward/purchaseFlashSale
- **CSV Data Source**: A comma-separated values file containing access tokens for test users
- **HTML Report**: A visual summary report (summary.html) generated after test execution
- **Text Summary**: A text-based report (summary.txt) with test metrics and results

## Requirements

### Requirement 1

**User Story:** As a performance tester, I want to execute load tests against the Flash Sale API, so that I can measure system performance under expected user load.

#### Acceptance Criteria

1. WHEN the Test System executes a load test THEN the Test System SHALL send POST requests to the API Endpoint with valid Flash Sale ID and Campaign ID
2. WHEN the Test System sends requests THEN the Test System SHALL include Bearer token authentication from the CSV Data Source in request headers
3. WHEN the Test System runs a load test THEN the Test System SHALL ramp up to the target VU count over the configured ramp-up duration
4. WHEN the Test System reaches target VU count THEN the Test System SHALL maintain steady load for the configured steady duration
5. WHEN the steady duration completes THEN the Test System SHALL ramp down to zero VUs over the configured ramp-down duration

### Requirement 2

**User Story:** As a performance tester, I want to execute stress tests against the Flash Sale API, so that I can identify system breaking points and maximum capacity.

#### Acceptance Criteria

1. WHEN the Test System executes a stress test THEN the Test System SHALL gradually increase VUs from start count to maximum count in configured steps
2. WHEN each stress test step completes THEN the Test System SHALL hold at the current VU level for the configured step duration
3. WHEN maximum VU count is reached THEN the Test System SHALL maintain that load for the configured hold duration
4. WHEN the hold duration completes THEN the Test System SHALL ramp down to zero VUs over the configured ramp-down duration

### Requirement 3

**User Story:** As a performance tester, I want the system to read access tokens from a CSV file, so that I can test with multiple user accounts without hardcoding credentials.

#### Acceptance Criteria

1. WHEN the Test System initializes THEN the Test System SHALL read all access tokens from the CSV Data Source at data/reward/flashSale.accessToken.csv
2. WHEN the CSV Data Source is empty THEN the Test System SHALL throw an error and halt execution
3. WHEN a VU requires an access token THEN the Test System SHALL select a token based on VU ID and iteration number using modulo operation
4. WHEN multiple VUs execute concurrently THEN the Test System SHALL distribute tokens across VUs to simulate different users

### Requirement 4

**User Story:** As a performance tester, I want to configure test parameters via environment variables, so that I can run different test scenarios without modifying code.

#### Acceptance Criteria

1. WHEN environment variables are not provided THEN the Test System SHALL use default values for all configuration parameters
2. WHEN the Test System reads configuration THEN the Test System SHALL support BASE_URL with default value https://apistag.taptap.com.vn
3. WHEN the Test System reads configuration THEN the Test System SHALL support FLASHSALE_ID and FLASHSALE_CAMPAIGN_ID for business parameters
4. WHEN the Test System reads configuration THEN the Test System SHALL support TARGET_VUS, RAMP_UP_DURATION, STEADY_DURATION, and RAMP_DOWN_DURATION for load tests
5. WHEN the Test System reads configuration THEN the Test System SHALL support START_VUS, MAX_VUS, STEP_VUS, STEP_DURATION, HOLD_DURATION, and STRESS_RAMP_DOWN for stress tests

### Requirement 5

**User Story:** As a performance tester, I want the system to generate HTML and text reports after each test run, so that I can analyze test results and share them with stakeholders.

#### Acceptance Criteria

1. WHEN a test execution completes THEN the Test System SHALL generate an HTML Report at summary.html
2. WHEN a test execution completes THEN the Test System SHALL generate a Text Summary at summary.txt
3. WHEN generating reports THEN the Test System SHALL include all k6 metrics including http_req_duration, http_req_failed, and custom metrics
4. WHEN generating the Text Summary THEN the Test System SHALL format output with indentation and color support

### Requirement 6

**User Story:** As a performance tester, I want the system to track custom metrics for Flash Sale operations, so that I can measure business-specific performance characteristics.

#### Acceptance Criteria

1. WHEN the Test System executes a load test THEN the Test System SHALL record the duration of each purchaseFlashSale operation in the reward_flashsale_load_duration metric
2. WHEN the Test System executes a stress test THEN the Test System SHALL record the duration of each purchaseFlashSale operation in the reward_flashsale_stress_duration metric
3. WHEN recording custom metrics THEN the Test System SHALL calculate the time from request start to response completion

### Requirement 7

**User Story:** As a performance tester, I want the system to validate API responses, so that I can detect functional failures during performance tests.

#### Acceptance Criteria

1. WHEN the API Endpoint returns a response THEN the Test System SHALL check that the status code is 200 or 201
2. WHEN response validation fails THEN the Test System SHALL record the failure in k6 check metrics
3. WHEN the Test System sends requests THEN the Test System SHALL apply a configurable timeout with default value of 30 seconds

### Requirement 8

**User Story:** As a performance tester, I want the system to define performance thresholds, so that tests can automatically pass or fail based on performance criteria.

#### Acceptance Criteria

1. WHEN executing load tests THEN the Test System SHALL enforce a threshold that http_req_failed rate is less than 2 percent
2. WHEN executing load tests THEN the Test System SHALL enforce a threshold that 95th percentile http_req_duration is less than 800 milliseconds
3. WHEN executing load tests THEN the Test System SHALL enforce a threshold that 95th percentile reward_flashsale_load_duration is less than 2000 milliseconds
4. WHEN executing stress tests THEN the Test System SHALL enforce a threshold that http_req_failed rate is less than 5 percent
5. WHEN executing stress tests THEN the Test System SHALL enforce a threshold that 95th percentile http_req_duration is less than 2000 milliseconds
6. WHEN executing stress tests THEN the Test System SHALL enforce a threshold that 95th percentile reward_flashsale_stress_duration is less than 5000 milliseconds

### Requirement 9

**User Story:** As a performance tester, I want the system to organize code into a modular structure, so that the project is maintainable and extensible for future test scenarios.

#### Acceptance Criteria

1. WHEN the Test System is structured THEN the Test System SHALL separate environment configuration into lib/env.js
2. WHEN the Test System is structured THEN the Test System SHALL separate base configuration into lib/config.js
3. WHEN the Test System is structured THEN the Test System SHALL separate metrics and report handling into lib/metrics.js
4. WHEN the Test System is structured THEN the Test System SHALL separate CSV data reading and token selection into helpers/reward/flashSale.data.js
5. WHEN the Test System is structured THEN the Test System SHALL separate API flow logic into flows/reward/flashSale.flow.js
6. WHEN the Test System is structured THEN the Test System SHALL place test scripts in scripts/reward/flashSale/ directory
7. WHEN the Test System is structured THEN the Test System SHALL store CSV data files in data/reward/ directory

### Requirement 10

**User Story:** As a performance tester, I want the system to tag test executions with metadata, so that I can filter and analyze results by feature, flow, and test type.

#### Acceptance Criteria

1. WHEN the Test System executes load tests THEN the Test System SHALL tag all requests with feature equals reward, flow equals flash_sale, and test_type equals load
2. WHEN the Test System executes stress tests THEN the Test System SHALL tag all requests with feature equals reward, flow equals flash_sale, and test_type equals stress
