import { test, expect } from '@playwright/test';

test('3D world boots and creates a WebGL renderer', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('/?e2e=1');
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#game')).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!window.__dustAndFreedomTest)).toBe(true);

  const info = await page.evaluate(() => window.__dustAndFreedomTest.snapshot());
  expect(info.webgl).toContain('WebGL');
  expect(info.location).toBe('town');
  expect(info.townVisible).toBe(true);
  expect(info.deerAlive).toBeGreaterThan(0);
  expect(pageErrors).toEqual([]);
  await page.screenshot({ path: 'test-results/dry-creek.png' });
});

test('player can enter and leave the 3D saloon', async ({ page }) => {
  await page.goto('/?e2e=1');
  await expect.poll(() => page.evaluate(() => !!window.__dustAndFreedomTest)).toBe(true);
  // The game intentionally debounces interaction for 280ms after startup.
  await page.waitForTimeout(350);
  await page.evaluate(() => window.__dustAndFreedomTest.teleport(-14, -8));
  await page.keyboard.press('e');

  await expect.poll(() => page.evaluate(() => window.__dustAndFreedomTest.snapshot().location)).toBe('saloon');
  let info = await page.evaluate(() => window.__dustAndFreedomTest.snapshot());
  expect(info.saloonVisible).toBe(true);
  expect(info.townVisible).toBe(false);
  expect(info.playerInSaloon).toBe(true);
  await page.screenshot({ path: 'test-results/saloon-interior.png' });

  await page.evaluate(() => window.__dustAndFreedomTest.teleport(0, 8));
  await page.keyboard.press('e');
  await expect.poll(() => page.evaluate(() => window.__dustAndFreedomTest.snapshot().location)).toBe('town');
  info = await page.evaluate(() => window.__dustAndFreedomTest.snapshot());
  expect(info.townVisible).toBe(true);
  expect(info.saloonVisible).toBe(false);
});

test('player can mount the horse and fire a shot', async ({ page }) => {
  await page.goto('/?e2e=1');
  await expect.poll(() => page.evaluate(() => !!window.__dustAndFreedomTest)).toBe(true);
  await page.waitForTimeout(350);
  await page.evaluate(() => {
    const testApi = window.__dustAndFreedomTest;
    const horse = { x: 18, z: 18.5 };
    testApi.teleport(horse.x, horse.z);
  });
  await page.keyboard.press('e');
  await expect.poll(() => page.evaluate(() => window.__dustAndFreedomTest.snapshot().mounted)).toBe(true);

  const ammoBefore = await page.evaluate(() => window.__dustAndFreedomTest.snapshot().ammo);
  await page.evaluate(() => window.__dustAndFreedomTest.shoot());
  const ammoAfter = await page.evaluate(() => window.__dustAndFreedomTest.snapshot().ammo);
  expect(ammoAfter).toBe(ammoBefore - 1);
});
