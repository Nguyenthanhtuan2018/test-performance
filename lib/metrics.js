import { Trend } from 'k6/metrics';

// Thời gian 1 lần gọi purchaseFlashSale trong load test
export const rewardFlashSaleLoadDuration = new Trend('reward_flashsale_load_duration');

// Thời gian trong stress test
export const rewardFlashSaleStressDuration = new Trend('reward_flashsale_stress_duration');

// Helper để tạo timestamp cho tên file
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}

// Simple text summary generator
function generateTextSummary(data) {
  let output = '\n';
  output += '================================================================================\n';
  output += '  Test Summary\n';
  output += '================================================================================\n\n';
  
  // Metrics
  if (data.metrics) {
    output += 'Metrics:\n';
    for (const [name, metric] of Object.entries(data.metrics)) {
      output += `  ${name}:\n`;
      if (metric.values) {
        for (const [key, value] of Object.entries(metric.values)) {
          output += `    ${key}: ${value}\n`;
        }
      }
    }
    output += '\n';
  }
  
  // Thresholds
  if (data.root_group && data.root_group.checks) {
    output += 'Checks:\n';
    for (const check of data.root_group.checks) {
      const status = check.passes === check.fails + check.passes ? '✓' : '✗';
      output += `  ${status} ${check.name}: ${check.passes}/${check.passes + check.fails}\n`;
    }
    output += '\n';
  }
  
  return output;
}

// Simple HTML report generator
function generateHTMLReport(data) {
  const timestamp = new Date().toISOString();
  let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>k6 Test Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
    .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    h1 { color: #333; border-bottom: 2px solid #7d64ff; padding-bottom: 10px; }
    h2 { color: #555; margin-top: 30px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background-color: #7d64ff; color: white; }
    tr:hover { background-color: #f5f5f5; }
    .metric-name { font-weight: bold; color: #333; }
    .metric-value { color: #666; }
    .pass { color: #28a745; }
    .fail { color: #dc3545; }
    .timestamp { color: #999; font-size: 0.9em; }
  </style>
</head>
<body>
  <div class="container">
    <h1>k6 Performance Test Report</h1>
    <p class="timestamp">Generated: ${timestamp}</p>
`;

  // Metrics table
  if (data.metrics) {
    html += '<h2>Metrics</h2><table><thead><tr><th>Metric</th><th>Value</th><th>Details</th></tr></thead><tbody>';
    for (const [name, metric] of Object.entries(data.metrics)) {
      if (metric.values) {
        let value = 'N/A';
        let details = '';
        
        // Detect metric type dựa vào fields có trong values
        if (metric.values.avg !== undefined) {
          // Trend metric (có avg, p95, max, min, med, p90)
          value = metric.values.avg.toFixed(2);
          const p95 = metric.values['p(95)'] ? metric.values['p(95)'].toFixed(2) : 'N/A';
          const max = metric.values.max ? metric.values.max.toFixed(2) : 'N/A';
          details = `p95: ${p95}, max: ${max}`;
        } else if (metric.values.passes !== undefined || metric.values.fails !== undefined) {
          // Rate metric (checks, http_req_failed)
          const rate = metric.values.rate !== undefined ? (metric.values.rate * 100).toFixed(2) + '%' : '0%';
          const passes = metric.values.passes || 0;
          const fails = metric.values.fails || 0;
          value = rate;
          details = `passes: ${passes}, fails: ${fails}`;
        } else if (metric.values.count !== undefined) {
          // Counter metric (iterations, http_reqs, data_sent, data_received)
          value = metric.values.count;
          const rate = metric.values.rate ? metric.values.rate.toFixed(2) : '0';
          details = `rate: ${rate}/s`;
        } else if (metric.values.value !== undefined) {
          // Gauge metric (vus, vus_max)
          value = metric.values.value;
          const min = metric.values.min || 'N/A';
          const max = metric.values.max || 'N/A';
          details = `min: ${min}, max: ${max}`;
        }
        
        html += `<tr><td class="metric-name">${name}</td><td class="metric-value">${value}</td><td>${details}</td></tr>`;
      }
    }
    html += '</tbody></table>';
  }

  // Checks
  if (data.root_group && data.root_group.checks) {
    html += '<h2>Checks</h2><table><thead><tr><th>Check</th><th>Passes</th><th>Fails</th><th>Status</th></tr></thead><tbody>';
    for (const check of data.root_group.checks) {
      const status = check.passes === check.fails + check.passes ? '<span class="pass">✓ PASS</span>' : '<span class="fail">✗ FAIL</span>';
      html += `<tr><td>${check.name}</td><td>${check.passes}</td><td>${check.fails}</td><td>${status}</td></tr>`;
    }
    html += '</tbody></table>';
  }

  html += `
  </div>
</body>
</html>`;
  
  return html;
}

// K6 sẽ tự gọi handleSummary sau khi test kết thúc
// testType: 'load' hoặc 'stress'
export function createHandleSummary(testType) {
  return function(data) {
    const timestamp = getTimestamp();
    const basePath = `report/reward/flashSale`;
    
    return {
      [`${basePath}/${testType}.${timestamp}.html`]: generateHTMLReport(data),
      [`${basePath}/${testType}.${timestamp}.txt`]: generateTextSummary(data),
      stdout: generateTextSummary(data), // Vẫn hiển thị ra console
    };
  };
}
