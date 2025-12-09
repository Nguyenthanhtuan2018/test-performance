import { sleep } from 'k6';
import { env } from '../../../lib/env.js';
import { getFlashSaleToken } from '../../../helpers/reward/flashSale.data.js';
import { runFlashSaleFlow } from '../../../flows/reward/flashSale.flow.js';
import {
  rewardFlashSaleLoadDuration,
  createHandleSummary,
} from '../../../lib/metrics.js';

export const options = {
  stages: [
    { duration: env.RAMP_UP_DURATION,   target: env.TARGET_VUS },
    { duration: env.STEADY_DURATION,    target: env.TARGET_VUS },
    { duration: env.RAMP_DOWN_DURATION, target: 0 },
  ],
  thresholds: {
    http_req_failed:                ['rate<0.02'],
    http_req_duration:              ['p(95)<800'],
    reward_flashsale_load_duration: ['p(95)<2000'],
  },
  tags: {
    feature: 'reward',
    flow: 'flash_sale',
    test_type: 'load',
  },
};

// để k6 tự gọi khi kết thúc test - reports sẽ lưu vào report/reward/flashSale/
export const handleSummary = createHandleSummary('load');

export default function () {
  const start = Date.now();
  
  const vuId   = __VU || 0;
  const iterId = __ITER || 0;
  const token = getFlashSaleToken(vuId, iterId);

  runFlashSaleFlow(token);

  const end = Date.now();
  rewardFlashSaleLoadDuration.add(end - start);

  sleep(1);
}
