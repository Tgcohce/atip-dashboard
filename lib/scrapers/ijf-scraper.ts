import { chromium } from 'playwright';
import { db, schema } from '@/lib/db';
import { eq } from 'drizzle-orm';

interface IJFRecord {
  ijfId: string;
  title: string;
  department: string;
  year: string;
  summary: string;
  pdfUrl?: string;
  releaseDate?: string;
  requestDate?: string;
  completionDate?: string;
}

export class IJFScraper {
  private baseUrl = 'https://theijf.org/open-by-default';
  
  async scrape(options: { maxRecords?: number; startPage?: number } = {}) {
    const { maxRecords = 100, startPage = 1 } = options;
    
    console.log(`[IJF Scraper] Starting scrape from page ${startPage}, max ${maxRecords} records`);
    
    // Ensure IJF source exists
    const source = await this.ensureSource();
    
    const browser = await chromium.launch({
      headless: true,
    });
    
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    });
    
    const page = await context.newPage();
    
    try {
      let currentPage = startPage;
      let totalScraped = 0;
      let hasMore = true;
      
      while (hasMore && totalScraped < maxRecords) {
        console.log(`[IJF Scraper] Loading page ${currentPage}...`);
        
        await page.goto(`${this.baseUrl}?page=${currentPage}`, {
          waitUntil: 'networkidle',
          timeout: 60000,
        });
        
        // Wait for content to load (Next.js client-side rendering)
        await page.waitForSelector('[data-testid="record-card"], .record-item, article', {
          timeout: 30000,
        }).catch(() => {
          console.log('[IJF Scraper] Timeout waiting for records, trying alternate selectors...');
        });
        
        // Give extra time for JavaScript to render
        await page.waitForTimeout(2000);
        
        // Extract records from current page
        const records = await page.evaluate(() => {
          const items: IJFRecord[] = [];
          
          // Try multiple selector strategies for Next.js apps
          const selectors = [
            '[data-testid="record-card"]',
            '.record-item',
            'article',
            '[class*="record"]',
            '[class*="card"]'
          ];
          
          let elements: Element[] = [];
          for (const selector of selectors) {
            elements = Array.from(document.querySelectorAll(selector));
            if (elements.length > 0) break;
          }
          
          console.log(`Found ${elements.length} potential record elements`);
          
          elements.forEach((el, idx) => {
            try {
              // Extract data (adjust selectors based on actual IJF HTML)
              const titleEl = el.querySelector('h1, h2, h3, [class*="title"]');
              const departmentEl = el.querySelector('[class*="department"], [data-label="department"]');
              const yearEl = el.querySelector('[class*="year"], [data-label="year"]');
              const summaryEl = el.querySelector('p, [class*="summary"], [class*="description"]');
              const linkEl = el.querySelector('a[href*="pdf"], a[href*="download"]');
              
              const title = titleEl?.textContent?.trim();
              if (!title) return; // Skip if no title
              
              const record: IJFRecord = {
                ijfId: `ijf-${Date.now()}-${idx}`, // Temporary ID, replace with actual IJF ID if available
                title: title,
                department: departmentEl?.textContent?.trim() || 'Unknown',
                year: yearEl?.textContent?.trim() || new Date().getFullYear().toString(),
                summary: summaryEl?.textContent?.trim() || '',
                pdfUrl: linkEl?.getAttribute('href') || undefined,
              };
              
              items.push(record);
            } catch (err) {
              console.error('Error extracting record:', err);
            }
          });
          
          return items;
        });
        
        console.log(`[IJF Scraper] Found ${records.length} records on page ${currentPage}`);
        
        if (records.length === 0) {
          hasMore = false;
          break;
        }
        
        // Save records to database
        for (const record of records) {
          if (totalScraped >= maxRecords) break;
          
          try {
            // Check if record already exists
            const existing = await db.select()
              .from(schema.knownRecords)
              .where(eq(schema.knownRecords.ijfId, record.ijfId))
              .limit(1);
            
            if (existing.length === 0) {
              await db.insert(schema.knownRecords).values({
                sourceId: source.id,
                ijfId: record.ijfId,
                title: record.title,
                department: record.department,
                year: record.year,
                summary: record.summary,
                pdfUrl: record.pdfUrl,
                releaseDate: record.releaseDate,
                requestDate: record.requestDate,
                completionDate: record.completionDate,
              });
              
              totalScraped++;
              console.log(`[IJF Scraper] Saved: ${record.title} (${totalScraped}/${maxRecords})`);
            } else {
              console.log(`[IJF Scraper] Skipped duplicate: ${record.ijfId}`);
            }
          } catch (err) {
            console.error(`[IJF Scraper] Error saving record:`, err);
          }
        }
        
        // Check for next page button
        const hasNextPage = await page.evaluate(() => {
          const nextButton = document.querySelector('button[aria-label*="next"], a[aria-label*="next"], [class*="next"]');
          return nextButton && !nextButton.hasAttribute('disabled');
        });
        
        if (!hasNextPage || totalScraped >= maxRecords) {
          hasMore = false;
        } else {
          currentPage++;
          await page.waitForTimeout(1000); // Rate limiting
        }
      }
      
      // Update source record count
      await db.update(schema.sources)
        .set({ 
          recordCount: totalScraped,
          lastScraped: new Date().toISOString(),
        })
        .where(eq(schema.sources.id, source.id));
      
      console.log(`[IJF Scraper] Completed! Scraped ${totalScraped} records`);
      
      return { success: true, recordsScraped: totalScraped };
      
    } catch (error) {
      console.error('[IJF Scraper] Error:', error);
      throw error;
    } finally {
      await browser.close();
    }
  }
  
  private async ensureSource() {
    const existing = await db.select()
      .from(schema.sources)
      .where(eq(schema.sources.name, 'IJF'))
      .limit(1);
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    const [source] = await db.insert(schema.sources).values({
      name: 'IJF',
      description: 'International Journal of Freedom - Open By Default Database',
      url: 'https://theijf.org/open-by-default',
      recordCount: 0,
    }).returning();
    
    return source;
  }
}

// CLI execution
if (require.main === module) {
  const scraper = new IJFScraper();
  
  scraper.scrape({ maxRecords: 50 })
    .then((result) => {
      console.log('Scrape complete:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Scrape failed:', error);
      process.exit(1);
    });
}
