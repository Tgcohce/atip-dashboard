import { db, schema } from '@/lib/db';
import Link from 'next/link';
import { sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function IJFPage() {
  // Get IJF records
  const records = await db
    .select()
    .from(schema.knownRecords)
    .orderBy(sql`${schema.knownRecords.createdAt} DESC`)
    .limit(50);
  
  // Get total count
  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.knownRecords);
  
  const totalRecords = Number(countResult.count);
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Dashboard
          </Link>
        </div>
        
        <div className="bg-white rounded-lg shadow p-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold">IJF Records Database</h1>
              <p className="text-gray-600 mt-2">
                Browse {totalRecords.toLocaleString()} released ATI records from theijf.org
              </p>
            </div>
            
            <Link
              href="/requests/new"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Create Request from Record
            </Link>
          </div>
          
          {totalRecords === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">
                No IJF records found. Run the scraper to import records:
              </p>
              <code className="bg-gray-100 px-4 py-2 rounded">
                npm run scrape:ijf
              </code>
            </div>
          ) : (
            <div className="space-y-4">
              {records.map((record) => (
                <div
                  key={record.id}
                  className="border rounded-lg p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {record.title}
                      </h3>
                      
                      <div className="flex gap-4 text-sm text-gray-600 mb-3">
                        <span className="font-medium">{record.department}</span>
                        {record.year && <span>{record.year}</span>}
                        {record.releaseDate && (
                          <span>Released: {new Date(record.releaseDate).toLocaleDateString()}</span>
                        )}
                      </div>
                      
                      {record.summary && (
                        <p className="text-gray-700 mb-3">{record.summary}</p>
                      )}
                      
                      <div className="flex gap-2">
                        {record.pdfUrl && (
                          <a
                            href={record.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            View PDF →
                          </a>
                        )}
                      </div>
                    </div>
                    
                    <Link
                      href={`/requests/new?ijfRecordId=${record.id}`}
                      className="ml-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 whitespace-nowrap"
                    >
                      Create Similar Request
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
