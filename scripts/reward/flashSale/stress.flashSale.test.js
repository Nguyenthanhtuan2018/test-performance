import { sleep } from 'k6';
import { env } from '../../../lib/env.js';
import { getFlashSaleToken } from '../../../helpers/reward/flashSale.data.js';
import { runFlashSaleFlow } from '../../../flows/reward/flashSale.flow.js';
import {
  rewardFlashSaleStressDuration,
  createHandleSummary,
} from '../../../lib/metrics.js';

// build stages từ ENV
const stages = [];
for (let vus = env.START_VUS; vus <= env.MAX_VUS; vus += env.STEP_VUS) {
  stages.push({ duration: env.STEP_DURATION, target: vus });
}
stages.push({ duration: env.HOLD_DURATION,      target: env.MAX_VUS });
stages.push({ duration: env.STRESS_RAMP_DOWN,   target: 0 });

export const options = {
  stages,
  thresholds: {
    http_req_failed:                     ['rate<0.05'],
    http_req_duration:                   ['p(95)<2000'],
    reward_flashsale_stress_duration:    ['p(95)<5000'],
  },
  tags: {
    feature: 'reward',
    flow: 'flash_sale',
    test_type: 'stress',
  },
};

// để k6 tự gọi khi kết thúc test - reports sẽ lưu vào report/reward/flashSale/
export const handleSummary = createHandleSummary('stress');

export default function () {
  const start = Date.now();
  
  const vuId   = __VU || 0;
  const iterId = __ITER || 0;
  const token = getFlashSaleToken(vuId, iterId);

  runFlashSaleFlow(token);

  const end = Date.now();
  rewardFlashSaleStressDuration.add(end - start);

  sleep(1);
}
