import { db, requests } from '../db';
import { DEPARTMENT_TEMPLATES } from '../config/department-templates';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import * as cheerio from 'cheerio';

export interface FormConfig {
  url: string;
  actionUrl?: string; // The actual POST endpoint
  method?: string; // GET or POST
  fields: {
    [key: string]: {
      selector: string;
      name?: string; // The actual form field name attribute
      type: 'input' | 'textarea' | 'select' | 'radio' | 'checkbox';
    };
  };
  submitButton: string;
}

// Load department templates as form configs
export const FORM_CONFIGS: { [department: string]: FormConfig } = Object.entries(DEPARTMENT_TEMPLATES)
  .reduce((acc, [key, template]) => {
    acc[key] = {
      url: template.url,
      fields: template.fields as any,
      submitButton: template.submitButton,
    };
    return acc;
  }, {} as { [key: string]: FormConfig });

export class FormFiller {
  /**
   * Fills an ATI form by making an HTTP POST request directly
   * No browser automation - just HTTP requests
   */
  async fillForm(requestId: number) {
    const request = await db.query.requests.findFirst({
      where: (req, { eq }) => eq(req.id, requestId),
    });

    if (!request) {
      throw new Error(`Request ${requestId} not found`);
    }

    const formConfig = FORM_CONFIGS[request.department] || FORM_CONFIGS['federal-standard'];
    
    if (!formConfig.url) {
      throw new Error(`No form URL configured for department: ${request.department}. Please update the request with a form URL.`);
    }

    // Extract name parts
    const nameParts = request.requesterName.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const formData: Record<string, string> = {
      firstName,
      lastName,
      email: request.requesterEmail,
      subject: request.subject,
      description: request.description || request.subject,
    };

    console.log(`Analyzing form at: ${formConfig.url}`);

    try {
      // Step 1: Fetch the form HTML to discover actual field names and form action
      const formHTML = await this.fetchFormHTML(formConfig.url);
      const formMeta = this.parseFormMetadata(formHTML);

      console.log(`Form action: ${formMeta.action}`);
      console.log(`Form method: ${formMeta.method}`);
      console.log(`Discovered ${Object.keys(formMeta.fields).length} fields`);

      // Step 2: Map our data to actual form field names
      const postData = this.mapFormData(formData, formMeta.fields, formConfig);

      // Add any hidden fields (CSRF tokens, etc.)
      Object.assign(postData, formMeta.hiddenFields);

      console.log('Prepared form data:', Object.keys(postData));

      // Step 3: Submit the form via HTTP POST
      const submitResult = await this.submitFormHTTP(
        formMeta.action || formConfig.url,
        postData,
        formMeta.method
      );

      // Step 4: Extract reference number from response
      const referenceNumber = this.extractReferenceNumber(submitResult.html);

      // Update database
      await db.update(requests)
        .set({
          formUrl: formConfig.url,
          formData: JSON.stringify(formData),
          referenceNumber: referenceNumber || undefined,
          status: 'submitted',
          submittedAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(requests.id, requestId));

      console.log(`Form submitted for request ${requestId}`);
      if (referenceNumber) {
        console.log(`Reference number: ${referenceNumber}`);
      }
      
      return {
        success: true,
        referenceNumber,
        formData: postData,
        responseUrl: submitResult.finalUrl,
      };

    } catch (error: any) {
      console.error('Form submission failed:', error.message);
      
      // Save the prepared data anyway
      await db.update(requests)
        .set({
          formUrl: formConfig.url,
          formData: JSON.stringify(formData),
          status: 'draft',
          updatedAt: new Date(),
        })
        .where(eq(requests.id, requestId));

      throw new Error(`Failed to submit form: ${error.message}`);
    }
  }

  /**
   * Fetch form HTML via HTTP GET
   */
  private async fetchFormHTML(url: string): Promise<string> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch form: ${response.status} ${response.statusText}`);
    }

    return await response.text();
  }

  /**
   * Parse form HTML to discover:
   * - Form action URL
   * - Form method (POST/GET)
   * - All form fields and their names
   * - Hidden fields (CSRF tokens, etc.)
   */
  private parseFormMetadata(html: string): {
    action: string;
    method: string;
    fields: Record<string, { type: string; name: string; value?: string }>;
    hiddenFields: Record<string, string>;
  } {
    const $ = cheerio.load(html);
    
    // Find the main form (usually first form or form with specific class)
    const $form = $('form').first();
    
    const action = $form.attr('action') || '';
    const method = ($form.attr('method') || 'post').toUpperCase();

    const fields: Record<string, any> = {};
    const hiddenFields: Record<string, string> = {};

    // Discover all input fields
    $form.find('input, textarea, select').each((i, elem) => {
      const $elem = $(elem);
      const name = $elem.attr('name');
      const type = $elem.attr('type') || elem.tagName.toLowerCase();
      const value = $elem.attr('value') || '';

      if (!name) return;

      if (type === 'hidden') {
        hiddenFields[name] = value;
      } else {
        fields[name] = {
          type,
          name,
          value,
        };
      }
    });

    return { action, method, fields, hiddenFields };
  }

  /**
   * Map our internal field names to actual form field names
   */
  private mapFormData(
    ourData: Record<string, string>,
    discoveredFields: Record<string, any>,
    formConfig: FormConfig
  ): Record<string, string> {
    const postData: Record<string, string> = {};

    // Try to intelligently match our fields to form fields
    for (const [ourField, ourValue] of Object.entries(ourData)) {
      // First, check if we have a configured selector
      const fieldConfig = formConfig.fields[ourField];
      
      if (fieldConfig) {
        // Try to extract field name from selector
        const nameMatch = fieldConfig.selector.match(/\[name=["']?([^"'\]]+)["']?\]/);
        if (nameMatch && discoveredFields[nameMatch[1]]) {
          postData[nameMatch[1]] = ourValue;
          continue;
        }
      }

      // Fallback: Try common field name patterns
      const possibleNames = [
        ourField, // exact match
        ourField.toLowerCase(),
        ourField.replace(/([A-Z])/g, '_$1').toLowerCase(), // camelCase to snake_case
        ourField.replace(/([A-Z])/g, '-$1').toLowerCase(), // camelCase to kebab-case
      ];

      for (const possibleName of possibleNames) {
        if (discoveredFields[possibleName]) {
          postData[possibleName] = ourValue;
          break;
        }
      }
    }

    return postData;
  }

  /**
   * Submit form data via HTTP POST
   */
  private async submitFormHTTP(
    actionUrl: string,
    data: Record<string, string>,
    method: string = 'POST'
  ): Promise<{ html: string; finalUrl: string }> {
    // Convert data to FormData or URL-encoded format
    const formBody = new URLSearchParams(data);

    const response = await fetch(actionUrl, {
      method,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Referer': actionUrl,
      },
      body: formBody.toString(),
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`Form submission failed: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
    return {
      html,
      finalUrl: response.url,
    };
  }

  /**
   * Extract reference number from confirmation page
   */
  private extractReferenceNumber(html: string): string | null {
    // Common patterns for reference numbers
    const patterns = [
      /reference[\s#:]*([A-Z0-9\-]+)/i,
      /confirmation[\s#:]*([A-Z0-9\-]+)/i,
      /request[\s#:]*([A-Z0-9\-]+)/i,
      /\b([A-Z]{2,4}\-\d{4,6}\-\d{2,6})\b/i,
      /tracking[\s#:]*([A-Z0-9\-]+)/i,
      /ticket[\s#:]*([A-Z0-9\-]+)/i,
    ];

    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    return null;
  }

  isStubMode(): boolean {
    return false; // No longer using stub mode - always use HTTP
  }

  async close() {
    // No browser to close
  }
}

// Helper function to fill and optionally submit a form
export async function autoFillATIForm(requestId: number, submit = true) {
  const filler = new FormFiller();
  
  try {
    const result = await filler.fillForm(requestId);
    return result;
  } finally {
    await filler.close();
  }
}
