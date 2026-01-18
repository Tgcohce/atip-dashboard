import * as cheerio from 'cheerio';
import { eq } from 'drizzle-orm';
import { db, ijfRecords } from '../db';

const IJF_BASE_URL = 'https://theijf.org';
const IJF_DATABASE_URL = `${IJF_BASE_URL}/open-by-default`;

export class IJFScraper {
  /**
   * Scrapes IJF database using HTTP requests + Cheerio
   * No browser automation needed
   */
  async scrapeDatabase(): Promise<{ total: number; saved: number; skipped: number; error?: string; message?: string; ijfUrl?: string }> {
    console.log(`Scraping IJF database: ${IJF_DATABASE_URL}`);
    
    try {
      // Fetch the page HTML
      const html = await this.fetchPage(IJF_DATABASE_URL);
      const $ = cheerio.load(html);

      const records: any[] = [];

      // STRATEGY 1: Try to find records in tables
      $('table tr').each((i, elem) => {
        if (i === 0) return; // Skip header
        
        const $row = $(elem);
        const cells = $row.find('td');
        
        if (cells.length > 0) {
          const record = {
            title: $(cells[0]).text().trim(),
            organization: $(cells[1])?.text().trim(),
            url: $(cells[0]).find('a').attr('href'),
            description: $(cells[2])?.text().trim(),
          };
          
          if (record.title) {
            records.push(record);
          }
        }
      });

      // STRATEGY 2: Try to find records in article/card layouts
      $('article, .card, .record, .post, .entry').each((i, elem) => {
        const $elem = $(elem);
        const title = $elem.find('h1, h2, h3, h4, .title, .entry-title').first().text().trim();
        const description = $elem.find('p, .description, .excerpt, .summary').first().text().trim();
        const link = $elem.find('a').first().attr('href');
        const org = $elem.find('.organization, .department, .agency').first().text().trim();
        
        if (title && title.length > 10) {
          records.push({
            title,
            description,
            organization: org,
            url: link,
          });
        }
      });

      // STRATEGY 3: Try to find records in list items with links
      $('ul li, ol li').each((i, elem) => {
        const $elem = $(elem);
        const $link = $elem.find('a').first();
        const title = $link.text().trim() || $elem.text().trim();
        const link = $link.attr('href');
        
        // Only include if it looks like a meaningful record (not nav links)
        if (title && title.length > 20 && link && !link.includes('#') && !link.includes('mailto:')) {
          records.push({
            title,
            url: link,
          });
        }
      });

      // STRATEGY 4: Look for WordPress-style posts
      $('.post, .hentry').each((i, elem) => {
        const $elem = $(elem);
        const title = $elem.find('.entry-title, h2.title').first().text().trim();
        const link = $elem.find('.entry-title a, h2.title a').first().attr('href');
        const description = $elem.find('.entry-content, .post-content').first().text().trim().substring(0, 500);
        
        if (title) {
          records.push({
            title,
            url: link,
            description,
          });
        }
      });

      console.log(`Found ${records.length} potential records using ${[1,2,3,4].length} strategies`);

      // Save records to database
      let saved = 0;
      let skipped = 0;

      for (const record of records) {
        try {
          const ijfId = this.generateIJFId(record.title, record.organization);
          
          // Check if already exists
          const existing = await db.query.ijfRecords.findFirst({
            where: (rec, { eq }) => eq(rec.ijfId, ijfId),
          });

          if (existing) {
            skipped++;
            continue;
          }

          // Normalize URL
          let fullUrl = record.url;
          if (fullUrl && !fullUrl.startsWith('http')) {
            fullUrl = `${IJF_BASE_URL}${fullUrl.startsWith('/') ? '' : '/'}${fullUrl}`;
          }

          await db.insert(ijfRecords).values({
            ijfId,
            title: record.title,
            description: record.description || null,
            organization: record.organization || null,
            url: fullUrl || null,
            documentUrl: null,
            releasedDate: null,
            imported: false,
            metadata: JSON.stringify(record),
          });

          saved++;
          console.log(`Saved: ${record.title.substring(0, 60)}...`);
        } catch (error) {
          console.error(`Failed to save record:`, error);
        }
      }

      console.log(`Scraping complete: ${saved} saved, ${skipped} skipped`);
      
      return {
        total: records.length,
        saved,
        skipped,
      };

    } catch (error: any) {
      console.error('Scraping error:', error.message);
      return {
        total: 0,
        saved: 0,
        skipped: 0,
        error: error.message,
        message: 'Failed to scrape IJF database. The website structure may have changed.',
        ijfUrl: IJF_DATABASE_URL,
      };
    }
  }

  /**
   * Scrape detailed information for a specific record
   */
  async scrapeRecordDetails(recordId: number) {
    const record = await db.query.ijfRecords.findFirst({
      where: (rec, { eq }) => eq(rec.id, recordId),
    });

    if (!record || !record.url) {
      throw new Error('Record not found or has no URL');
    }

    console.log(`Scraping details for: ${record.title}`);
    
    const html = await this.fetchPage(record.url);
    const $ = cheerio.load(html);

    // Look for document links (PDFs, DOCs, etc.)
    const documentLinks: string[] = [];
    
    $('a[href$=".pdf"], a[href$=".doc"], a[href$=".docx"], a[href*="download"]').each((i, elem) => {
      const href = $(elem).attr('href');
      if (href) {
        let fullUrl = href;
        if (!fullUrl.startsWith('http')) {
          fullUrl = `${IJF_BASE_URL}${fullUrl.startsWith('/') ? '' : '/'}${fullUrl}`;
        }
        documentLinks.push(fullUrl);
      }
    });

    // Extract additional metadata
    const description = $('meta[name="description"]').attr('content') || 
                       $('.description, .summary, .entry-content').first().text().trim().substring(0, 500);
    
    const dateStr = $('.date, .released, time, .published').first().text().trim();
    const releasedDate = dateStr ? new Date(dateStr) : null;

    // Update record
    await db.update(ijfRecords)
      .set({
        description: description || record.description,
        documentUrl: documentLinks[0] || null,
        releasedDate: releasedDate,
        metadata: JSON.stringify({
          ...(record.metadata ? JSON.parse(record.metadata) : {}),
          documentLinks,
          scrapedDetailsAt: new Date().toISOString(),
        }),
      })
      .where(eq(ijfRecords.id, recordId));

    console.log(`Updated record ${recordId} with details`);
    
    return {
      documentLinks,
      description,
      releasedDate,
    };
  }

  /**
   * Fetch a page via HTTP GET
   */
  private async fetchPage(url: string): Promise<string> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
    }

    return await response.text();
  }

  private generateIJFId(title: string, organization?: string): string {
    const crypto = require('crypto');
    const str = `${title}-${organization || ''}`.toLowerCase();
    return crypto.createHash('md5').update(str).digest('hex').substring(0, 16);
  }

  async close() {
    // No resources to clean up
  }

  isStubMode(): boolean {
    return false; // No longer using stub mode
  }

  /**
   * Download document from IJF record
   */
  async downloadDocument(recordId: number): Promise<string | null> {
    const record = await db.query.ijfRecords.findFirst({
      where: (rec, { eq }) => eq(rec.id, recordId),
    });

    if (!record || !record.documentUrl) {
      return null;
    }

    try {
      const response = await fetch(record.documentUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to download: ${response.status}`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      const fs = require('fs');
      const path = require('path');

      const ext = path.extname(record.documentUrl) || '.pdf';
      const filename = `ijf-${recordId}-${Date.now()}${ext}`;
      const documentsPath = process.env.DOCUMENTS_PATH || './data/documents';
      const filePath = path.join(documentsPath, filename);

      fs.writeFileSync(filePath, buffer);
      console.log(`Downloaded document: ${filePath}`);

      return filePath;
    } catch (error: any) {
      console.error(`Failed to download document:`, error.message);
      return null;
    }
  }
}

// Run scraper
export async function runIJFScraper() {
  const scraper = new IJFScraper();
  
  try {
    const result = await scraper.scrapeDatabase();
    console.log('IJF scraping results:', result);
    return result;
  } finally {
    await scraper.close();
  }
}

// Run as standalone script
if (require.main === module) {
  console.log('Starting IJF scraper...');
  runIJFScraper()
    .then(() => {
      console.log('Scraping complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Scraping failed:', error);
      process.exit(1);
    });
}
