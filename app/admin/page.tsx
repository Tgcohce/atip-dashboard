'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface SystemStatus {
  database: boolean;
  emailConfigured: boolean;
  cloudflareConfigured: boolean;
  ijfRecordsCount: number;
}

export default function AdminPage() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [scraperLoading, setScraperLoading] = useState(false);
  const [scraperResult, setScraperResult] = useState<string>('');
  
  const [emailConfig, setEmailConfig] = useState({
    emailDomain: '',
    webhookSecret: '',
    requesterName: '',
    requesterEmail: '',
  });
  
  useEffect(() => {
    loadStatus();
  }, []);
  
  const loadStatus = async () => {
    try {
      console.log('[Admin] Fetching status...');
      const response = await fetch('/api/admin/status');
      console.log('[Admin] Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log('[Admin] Data received:', data);
      setStatus(data);
      
      // Load config
      setEmailConfig({
        emailDomain: data.config?.emailDomain || '',
        webhookSecret: data.config?.webhookSecret || '',
        requesterName: data.config?.requesterName || '',
        requesterEmail: data.config?.requesterEmail || '',
      });
    } catch (error) {
      console.error('[Admin] Failed to load status:', error);
      // Set default status to allow page to render
      setStatus({
        database: false,
        emailConfigured: false,
        cloudflareConfigured: false,
        ijfRecordsCount: 0,
      });
    } finally {
      setLoading(false);
    }
  };
  
  const runIJFScraper = async () => {
    setScraperLoading(true);
    setScraperResult('');
    
    try {
      const maxRecords = parseInt(prompt('How many records to scrape? (e.g., 50)') || '50');
      
      const response = await fetch('/api/admin/scrape-ijf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxRecords }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setScraperResult(`✅ Success! Scraped ${data.recordsScraped} records from IJF`);
        await loadStatus(); // Refresh status
      } else {
        setScraperResult(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setScraperResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setScraperLoading(false);
    }
  };
  
  const saveEmailConfig = async () => {
    try {
      const response = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailConfig),
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('✅ Configuration saved! Restart the server for changes to take effect.');
        await loadStatus();
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      alert(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading system status...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">System Administration</h1>
            <p className="text-gray-600 mt-2">Configure and manage your ATI automation system</p>
          </div>
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Dashboard
          </Link>
        </div>
        
        {/* System Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">System Status</h2>
          
          <div className="space-y-3">
            <StatusRow
              label="Database"
              status={status?.database || false}
              description="SQLite database with 6 tables"
            />
            <StatusRow
              label="Email Domain"
              status={status?.emailConfigured || false}
              description={status?.emailConfigured ? emailConfig.emailDomain : 'Not configured'}
            />
            <StatusRow
              label="Cloudflare Worker"
              status={status?.cloudflareConfigured || false}
              description="Email routing worker"
            />
            <StatusRow
              label="IJF Records"
              status={(status?.ijfRecordsCount || 0) > 0}
              description={`${status?.ijfRecordsCount || 0} records in database`}
            />
          </div>
        </div>
        
        {/* Email Configuration */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Email Configuration</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Domain *
              </label>
              <input
                type="text"
                value={emailConfig.emailDomain}
                onChange={(e) => setEmailConfig({ ...emailConfig, emailDomain: e.target.value })}
                placeholder="ati.yourdomain.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              />
              <p className="text-sm text-gray-500 mt-1">
                Domain for unique email addresses (e.g., req-abc123@ati.yourdomain.com)
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Webhook Secret *
              </label>
              <input
                type="password"
                value={emailConfig.webhookSecret}
                onChange={(e) => setEmailConfig({ ...emailConfig, webhookSecret: e.target.value })}
                placeholder="Generate with: openssl rand -hex 32"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              />
              <p className="text-sm text-gray-500 mt-1">
                Secret key for Cloudflare Worker authentication
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                value={emailConfig.requesterName}
                onChange={(e) => setEmailConfig({ ...emailConfig, requesterName: e.target.value })}
                placeholder="John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Email *
              </label>
              <input
                type="email"
                value={emailConfig.requesterEmail}
                onChange={(e) => setEmailConfig({ ...emailConfig, requesterEmail: e.target.value })}
                placeholder="john@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              />
              <p className="text-sm text-gray-500 mt-1">
                Default email for personal correspondence
              </p>
            </div>
            
            <button
              onClick={saveEmailConfig}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 font-medium"
            >
              Save Configuration
            </button>
          </div>
        </div>
        
        {/* Cloudflare Setup */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Cloudflare Email Worker Setup</h2>
          
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-700 mb-4">
              To enable automatic email processing, you need to deploy a Cloudflare Worker and set up email routing.
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-blue-900 mb-2">Step 1: Install Cloudflare CLI</h3>
              <code className="bg-blue-100 px-2 py-1 rounded text-sm">
                npm install -g wrangler
              </code>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-blue-900 mb-2">Step 2: Deploy Worker</h3>
              <pre className="bg-blue-100 px-3 py-2 rounded text-sm overflow-x-auto">
{`cd cloudflare-email-worker
npm install
wrangler login
wrangler deploy`}
              </pre>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-blue-900 mb-2">Step 3: Set Secrets</h3>
              <pre className="bg-blue-100 px-3 py-2 rounded text-sm overflow-x-auto">
{`wrangler secret put WEBHOOK_URL
# Enter: ${typeof window !== 'undefined' ? window.location.origin : 'https://your-app.com'}/api/webhooks/email-received

wrangler secret put WEBHOOK_SECRET
# Enter: ${emailConfig.webhookSecret || 'your-webhook-secret'}`}
              </pre>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Step 4: Configure Email Routing</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
                <li>Go to Cloudflare Dashboard → Email → Email Routing</li>
                <li>Add your domain: <code className="bg-blue-100 px-1 rounded">{emailConfig.emailDomain || 'ati.yourdomain.com'}</code></li>
                <li>Verify domain (add DNS records)</li>
                <li>Create catch-all route: <code className="bg-blue-100 px-1 rounded">*@{emailConfig.emailDomain || 'ati.yourdomain.com'}</code> → Worker → ati-email-worker</li>
              </ol>
            </div>
          </div>
        </div>
        
        {/* IJF Scraper */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">IJF Records Scraper</h2>
          
          <p className="text-gray-700 mb-4">
            Import released ATI records from theijf.org database. This will take a few minutes depending on how many records you want to scrape.
          </p>
          
          <div className="flex gap-4 items-center">
            <button
              onClick={runIJFScraper}
              disabled={scraperLoading}
              className="bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {scraperLoading ? 'Scraping...' : 'Run IJF Scraper'}
            </button>
            
            {scraperLoading && (
              <div className="flex items-center gap-2 text-gray-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600"></div>
                <span>Scraping records... This may take a few minutes</span>
              </div>
            )}
          </div>
          
          {scraperResult && (
            <div className={`mt-4 p-4 rounded-lg ${
              scraperResult.startsWith('✅') 
                ? 'bg-green-100 border border-green-200 text-green-800' 
                : 'bg-red-100 border border-red-200 text-red-800'
            }`}>
              {scraperResult}
            </div>
          )}
        </div>
        
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/ijf"
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-center"
            >
              <h3 className="font-semibold text-gray-900 mb-1">Browse IJF Records</h3>
              <p className="text-sm text-gray-600">{status?.ijfRecordsCount || 0} records available</p>
            </Link>
            
            <Link
              href="/requests/new"
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition text-center"
            >
              <h3 className="font-semibold text-gray-900 mb-1">Create Request</h3>
              <p className="text-sm text-gray-600">Submit new ATI request</p>
            </Link>
            
            <a
              href={`/data/ati.db`}
              download
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-center"
            >
              <h3 className="font-semibold text-gray-900 mb-1">Download Database</h3>
              <p className="text-sm text-gray-600">Backup SQLite database</p>
            </a>
            
            <button
              onClick={() => {
                if (confirm('Are you sure you want to restart the server? This will stop all operations.')) {
                  alert('Please manually restart the server: npm run dev');
                }
              }}
              className="p-4 border-2 border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition text-center"
            >
              <h3 className="font-semibold text-gray-900 mb-1">Restart Server</h3>
              <p className="text-sm text-gray-600">Apply config changes</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusRow({ label, status, description }: { label: string; status: boolean; description: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1">
        <div className="font-medium text-gray-900">{label}</div>
        <div className="text-sm text-gray-500">{description}</div>
      </div>
      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
        status 
          ? 'bg-green-100 text-green-800' 
          : 'bg-yellow-100 text-yellow-800'
      }`}>
        {status ? '✓ Configured' : '⚠ Not Configured'}
      </div>
    </div>
  );
}
