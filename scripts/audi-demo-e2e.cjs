const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
fs.mkdirSync('artifacts', { recursive: true });

async function nextAr(page) {
  await page.getByRole('button', { name: 'متابعة المرحلة التالية' }).click();
}

async function checkArabic(browser) {
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  await page.goto(base + '/ar/cart?demo=audi-brakes', { waitUntil: 'networkidle' });
  await page.locator('#audi-demo-reg-email').waitFor();
  assert.strictEqual(await page.locator('#audi-demo-reg-email').inputValue(), 'masrnet2030@gmail.com');
  await page.getByText('أوافق على متابعة محاكاة التسجيل').click();
  await page.getByRole('button', { name: /إنشاء حساب تجريبي/ }).click();
  await page.locator('#audi-demo-otp').fill('000000');
  await page.getByRole('button', { name: 'تحقق من الرمز' }).click();
  await page.getByText('الرمز التجريبي غير صحيح.').waitFor();
  await page.locator('#audi-demo-otp').fill('123456');
  await page.getByRole('button', { name: 'تحقق من الرمز' }).click();
  await page.getByRole('button', { name: /الدخول للتجربة/ }).click();
  await page.getByText('المرحلة الثانية من 12').waitFor();
  await page.screenshot({ path: 'artifacts/autoGate-demo-ar-market.png', fullPage: true });
  await page.locator('#audi-demo-market-stage2').selectOption('SA');
  await nextAr(page);
  await page.locator('#demo-audi-engine').selectOption('v6');
  await nextAr(page);
  await page.getByText('DEMO-BRAKE-A8-2023').waitFor();
  await nextAr(page);
  await page.locator('#audi-demo-qty').selectOption('1');
  await nextAr(page);
  await page.locator('#audi-demo-city').selectOption('الرياض');
  await nextAr(page);
  await page.locator('#audi-demo-payment').selectOption('mada');
  await page.getByText('أفهم أن هذا اختبار دون خصم مالي').click();
  await page.getByText(/الإجمالي الافتراضي/).waitFor();
  await page.getByRole('button', { name: 'إتمام الشراء التجريبي دون دفع' }).click();
  await page.getByText('DEMO-AUDI-0000212').first().waitFor();
  await page.getByRole('button', { name: 'تتبع الشحنة التجريبية' }).click();
  await page.waitForURL(/track-order.*demo=audi-brakes/);
  await page.getByText('DEMO-PICK-001').waitFor();
  await nextAr(page);
  await page.getByText('DEMO-TRACK-A8-0000212').waitFor();
  await nextAr(page);
  await page.getByText('خرج للتوصيل — محاكاة فقط').waitFor();
  await nextAr(page);
  await page.getByText('DEMO-INV-A8-0000212').waitFor();
  await page.getByText(/إجمالي العرض التجريبي/).waitFor();
  await page.getByText('اختبار طلب إرجاع افتراضي').click();
  await page.getByText('حالة تجريبية: طلب إرجاع للمراجعة').waitFor();
  await page.screenshot({ path: 'artifacts/autoGate-demo-ar-final.png', fullPage: true });
  await page.getByRole('button', { name: 'بدء تجربة جديدة' }).click();
  await page.getByText('المرحلة 1 من 12').waitFor();
  console.log('PASS: Arabic Saudi registration → 12-step no-charge order → shipment → invoice → return → restart.');
  await page.close();
}

async function checkEnglish(browser) {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(base + '/en/cart?demo=audi-brakes', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Existing customer' }).click();
  await page.getByRole('button', { name: 'Demo sign-in without password' }).click();
  await page.locator('#audi-demo-market-stage2').selectOption('EG');
  const next = () => page.getByRole('button', { name: 'Continue to next stage' }).click();
  await next();
  await page.locator('#demo-audi-engine').selectOption('v8');
  await next();
  await page.getByText('Audi A8/2023 fitment has NOT been verified.').waitFor();
  await next();
  await page.locator('#audi-demo-qty').selectOption('1');
  await page.getByText('350').first().waitFor();
  await next();
  await page.locator('#audi-demo-city').selectOption('القاهرة');
  await next();
  await page.locator('#audi-demo-payment').selectOption('Fawry');
  await page.getByText('I understand this is a test with no charge or real order.').click();
  await page.getByText(/Mock total/).waitFor();
  await page.getByRole('button', { name: 'Complete demo checkout (no charge)' }).click();
  await page.getByRole('button', { name: 'Track simulated shipment' }).click();
  await page.waitForURL(/track-order.*demo=audi-brakes/);
  await next();
  await next();
  await next();
  await page.getByText('DEMO-INV-A8-0000212').waitFor();
  await page.screenshot({ path: 'artifacts/autoGate-demo-en-eg-final-mobile.png', fullPage: true });
  console.log('PASS: English mobile Egypt Fawry UI → simulated order, tracking and receipt.');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try { await checkArabic(browser); await checkEnglish(browser); }
  finally { await browser.close(); }
})().catch((err) => { console.error(err); process.exit(1); });
