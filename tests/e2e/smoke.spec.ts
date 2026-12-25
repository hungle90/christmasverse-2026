import { expect, test } from '@playwright/test';

test.describe('Christmasverse 2026 smoke tests', () => {
  test('skips intro, opens Advent Calendar with 24 playable experiences', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/Merry Christmas 2026|Giáng sinh an lành 2026/i)).toBeVisible();

    await page.getByRole('button', { name: /Skip Intro|Bỏ qua mở đầu/i }).click();
    await page.getByRole('button', { name: /Advent|Lịch Advent/i }).click();

    const cards = page.locator('#experiences-grid a[href^="/play/"]');
    await expect(cards).toHaveCount(24);
  });

  test('loads key app routes cleanly', async ({ page }) => {
    await page.goto('/play/01');
    await expect(page.getByText(/Crystal Garden|Vườn Tinh Thể/i)).toBeVisible();

    await page.goto('/greeting-card');
    await expect(page.getByRole('heading', { name: /Greeting Card|Xưởng Thiệp/i })).toBeVisible();

    await page.goto('/collection');
    await expect(page.getByRole('heading', { name: /Collection|Bộ Sưu Tập/i })).toBeVisible();

    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: /Settings|Cài đặt/i })).toBeVisible();
  });
});
