'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Request {
  id: number;
  requestId: string;
  uniqueEmail: string;
  department: string;
  subject: string;
  description: string;
  status: string;
  formUrl?: string;
  formSubmittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Email {
  id: number;
  fromAddress: string;
  fromName?: string;
  subject: string;
  receivedAt: string;
  hasAttachments: boolean;
  attachmentCount: number;
}

interface Document {
  id: number;
  filename: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  isPublished: boolean;
  createdAt: string;
}

interface Activity {
  id: number;
  action: string;
  description: string;
  createdAt: string;
}

export default function RequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const requestId = params.id as string;
  
  const [request, setRequest] = useState<Request | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    loadData();
  }, [requestId]);
  
  const loadData = async () => {
    try {
      setLoading(true);
      
      // Fetch request details
      const requestRes = await fetch(`/api/requests/${requestId}`);
      if (!requestRes.ok) {
        if (requestRes.status === 404) {
          setError('Request not found');
          return;
        }
        throw new Error('Failed to load request');
      }
      
      const requestData = await requestRes.json();
      setRequest(requestData.request);
      setEmails(requestData.emails || []);
      setDocuments(requestData.documents || []);
      setActivity(requestData.activity || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };
  
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };
  
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading request details...</p>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-800 text-lg mb-4">{error}</p>
            <Link href="/" className="text-blue-600 hover:text-blue-800">
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  if (!request) {
    return null;
  }
  
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <Link href="/" className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold">{request.subject}</h1>
            <p className="text-gray-600 mt-1">Request ID: {request.requestId}</p>
          </div>
          <span className={`px-4 py-2 rounded-lg font-medium ${getStatusColor(request.status)}`}>
            {request.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
        
        {/* Main Details Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Request Details</h2>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <p className="text-gray-900">{request.department}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unique Email</label>
              <p className="text-gray-900 font-mono text-sm">{request.uniqueEmail}</p>
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900 whitespace-pre-wrap">{request.description}</p>
            </div>
            
            {request.formUrl && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Form URL</label>
                <a href={request.formUrl} target="_blank" rel="noopener noreferrer" 
                   className="text-blue-600 hover:text-blue-800 break-all">
                  {request.formUrl}
                </a>
              </div>
            )}
            
            {request.formSubmittedAt && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Form Submitted</label>
                <p className="text-gray-900">{formatDate(request.formSubmittedAt)}</p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">{formatDate(request.createdAt)}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">{formatDate(request.updatedAt)}</p>
            </div>
          </div>
        </div>
        
        {/* Emails Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Email Responses ({emails.length})</h2>
          
          {emails.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No email responses received yet</p>
          ) : (
            <div className="space-y-4">
              {emails.map((email) => (
                <div key={email.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{email.fromName || email.fromAddress}</p>
                      <p className="text-sm text-gray-600">{email.fromAddress}</p>
                    </div>
                    <p className="text-sm text-gray-500">{formatDate(email.receivedAt)}</p>
                  </div>
                  <p className="text-gray-900 mb-2">{email.subject}</p>
                  {email.hasAttachments && (
                    <div className="flex items-center gap-2 text-sm text-blue-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      {email.attachmentCount} attachment(s)
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Documents Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Documents ({documents.length})</h2>
          
          {documents.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No documents extracted yet</p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                              d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium">{doc.originalFilename}</p>
                      <p className="text-sm text-gray-600">
                        {formatFileSize(doc.fileSize)} · {doc.mimeType}
                        {doc.isPublished && <span className="ml-2 text-green-600">● Published</span>}
                      </p>
                      <p className="text-xs text-gray-500">{formatDate(doc.createdAt)}</p>
                    </div>
                  </div>
                  <a
                    href={`/api/documents/${doc.id}/download`}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Activity Log */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Activity Log ({activity.length})</h2>
          
          {activity.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No activity recorded yet</p>
          ) : (
            <div className="space-y-3">
              {activity.map((log) => (
                <div key={log.id} className="flex gap-4 border-l-2 border-gray-200 pl-4 py-2">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{log.action}</p>
                    <p className="text-sm text-gray-600">{log.description}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(log.createdAt)}</p>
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
