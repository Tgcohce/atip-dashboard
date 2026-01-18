'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewRequestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    department: '',
    subject: '',
    description: '',
    requesterName: process.env.NEXT_PUBLIC_REQUESTER_NAME || '',
    requesterEmail: process.env.NEXT_PUBLIC_REQUESTER_EMAIL || '',
    requesterAddress: '',
    formUrl: '',
    autoSubmit: false,
  });
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create request');
      }
      
      // Redirect to home page
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Dashboard
          </Link>
        </div>
        
        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-3xl font-bold mb-6">Create New ATI Request</h1>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Department */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department *
              </label>
              <select
                required
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              >
                <option value="">Select a department</option>
                <option value="justice-canada">Department of Justice Canada</option>
                <option value="health-canada">Health Canada</option>
                <option value="transport-canada">Transport Canada</option>
                <option value="generic">Other Department</option>
              </select>
            </div>
            
            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                placeholder="Brief description of your request"
              />
            </div>
            
            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                required
                rows={6}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                placeholder="Detailed description of the information you're requesting..."
              />
            </div>
            
            {/* Requester Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={formData.requesterName}
                onChange={(e) => setFormData({ ...formData, requesterName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              />
            </div>
            
            {/* Requester Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Email *
              </label>
              <input
                type="email"
                required
                value={formData.requesterEmail}
                onChange={(e) => setFormData({ ...formData, requesterEmail: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
              />
              <p className="text-sm text-gray-500 mt-1">
                This is for your personal correspondence. The government will reply to a unique email we generate.
              </p>
            </div>
            
            {/* Requester Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Address (Optional)
              </label>
              <textarea
                rows={3}
                value={formData.requesterAddress}
                onChange={(e) => setFormData({ ...formData, requesterAddress: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                placeholder="Your mailing address (if required by department)"
              />
            </div>
            
            {/* Form URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department Form URL (Optional)
              </label>
              <input
                type="url"
                value={formData.formUrl}
                onChange={(e) => setFormData({ ...formData, formUrl: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-900"
                placeholder="https://..."
              />
              <p className="text-sm text-gray-500 mt-1">
                If you have a specific form URL, enter it here. Otherwise, we'll use the department default.
              </p>
            </div>
            
            {/* Auto Submit */}
            <div className="flex items-start">
              <input
                type="checkbox"
                id="autoSubmit"
                checked={formData.autoSubmit}
                onChange={(e) => setFormData({ ...formData, autoSubmit: e.target.checked })}
                className="mt-1 mr-2"
              />
              <label htmlFor="autoSubmit" className="text-sm text-gray-700">
                <span className="font-medium">Automatically submit form</span>
                <p className="text-gray-500 mt-1">
                  If checked, the system will attempt to automatically fill and submit the form using Playwright.
                  Otherwise, the request will be saved as a draft and you can submit it manually.
                </p>
              </label>
            </div>
            
            {/* Submit Button */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Creating Request...' : 'Create Request'}
              </button>
              
              <Link
                href="/"
                className="px-6 py-3 border border-gray-300 rounded-md hover:bg-gray-50 text-center"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
