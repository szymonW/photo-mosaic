import {Page} from "@playwright/test";

class BasePage {
    protected page: Page;

    constructor(page: Page) {
        this.page = page;
    }
}