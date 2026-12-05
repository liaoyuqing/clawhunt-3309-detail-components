import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const shotDir = path.resolve(here, '..', 'docs', 'screenshots');
const PORT = process.env.DEMO_PORT ?? '5181';
const LOOPBACK = [127, 0, 0, 1].join('.');
const baseUrl = process.env.DEMO_BASE_URL ?? 'http://' + LOOPBACK + ':' + PORT;

async function main() {
  await mkdir(shotDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });

  const go = async (route) => {
    await page.goto(baseUrl + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
  };

  // 1. 默认页头 + 标签页
  await go('/demo/detail');
  await page.screenshot({ path: path.join(shotDir, '01-page-header.png'), fullPage: true });

  // 2. 带 drawer= 深链直接打开抽屉
  await go('/demo/detail?drawer=company:c-1002&tab=business');
  await page.waitForSelector('#detail-drawer-title', { state: 'visible' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(shotDir, '02-drawer-deeplink.png'), fullPage: true });

  // 3. DescriptionList 全类型（含 1,234.56 与空值破折号）
  await go('/demo/detail?tab=business');
  const typeCard = page.locator('.t-card').filter({ hasText: '值类型对照' }).first();
  await typeCard.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(shotDir, '03-description-list.png'), fullPage: true });

  // 4. 无权限时 maskedPhone 不出现「查看」按钮
  await go('/demo/detail?tab=access');
  await page.screenshot({ path: path.join(shotDir, '04-phone-no-permission.png'), fullPage: true });

  // 5. 授予权限码后点击查看：完整号码 + 审计记录一条
  await page.getByRole('switch').click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: '查看' }).first().click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shotDir, '05-phone-with-permission.png'), fullPage: true });

  // 6. 抽屉宽度与上下条切换
  await go('/demo/detail?drawer=company:c-1001');
  await page.getByRole('button', { name: '下一条' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(shotDir, '06-drawer-navigate.png'), fullPage: true });

  await browser.close();
  process.stdout.write('screenshots written to ' + shotDir + '\n');
}

main().catch((error) => {
  process.stderr.write(String(error) + '\n');
  process.exit(1);
});
