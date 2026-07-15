import { test, expect } from '@playwright/test';
import { MainPage } from '../pages/MainPage'

test.describe('Checking for health checks', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/');
  })
  test('has title', async ({page}) => {
    const mainPage = new MainPage(page)
    await expect(page).toHaveTitle(mainPage.pageTitle);
    await expect(mainPage.fileInput).toBeVisible()
  });
})