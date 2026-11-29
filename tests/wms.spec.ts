import { expect, test, type Page } from '@playwright/test';

const ADMIN_USER = process.env.EVAL_ADMIN_USERNAME || 'demo_admin';
const ADMIN_PASS = process.env.EVAL_ADMIN_PASSWORD || 'admin!17';
const AUDITOR_USER = process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor';
const AUDITOR_PASS = process.env.EVAL_AUDITOR_PASSWORD || 'auditor!17';
const TECH_USER = process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician';
const TECH_PASS = process.env.EVAL_TECHNICIAN_PASSWORD || 'tech!17';

async function loginAs(page: Page, username: string, password: string) {
  await page.goto('/login');
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByTestId('current-username')).toHaveText(username);
}

test.describe('Warehouse Management System E2E', () => {
  test('technician can load and unload a pallet on the 5x5 map', async ({ page }) => {
    await loginAs(page, TECH_USER, TECH_PASS);
    await expect(page.getByTestId('current-role')).toHaveText('TECHNICIAN');

    // Transfer point A1 is clearly distinguished
    await expect(page.getByTestId('cell-A1')).toContainText('Transfer');

    // Open Load dialog and load a unique pallet into free slot E5
    const palletNum = `PLT-E2E-${Date.now()}`;
    await page.getByTestId('open-load-btn').click();
    await page.getByLabel('Pallet Number').fill(palletNum);
    await page.getByLabel('Barcode').fill('990011223344');
    await page.getByLabel('Item / Product Name').fill('Playwright Test Motor');
    await page.getByLabel('Quantity').fill('5');
    await page.getByLabel('Destination').selectOption('E5');
    await page.getByRole('button', { name: 'Submit Load' }).click();

    await expect(page.getByTestId('cell-E5')).toContainText('Occupied');
    await expect(page.getByTestId('cell-E5')).toContainText(palletNum);

    // Select E5, inspect details, and unload
    await page.getByTestId('cell-E5').click();
    await expect(page.getByTestId('detail-pallet-number')).toHaveText(palletNum);
    await page.getByTestId('unload-btn').click();

    await expect(page.getByTestId('cell-E5')).toContainText('Free');
  });

  test('auditor has read-only map access, 7-day dashboard, and shuttle view', async ({ page }) => {
    await loginAs(page, AUDITOR_USER, AUDITOR_PASS);
    await expect(page.getByTestId('current-role')).toHaveText('AUDITOR');

    // Stock operations are hidden for auditor
    await expect(page.getByTestId('open-load-btn')).toHaveCount(0);

    // Auditor dashboard
    await page.getByRole('link', { name: 'Auditor Dashboard' }).click();
    await expect(page.getByTestId('stat-occupied')).toBeVisible();
    await expect(page.getByTestId('stat-free')).toBeVisible();
    await expect(page.getByTestId('history-chart')).toBeVisible();

    // Shuttle status
    await page.getByRole('link', { name: 'Shuttle Status' }).click();
    await expect(page.getByTestId('shuttle-id')).toHaveText('SHUTTLE-01');
    await expect(page.getByTestId('shuttle-battery')).toContainText('%');
  });

  test('admin can access user management', async ({ page }) => {
    await loginAs(page, ADMIN_USER, ADMIN_PASS);
    await expect(page.getByTestId('current-role')).toHaveText('ADMIN');

    await page.getByRole('link', { name: 'User Management' }).click();
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible();
    await expect(page.getByText(TECH_USER)).toBeVisible();
  });
});
