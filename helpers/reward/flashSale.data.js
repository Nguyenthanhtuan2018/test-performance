import { SharedArray } from 'k6/data';

// Simple CSV parser (không cần external library)
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) {
    return [];
  }
  
  const headers = lines[0].split(',').map(h => h.trim());
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    data.push(obj);
  }
  
  return data;
}

// Đọc CSV riêng cho flow FlashSale
// k6 open() tính từ vị trí file được import, nên cần đường dẫn từ helper
const flashSaleTokens = new SharedArray('flashSaleTokens', () => {
  const csv = open('../../data/reward/flashSale.accessToken.csv');
  return parseCSV(csv);
});

// Helper: chọn token dựa trên vuId + iteration
export function getFlashSaleToken(vuId, iter) {
  const length = flashSaleTokens.length;
  if (!length) {
    throw new Error('flashSale.accessToken.csv is empty');
  }
  const index = (vuId + iter) % length;
  return flashSaleTokens[index].access_token;
}
