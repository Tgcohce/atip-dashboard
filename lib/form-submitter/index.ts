import { chromium, Page } from 'playwright';
import { departmentConfigs, DepartmentConfig } from './department-configs';
import path from 'path';
import fs from 'fs/promises';

export interface FormData {
  name: string;
  email: string;
  address?: string;
  subject: string;
  description: string;
}

export interface SubmissionResult {
  success: boolean;
  confirmationNumber?: string;
  screenshotPath?: string;
  error?: string;
}

export class FormSubmitter {
  private screenshotsDir = path.join(process.cwd(), 'data', 'screenshots');
  
  constructor() {
    // Ensure screenshots directory exists
    fs.mkdir(this.screenshotsDir, { recursive: true }).catch(console.error);
  }
  
  async submitForm(
    departmentId: string,
    formData: FormData,
    customFormUrl?: string
  ): Promise<SubmissionResult> {
    const config = departmentConfigs[departmentId] || departmentConfigs['generic'];
    
    if (customFormUrl) {
      config.formUrl = customFormUrl;
    }
    
    if (!config.formUrl) {
      return {
        success: false,
        error: 'No form URL provided',
      };
    }
    
    console.log(`[Form Submitter] Submitting to ${config.name}...`);
    
    const browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox'],
    });
    
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      viewport: { width: 1920, height: 1080 },
    });
    
    const page = await context.newPage();
    
    try {
      // Navigate to form
      console.log(`[Form Submitter] Loading form: ${config.formUrl}`);
      await page.goto(config.formUrl, {
        waitUntil: 'networkidle',
        timeout: 60000,
      });
      
      // Wait for form to be visible
      await page.waitForLoadState('domcontentloaded');
      await page.waitForTimeout(2000); // Give time for JS to load
      
      // Take initial screenshot
      const screenshotFilename = `form-${Date.now()}-before.png`;
      const screenshotPath = path.join(this.screenshotsDir, screenshotFilename);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`[Form Submitter] Screenshot saved: ${screenshotPath}`);
      
      // Fill form fields
      await this.fillForm(page, config, formData);
      
      // Take screenshot before submit
      const beforeSubmitPath = path.join(this.screenshotsDir, `form-${Date.now()}-filled.png`);
      await page.screenshot({ path: beforeSubmitPath, fullPage: true });
      
      // Submit form
      console.log('[Form Submitter] Submitting form...');
      const submitSelector = config.selectors.submit || 'button[type="submit"]';
      
      if (config.waitForNavigation) {
        await Promise.all([
          page.waitForNavigation({ timeout: 30000 }).catch(() => console.log('No navigation detected')),
          page.click(submitSelector),
        ]);
      } else {
        await page.click(submitSelector);
        await page.waitForTimeout(3000);
      }
      
      // Take screenshot after submit
      const afterSubmitPath = path.join(this.screenshotsDir, `form-${Date.now()}-submitted.png`);
      await page.screenshot({ path: afterSubmitPath, fullPage: true });
      
      // Check for success message
      let confirmationNumber: string | undefined;
      
      if (config.successSelector) {
        const successElement = await page.$(config.successSelector);
        if (!successElement) {
          return {
            success: false,
            error: 'Success message not found',
            screenshotPath: afterSubmitPath,
          };
        }
      }
      
      // Extract confirmation number if available
      if (config.confirmationNumberSelector) {
        const confirmElement = await page.$(config.confirmationNumberSelector);
        if (confirmElement) {
          confirmationNumber = await confirmElement.textContent() || undefined;
          confirmationNumber = confirmationNumber?.trim();
          console.log(`[Form Submitter] Confirmation number: ${confirmationNumber}`);
        }
      }
      
      console.log('[Form Submitter] Form submitted successfully!');
      
      return {
        success: true,
        confirmationNumber,
        screenshotPath: afterSubmitPath,
      };
      
    } catch (error) {
      console.error('[Form Submitter] Error:', error);
      
      // Take error screenshot
      const errorPath = path.join(this.screenshotsDir, `form-${Date.now()}-error.png`);
      await page.screenshot({ path: errorPath, fullPage: true }).catch(() => {});
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        screenshotPath: errorPath,
      };
    } finally {
      await browser.close();
    }
  }
  
  private async fillForm(page: Page, config: DepartmentConfig, formData: FormData) {
    console.log('[Form Submitter] Filling form fields...');
    
    // Fill name
    if (config.selectors.name) {
      await this.fillField(page, config.selectors.name, formData.name, 'Name');
    }
    
    // Fill email (unique email for this request!)
    if (config.selectors.email) {
      await this.fillField(page, config.selectors.email, formData.email, 'Email');
    }
    
    // Fill address (optional)
    if (config.selectors.address && formData.address) {
      await this.fillField(page, config.selectors.address, formData.address, 'Address');
    }
    
    // Fill subject
    if (config.selectors.subject) {
      await this.fillField(page, config.selectors.subject, formData.subject, 'Subject');
    }
    
    // Fill description
    if (config.selectors.description) {
      await this.fillField(page, config.selectors.description, formData.description, 'Description');
    }
  }
  
  private async fillField(page: Page, selector: string, value: string, fieldName: string) {
    try {
      const element = await page.waitForSelector(selector, { timeout: 5000 });
      if (element) {
        await element.fill(value);
        console.log(`[Form Submitter] Filled ${fieldName}`);
      } else {
        console.warn(`[Form Submitter] Field not found: ${fieldName} (${selector})`);
      }
    } catch (error) {
      console.warn(`[Form Submitter] Could not fill ${fieldName}:`, error);
    }
  }
  
  /**
   * Discover form fields on a page (helpful for adding new department configs)
   */
  async discoverFormFields(formUrl: string): Promise<void> {
    console.log(`[Form Submitter] Discovering form fields on: ${formUrl}`);
    
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();
    
    try {
      await page.goto(formUrl, { waitUntil: 'networkidle' });
      
      const fields = await page.evaluate(() => {
        const inputs = Array.from(document.querySelectorAll('input, textarea, select'));
        return inputs.map(el => ({
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute('type'),
          name: el.getAttribute('name'),
          id: el.getAttribute('id'),
          placeholder: el.getAttribute('placeholder'),
          label: el.closest('label')?.textContent?.trim(),
        }));
      });
      
      console.log('Found form fields:');
      console.table(fields);
      
      await page.pause(); // Keep browser open for inspection
    } finally {
      await browser.close();
    }
  }
}
