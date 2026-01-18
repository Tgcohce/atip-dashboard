import { db, schema } from '@/lib/db';
import Link from 'next/link';
import { sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function DocumentsPage() {
  // Get all documents with request info
  const documents = await db
    .select({
      document: schema.documents,
      request: schema.requests,
    })
    .from(schema.documents)
    .leftJoin(schema.requests, sql`${schema.documents.requestId} = ${schema.requests.id}`)
    .orderBy(sql`${schema.documents.createdAt} DESC`)
    .limit(100);
  
  // Get total count
  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.documents);
  
  const totalDocuments = Number(countResult.count);
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Dashboard
          </Link>
        </div>
        
        <div className="bg-white rounded-lg shadow p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Documents</h1>
            <p className="text-gray-600 mt-2">
              {totalDocuments} document{totalDocuments !== 1 ? 's' : ''} extracted from government responses
            </p>
          </div>
          
          {totalDocuments === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 mb-4">
                No documents yet. Documents will appear here when you receive government responses.
              </p>
              <Link
                href="/requests/new"
                className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                Create Your First Request
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {documents.map(({ document, request }) => (
                <div
                  key={document.id}
                  className="border rounded-lg p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {document.originalFilename}
                        </h3>
                        
                        {document.isPublished && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                            Published
                          </span>
                        )}
                      </div>
                      
                      {request && (
                        <p className="text-sm text-gray-600 mb-2">
                          Request: <span className="font-medium">{request.subject}</span>
                        </p>
                      )}
                      
                      <div className="flex gap-4 text-sm text-gray-500">
                        <span>{document.mimeType}</span>
                        {document.fileSize && (
                          <span>{formatFileSize(document.fileSize)}</span>
                        )}
                        {document.documentType && (
                          <span className="capitalize">{document.documentType.replace('_', ' ')}</span>
                        )}
                        <span>
                          {new Date(document.createdAt || '').toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    <div className="ml-4 flex gap-2">
                      <a
                        href={`/data/documents/${document.filename}`}
                        download
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Download
                      </a>
                      
                      {request && (
                        <Link
                          href={`/requests/${request.requestId}`}
                          className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                        >
                          View Request
                        </Link>
                      )}
                    </div>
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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
