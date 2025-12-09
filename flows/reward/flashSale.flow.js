import http from 'k6/http';
import { check } from 'k6';
import { config } from '../../lib/config.js';
import { env } from '../../lib/env.js';

export function runFlashSaleFlow(accessToken) {
  const url = `${config.baseUrl}/b2c/v3/mobile/reward/purchaseFlashSale`;
  
  const payload = JSON.stringify({
    id: env.FLASHSALE_ID,
    campaignId: env.FLASHSALE_CAMPAIGN_ID,
  });

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  };

  const res = http.post(url, payload, { headers, timeout: config.timeout });

  check(res, {
    'purchaseFlashSale status 200/201': (r) => r.status === 200 || r.status === 201,
  });

  return res;
}
