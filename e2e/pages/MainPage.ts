import { type Page, type Locator} from '@playwright/test';
import { BasePage } from './BasePage';

export class MainPage extends BasePage {
    readonly pageTitle: string;
    readonly fileInput: Locator;

    constructor(page: Page) {
        super(page);
        this.pageTitle = "Photo Mosaic"
        this.fileInput = page.locator('#file-input');
    }

    async uploadImage(filePath: string): Promise<void> {
        await this.fileInput.setInputFiles(filePath);
    }
}