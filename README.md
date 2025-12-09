# k6 Performance Test – Flash Sale Voucher Exchange

Performance testing framework for the Flash Sale voucher exchange API using k6.

## Project Structure

```
k6-performance-test/
├── lib/
│   ├── env.js              # Environment variable configuration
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

## Prerequisites

- [k6](https://k6.io/docs/getting-started/installation/) installed

## Configuration

All configuration is done via environment variables with sensible defaults:

### Backend Configuration
- `BASE_URL` - API base URL (default: `https://apistag.taptap.com.vn`)

### Business Parameters
- `FLASHSALE_ID` - Flash Sale ID (default: `68ef424d98759346bf4c6585`)
- `FLASHSALE_CAMPAIGN_ID` - Campaign ID (default: `67aa8d0e71413a094cda6bdd`)

### Load Test Parameters
- `TARGET_VUS` - Target virtual users (default: `8`)
- `RAMP_UP_DURATION` - Ramp-up duration (default: `1m`)
- `STEADY_DURATION` - Steady state duration (default: `5m`)
- `RAMP_DOWN_DURATION` - Ramp-down duration (default: `1m`)

### Stress Test Parameters
- `START_VUS` - Starting virtual users (default: `1`)
- `MAX_VUS` - Maximum virtual users (default: `8`)
- `STEP_VUS` - VU increment per step (default: `2`)
- `STEP_DURATION` - Duration of each step (default: `1m`)
- `HOLD_DURATION` - Duration to hold at max VUs (default: `3m`)
- `STRESS_RAMP_DOWN` - Ramp-down duration (default: `2m`)

## Setup

1. **Update Access Tokens**

   Edit `data/reward/flashSale.accessToken.csv` and replace sample tokens with real access tokens:

   ```csv
   access_token
   your_real_token_1
   your_real_token_2
   your_real_token_3
   ...
   ```

2. **Configure Environment** (optional)

   Set environment variables to override defaults.

## Running Tests

### Load Test

Test with steady load (default 8 VUs):

```bash
k6 run scripts/reward/flashSale/load.flashSale.test.js
```

With custom configuration:

```bash
BASE_URL=https://apistag.taptap.com.vn \
TARGET_VUS=8 \
RAMP_UP_DURATION=1m \
STEADY_DURATION=5m \
RAMP_DOWN_DURATION=1m \
FLASHSALE_ID=68ef424d98759346bf4c6585 \
FLASHSALE_CAMPAIGN_ID=67aa8d0e71413a094cda6bdd \
k6 run scripts/reward/flashSale/load.flashSale.test.js
```

### Stress Test

Test with gradually increasing load (1→8 VUs):

```bash
k6 run scripts/reward/flashSale/stress.flashSale.test.js
```

With custom configuration:

```bash
BASE_URL=https://apistag.taptap.com.vn \
START_VUS=1 \
MAX_VUS=8 \
STEP_VUS=2 \
STEP_DURATION=1m \
HOLD_DURATION=3m \
STRESS_RAMP_DOWN=2m \
FLASHSALE_ID=68ef424d98759346bf4c6585 \
FLASHSALE_CAMPAIGN_ID=67aa8d0e71413a094cda6bdd \
k6 run scripts/reward/flashSale/stress.flashSale.test.js
```

## Reports

After each test run, two reports are automatically generated in `report/reward/flashSale/`:

- `load.YYYYMMDD_HHMMSS.html` - Visual HTML report for load test
- `load.YYYYMMDD_HHMMSS.txt` - Text summary for load test
- `stress.YYYYMMDD_HHMMSS.html` - Visual HTML report for stress test
- `stress.YYYYMMDD_HHMMSS.txt` - Text summary for stress test

Reports are organized by flow and include timestamps for easy tracking of test runs.

## Performance Thresholds

### Load Test
- HTTP request failure rate < 2%
- 95th percentile HTTP request duration < 800ms
- 95th percentile Flash Sale operation duration < 2000ms

### Stress Test
- HTTP request failure rate < 5%
- 95th percentile HTTP request duration < 2000ms
- 95th percentile Flash Sale operation duration < 5000ms

## Metrics

### Built-in k6 Metrics
- `http_req_duration` - Total request duration
- `http_req_failed` - Failed request rate
- `http_reqs` - Total HTTP requests
- `vus` - Current virtual users
- `iterations` - Total iterations

### Custom Metrics
- `reward_flashsale_load_duration` - Flash Sale operation duration (load test)
- `reward_flashsale_stress_duration` - Flash Sale operation duration (stress test)

## API Endpoint

```
POST /b2c/v3/mobile/reward/purchaseFlashSale
Host: https://apistag.taptap.com.vn
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json

{
  "id": "<FLASHSALE_ID>",
  "campaignId": "<FLASHSALE_CAMPAIGN_ID>"
}
```

## Extending the Framework

### Add New Test Type

1. Create new script in `scripts/reward/flashSale/`
2. Import required modules from `lib/`, `helpers/`, `flows/`
3. Define `options` with stages and thresholds
4. Implement `default` function
5. Export `handleSummary` for reports

### Add New Flow

1. Create new flow file in `flows/`
2. Implement flow function with API calls
3. Add response validation with `check()`
4. Import and use in test scripts

### Add New Metrics

1. Define new `Trend` in `lib/metrics.js`
2. Record values in test scripts using `.add()`
3. Add thresholds in test options

## Troubleshooting

### Empty CSV Error

```
Error: flashSale.accessToken.csv is empty
```

**Solution**: Add at least one access token to `data/reward/flashSale.accessToken.csv`

### Threshold Failures

If tests fail due to threshold violations, check:
- API response times in reports
- Error rates and status codes
- Network connectivity
- Server load

### Import Errors

Ensure all paths use relative imports with `.js` extension:
```javascript
import { env } from '../../../lib/env.js';  // ✓ Correct
import { env } from '../../../lib/env';     // ✗ Wrong
```

## License

MIT
