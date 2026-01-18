import { NextRequest, NextResponse } from 'next/server';
import { IJFScraper } from '@/lib/scrapers/ijf-scraper';

export async function POST(request: NextRequest) {
  try {
    const { maxRecords = 50 } = await request.json();
    
    console.log('[API] Starting IJF scraper...');
    
    const scraper = new IJFScraper();
    const result = await scraper.scrape({ maxRecords });
    
    return NextResponse.json({
      success: true,
      recordsScraped: result.recordsScraped,
      message: `Successfully scraped ${result.recordsScraped} records`,
    });
  } catch (error) {
    console.error('[API] Scraper error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
