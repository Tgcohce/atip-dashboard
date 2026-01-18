import { db, schema } from '@/lib/db';
import { sql } from 'drizzle-orm';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // Get stats
  const stats = await getStats();
  
  // Get recent requests
  const recentRequests = await db
    .select()
    .from(schema.requests)
    .orderBy(sql`${schema.requests.createdAt} DESC`)
    .limit(10);
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              ATI Automation System
            </h1>
            <p className="text-gray-600">
              Automated ATI Records Request Management
            </p>
          </div>
          <Link
            href="/admin"
            className="bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-900"
          >
            ⚙️ Admin
          </Link>
        </header>
        
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Requests"
            value={stats.totalRequests}
            color="blue"
          />
          <StatCard
            title="Active Requests"
            value={stats.activeRequests}
            color="yellow"
          />
          <StatCard
            title="Completed"
            value={stats.completedRequests}
            color="green"
          />
          <StatCard
            title="Documents"
            value={stats.totalDocuments}
            color="purple"
          />
        </div>
        
        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link
            href="/requests/new"
            className="bg-blue-600 text-white p-6 rounded-lg hover:bg-blue-700 transition"
          >
            <h3 className="text-xl font-semibold mb-2">Create New Request</h3>
            <p className="text-blue-100">Submit a new ATI request</p>
          </Link>
          
          <Link
            href="/ijf"
            className="bg-purple-600 text-white p-6 rounded-lg hover:bg-purple-700 transition"
          >
            <h3 className="text-xl font-semibold mb-2">Browse IJF Records</h3>
            <p className="text-purple-100">Search 58k+ released records</p>
          </Link>
          
          <Link
            href="/documents"
            className="bg-green-600 text-white p-6 rounded-lg hover:bg-green-700 transition"
          >
            <h3 className="text-xl font-semibold mb-2">View Documents</h3>
            <p className="text-green-100">Browse released documents</p>
          </Link>
        </div>
        
        {/* Recent Requests */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-semibold mb-4">Recent Requests</h2>
          
          {recentRequests.length === 0 ? (
            <p className="text-gray-500">No requests yet. Create your first request!</p>
          ) : (
            <div className="space-y-4">
              {recentRequests.map((request) => (
                <Link
                  key={request.id}
                  href={`/requests/${request.requestId}`}
                  className="block p-4 border rounded-lg hover:bg-gray-50 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {request.subject}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {request.department}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {request.uniqueEmail}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  const colors = {
    blue: 'bg-blue-100 text-blue-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    green: 'bg-green-100 text-green-800',
    purple: 'bg-purple-100 text-purple-800',
  };
  
  return (
    <div className={`${colors[color as keyof typeof colors]} p-6 rounded-lg`}>
      <h3 className="text-sm font-medium opacity-80">{title}</h3>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    acknowledged: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-600',
  };
  
  return colors[status] || 'bg-gray-100 text-gray-800';
}

async function getStats() {
  const [totalRequests] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.requests);
  
  const [activeRequests] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.requests)
    .where(sql`${schema.requests.status} IN ('submitted', 'acknowledged', 'processing')`);
  
  const [completedRequests] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.requests)
    .where(sql`${schema.requests.status} = 'completed'`);
  
  const [totalDocuments] = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.documents);
  
  return {
    totalRequests: Number(totalRequests.count),
    activeRequests: Number(activeRequests.count),
    completedRequests: Number(completedRequests.count),
    totalDocuments: Number(totalDocuments.count),
  };
}
