export const env = {
  // Backend
  BASE_URL: __ENV.BASE_URL || 'https://apistag.taptap.com.vn',

  // FlashSale business
  FLASHSALE_ID: __ENV.FLASHSALE_ID || '68ef424d98759346bf4c6585',
  FLASHSALE_CAMPAIGN_ID: __ENV.FLASHSALE_CAMPAIGN_ID || '67aa8d0e71413a094cda6bdd',

  // Load test (xoay quanh 8 VUs)
  TARGET_VUS: Number(__ENV.TARGET_VUS || 140),
  RAMP_UP_DURATION: __ENV.RAMP_UP_DURATION || '10s',
  STEADY_DURATION: __ENV.STEADY_DURATION || '30s',
  RAMP_DOWN_DURATION: __ENV.RAMP_DOWN_DURATION || '10s',

  // Stress test
  START_VUS: Number(__ENV.START_VUS || 180),
  MAX_VUS: Number(__ENV.MAX_VUS || 180),
  STEP_VUS: Number(__ENV.STEP_VUS || 180),
  STEP_DURATION: __ENV.STEP_DURATION || '5s',
  HOLD_DURATION: __ENV.HOLD_DURATION || '10s',
  STRESS_RAMP_DOWN: __ENV.STRESS_RAMP_DOWN || '10s',
};
