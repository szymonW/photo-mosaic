import { test, expect } from '@playwright/test';
import { MainPage } from '../pages/MainPage'

test.describe("upload file", () => {
    test.beforeEach(async ({page}) => {
        await page.goto('/');
    })
    test("upload file", async ({page}) => {
        const mainPage = new MainPage(page);
        await mainPage.uploadImage("./data/images/madeira.png")
        // ToDo: add rest of the test
    })
})