const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
fs.mkdirSync('artifacts', { recursive: true });

async function test(locale, market, city, payment, isMobile) {
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage({ viewport: isMobile ? { width: 390, height: 844 } : { width: 1320, height: 900 } });
    try {
        const ar = locale === 'ar';
        await page.goto(base + '/' + locale + '/account/login', { waitUntil: 'networkidle' });
        assert.strictEqual(await page.locator('#store-demo-name').count(), 0);
        await page.goto(base + '/' + locale + '/account/login?hassan-demo=1', { waitUntil: 'networkidle' });
        await page.locator('#store-demo-name').waitFor();
        assert.strictEqual(await page.locator('#store-demo-name').inputValue(), 'Hassan Goda');
        assert.strictEqual(await page.locator('#store-demo-email').inputValue(), 'hassan.goda@example.test');
        await page.locator('#store-demo-market').selectOption(market);
        await page.locator('input[type="checkbox"]').first().check();
        await page.getByRole('button', { name: ar ? /تسجيل جديد/ : /Register — simulate/ }).click();
        await page.locator('#store-demo-otp').fill('987654');
        await page.getByRole('button', { name: ar ? /تفعيل حساب الاختبار/ : /Activate test account/ }).click();
        await page.getByText(ar ? 'رمز غير صحيح' : 'Incorrect code').waitFor();
        await page.locator('#store-demo-otp').fill('123456');
        await page.getByRole('button', { name: ar ? /تفعيل حساب الاختبار/ : /Activate test account/ }).click();
        await page.locator('[data-testid="store-step-continue-1"]').click();
        await page.locator('[data-testid="store-step-continue-2"]').click();
        await page.waitForURL(/catalog\/products.*filter_query=DEMO-BRAKE-A8-2023/);
        await page.getByText('DEMO-BRAKE-A8-2023').first().waitFor();
        await page.locator('[data-testid="store-step-continue-3"]').click();
        await page.locator('[data-testid="store-step-continue-4"]').click();
        await page.locator('#store-demo-qty').selectOption('1');
        await page.getByRole('button', { name: ar ? /إضافة إلى السلة الأصلية/ : /Add to storefront cart/ }).click();
        await page.waitForURL(/\/cart(\?|$)/);
        await page.locator('#store-cart-quantity').waitFor();
        await page.locator('[data-testid="store-step-continue-5"]').click();
        await page.getByRole('button', { name: ar ? /متابعة إتمام الشراء/ : /Proceed to checkout/ }).click();
        await page.waitForURL(/cart\/checkout(\?|$)/);
        await page.locator('#store-checkout-city').selectOption(city);
        await page.locator('[data-testid="store-step-continue-6"]').click();
        await page.locator('[data-testid="store-step-continue-7"]').click();
        await page.locator('#store-checkout-payment').selectOption(payment);
        if (market === 'SA') {
            // Saudi sales: reject cash-on-delivery, installments and partial/no payment.
            const values = await page.locator('#store-checkout-payment option').evaluateAll(
                opts => opts.map(x => x.value.toLowerCase()),
            );
            assert(!values.includes('cod') && !values.includes('cash') && !values.includes('tabby') && !values.includes('tamara'));
            await page.locator('input[type="checkbox"]').last().check();
            assert(await page.locator('#store-checkout-place').isDisabled(), 'Order must be blocked before full online payment');
            await page.locator('#store-checkout-simulate-full-payment').click();
            assert(await page.locator('#store-checkout-place').isDisabled(), 'API/payment review still required after full payment');
        } else {
            await page.locator('input[type="checkbox"]').last().check();
        }
        await page.locator('[data-testid="store-step-continue-8"]').click();
        assert(await page.locator('#store-checkout-place').isEnabled(), 'Full-payment and step 8 review must unlock checkout');
        await page.locator('#store-checkout-place').click();
        await page.waitForURL(/cart\/checkout\/DEMO-STORE-AUDI-0000212/);
        await page.getByText('DEMO-STORE-AUDI-0000212').first().waitFor();
        await page.locator('[data-testid="store-step-continue-9"]').click();
        await page.getByRole('button', { name: ar ? /متابعة الطلب والشحنة/ : /Track this order/ }).click();
        await page.waitForURL(/track-order\?reference=DEMO-STORE-AUDI-0000212/);
        for (let i = 0; i < 4; i++) {
            await page.locator('[data-testid="store-step-continue-' + (i < 2 ? 10 : 11) + '"]').click();
            await page.locator('#store-tracking-next').click();
        }
        await page.locator('[data-testid="store-step-continue-12"]').click();
        await page.getByText('DEMO-INV-AUDI-0000212').waitFor();
        await page.screenshot({ path: 'artifacts/real-pages-' + locale + '-' + market + '-completed.png', fullPage: true });
        console.log('PASS: native routes ' + locale + '/' + market + ' registration -> search -> product -> cart -> checkout -> order -> tracking -> receipt.');
    } finally {
        await page.close();
        await browser.close();
    }
}
(async () => { await test('ar', 'SA', 'الرياض', 'mada', false); await test('en', 'EG', 'القاهرة', 'Fawry', true); })()
    .catch(e => { console.error(e); process.exit(1); });
