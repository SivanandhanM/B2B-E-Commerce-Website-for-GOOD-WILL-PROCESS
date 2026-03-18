import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Clock, CheckCircle, XCircle, AlertCircle, Loader } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Quote {
  _id: string;
  serviceType: string;
  quantity: number;
  unit: string;
  expectedPrice?: number;
  adminPrice?: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  adminRemarks: string;
  notes: string;
  material: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  timeline: Array<{
    action: string;
    timestamp: string;
  }>;
}

export const MyQuotes: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const statusFilter = searchParams.get('status');

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('user_token');

      const response = await axios.get(`${API_URL}/quotes/user/my-quotes`, {
        headers: { 'x-auth-token': token }
      });

      let filteredQuotes = response.data;
      if (statusFilter) {
        filteredQuotes = response.data.filter((quote: Quote) => quote.status === statusFilter);
      }

      setQuotes(filteredQuotes);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to fetch quotes';
      setError(message);
      console.error('Error fetching quotes:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-6 h-6 text-yellow-500" />;
      case 'ACCEPTED':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'REJECTED':
        return <XCircle className="w-6 h-6 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-50 border-yellow-200';
      case 'ACCEPTED':
        return 'bg-green-50 border-green-200';
      case 'REJECTED':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Awaiting Review';
      case 'ACCEPTED':
        return 'Accepted';
      case 'REJECTED':
        return 'Rejected';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 mx-auto mb-4 animate-spin text-indigo-600" />
          <p className="text-gray-600">Loading your quotes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {statusFilter === 'PENDING' ? 'Pending Quotes' :
            statusFilter === 'ACCEPTED' ? 'Accepted Quotes' :
              statusFilter === 'REJECTED' ? 'Rejected Quotes' :
                'My Quote Requests'}
        </h1>
        <p className="text-gray-600 mt-1">
          {statusFilter === 'PENDING' ? 'Quotes awaiting admin review' :
            statusFilter === 'ACCEPTED' ? 'Quotes accepted by our team' :
              statusFilter === 'REJECTED' ? 'Quotes that were not accepted' :
                'Track all your submitted quote requests and their status'}
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {quotes.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Clock className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No quotes yet</h3>
          <p className="text-gray-600 mb-6">You haven't submitted any quote requests. Start by submitting your first request.</p>
          <a
            href="/dashboard/quote-request"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition"
          >
            Submit a Quote Request
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {quotes.map((quote) => (
            <div
              key={quote._id}
              className={`border rounded-lg p-6 transition cursor-pointer ${getStatusColor(
                quote.status
              )}`}
              onClick={() => setExpandedId(expandedId === quote._id ? null : quote._id)}
            >
              {/* Summary Row */}
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  {getStatusIcon(quote.status)}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{quote.material || quote.serviceType}</h3>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${quote.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : quote.status === 'ACCEPTED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                          }`}
                      >
                        {getStatusText(quote.status)}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm">
                      Quantity: {quote.quantity} kg • Colour: {quote.color || 'N/A'} • Requested: {formatDate(quote.createdAt)}
                    </p>
                  </div>
                </div>

                {quote.adminPrice && (
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">₹{quote.adminPrice.toLocaleString()}</p>
                    <p className="text-sm text-gray-600">Quoted Price</p>
                  </div>
                )}
              </div>

              {/* Details (Expanded) */}
              {expandedId === quote._id && (
                <div className="mt-6 pt-6 border-t border-gray-200 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Material</p>
                      <p className="font-medium text-gray-900">{quote.material || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Quantity</p>
                      <p className="font-medium text-gray-900">
                        {quote.quantity} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Colour</p>
                      <p className="font-medium text-gray-900">{quote.color || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Request Date</p>
                      <p className="font-medium text-gray-900">{formatDate(quote.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <p className="font-medium text-gray-900">{getStatusText(quote.status)}</p>
                    </div>
                  </div>
                  {quote.expectedPrice && (
                    <div>
                      <p className="text-sm text-gray-600">Your Budget</p>
                      <p className="font-medium text-gray-900">₹{quote.expectedPrice.toLocaleString()}</p>
                    </div>
                  )}
                  {quote.adminPrice && (
                    <div>
                      <p className="text-sm text-gray-600">Admin Quote</p>
                      <p className="font-medium text-gray-900">₹{quote.adminPrice.toLocaleString()}</p>
                    </div>
                  )}

                  {/* Your Notes */}
                  {quote.notes && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Your Notes</p>
                      <p className="text-gray-600 text-sm bg-white bg-opacity-50 p-3 rounded">{quote.notes}</p>
                    </div>
                  )}

                  {/* Admin Remarks */}
                  {quote.adminRemarks && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        {quote.status === 'REJECTED' ? 'Rejection Reason' : 'Admin Notes'}
                      </p>
                      <p className="text-gray-600 text-sm bg-white bg-opacity-50 p-3 rounded">
                        {quote.adminRemarks}
                      </p>
                    </div>
                  )}

                  {/* Timeline */}
                  {quote.timeline && quote.timeline.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-3">Timeline</p>
                      <div className="space-y-2">
                        {quote.timeline.map((item, index) => (
                          <div key={index} className="flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-indigo-600 mt-2 flex-shrink-0"></div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{item.action}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(item.timestamp).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {quote.status === 'ACCEPTED' && (
                    <div className="pt-4">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/dashboard/payment/${quote._id}`); }}
                        className="inline-block bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition"
                      >
                        Proceed to Order
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Expand Indicator */}
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500">
                  {expandedId === quote._id ? '▲ Click to collapse' : '▼ Click to expand details'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
