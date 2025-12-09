export const env = {
  // Backend
  BASE_URL: __ENV.BASE_URL || 'https://apistag.taptap.com.vn',

  // FlashSale business
  FLASHSALE_ID: __ENV.FLASHSALE_ID || '68ef424d98759346bf4c6585',
  FLASHSALE_CAMPAIGN_ID: __ENV.FLASHSALE_CAMPAIGN_ID || '67aa8d0e71413a094cda6bdd',

  // Load test (xoay quanh 8 VUs)
  TARGET_VUS: Number(__ENV.TARGET_VUS || 8),
  RAMP_UP_DURATION: __ENV.RAMP_UP_DURATION || '1m',
  STEADY_DURATION: __ENV.STEADY_DURATION || '5m',
  RAMP_DOWN_DURATION: __ENV.RAMP_DOWN_DURATION || '1m',

  // Stress test
  START_VUS: Number(__ENV.START_VUS || 1),
  MAX_VUS: Number(__ENV.MAX_VUS || 8),
  STEP_VUS: Number(__ENV.STEP_VUS || 2),
  STEP_DURATION: __ENV.STEP_DURATION || '1m',
  HOLD_DURATION: __ENV.HOLD_DURATION || '3m',
  STRESS_RAMP_DOWN: __ENV.STRESS_RAMP_DOWN || '2m',
};
