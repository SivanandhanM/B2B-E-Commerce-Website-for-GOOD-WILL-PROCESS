import { useEffect, useState } from 'react';
import axios from 'axios';
import { useSocket } from '../../../hooks/useSocket';
import { CheckCircle, XCircle, Clock, AlertCircle, Loader, Send } from 'lucide-react';

interface Quote {
    _id: string;
    userId: {
        _id: string;
        name: string;
        email: string;
        phone: string;
    };
    serviceType: string;
    material: string;
    color: string;
    quantity: number;
    unit: string;
    expectedPrice?: number;
    adminPrice?: number;
    status: 'PENDING' | 'REVIEWED' | 'ACCEPTED' | 'REJECTED';
    adminRemarks: string;
    notes: string;
    linkedOrderId?: string;
    createdAt: string;
    updatedAt: string;
    timeline: Array<{
        action: string;
        timestamp: string;
    }>;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const QuoteManager = () => {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState('PENDING');
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [actionForm, setActionForm] = useState<{
        id: string;
        action: 'accept' | 'reject';
        price?: number;
        remarks: string;
    } | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const socket = useSocket();

    const fetchQuotes = async () => {
        try {
            setLoading(true);
            setError(null);
            const token = localStorage.getItem('admin_token');
            const response = await axios.get(
                `${API_URL}/quotes${filterStatus ? `?status=${filterStatus}` : ''}`,
                { headers: { 'x-auth-token': token } }
            );
            setQuotes(response.data);
        } catch (err: any) {
            const message = err.response?.data?.message || 'Failed to fetch quotes';
            setError(message);
            console.error('Error fetching quotes:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotes();

        if (socket) {
            socket.on('quote_update', () => {
                fetchQuotes();
            });
        }

        return () => {
            if (socket) {
                socket.off('quote_update');
            }
        };
    }, [filterStatus, socket]);

    const handleAccept = async () => {
        if (!actionForm || !actionForm.price) {
            setError('Please enter a valid price');
            return;
        }

        try {
            setActionLoading(true);
            const token = localStorage.getItem('admin_token');
            await axios.put(
                `${API_URL}/quotes/${actionForm.id}/accept`,
                {
                    adminPrice: actionForm.price,
                    adminRemarks: actionForm.remarks
                },
                { headers: { 'x-auth-token': token } }
            );

            // Refresh quotes
            await fetchQuotes();
            setActionForm(null);
            setExpandedId(null);
        } catch (err: any) {
            const message = err.response?.data?.message || 'Failed to accept quote';
            setError(message);
            console.error('Error accepting quote:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!actionForm || !actionForm.remarks.trim()) {
            setError('Please provide rejection remarks');
            return;
        }

        try {
            setActionLoading(true);
            const token = localStorage.getItem('admin_token');
            await axios.put(
                `${API_URL}/quotes/${actionForm.id}/reject`,
                {
                    adminRemarks: actionForm.remarks
                },
                { headers: { 'x-auth-token': token } }
            );

            // Refresh quotes
            await fetchQuotes();
            setActionForm(null);
            setExpandedId(null);
        } catch (err: any) {
            const message = err.response?.data?.message || 'Failed to reject quote';
            setError(message);
            console.error('Error rejecting quote:', err);
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Clock className="w-5 h-5 text-yellow-500" />;
            case 'ACCEPTED':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'REJECTED':
                return <XCircle className="w-5 h-5 text-red-500" />;
            default:
                return null;
        }
    };

    const getStatusBadgeColor = (status: string) => {
        switch (status) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            case 'ACCEPTED':
                return 'bg-green-100 text-green-800';
            case 'REJECTED':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <Loader className="w-12 h-12 mx-auto mb-4 animate-spin text-indigo-600" />
                    <p className="text-gray-600">Loading quotes...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Quote Management</h1>
                <p className="text-gray-600 mt-1">Review and respond to customer quote requests</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    {error}
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 bg-white p-4 rounded-lg shadow">
                {['PENDING', 'ACCEPTED', 'REJECTED'].map((status) => (
                    <button
                        key={status}
                        onClick={() => {
                            setFilterStatus(status);
                            setExpandedId(null);
                        }}
                        className={`px-4 py-2 rounded-lg font-medium transition ${
                            filterStatus === status
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            {/* Quotes List */}
            {quotes.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-12 text-center">
                    <Clock className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No quotes found</h3>
                    <p className="text-gray-600">There are no {filterStatus.toLowerCase()} quotes at the moment.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {quotes.map((quote) => (
                        <div
                            key={quote._id}
                            className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
                        >
                            {/* Summary Row */}
                            <div
                                className="p-6 cursor-pointer"
                                onClick={() => setExpandedId(expandedId === quote._id ? null : quote._id)}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="pt-1">
                                            {getStatusIcon(quote.status)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <h3 className="text-lg font-semibold text-gray-900">{quote.userId.name}</h3>
                                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(quote.status)}`}>
                                                    {quote.status}
                                                </span>
                                            </div>
                                            <div className="text-gray-600 text-sm space-y-1">
                                                <p>Email: {quote.userId.email}</p>
                                                <p>Service: {quote.serviceType} • Qty: {quote.quantity} {quote.unit}</p>
                                                <p>Material: {quote.material} • Color: {quote.color}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right ml-4">
                                        {quote.adminPrice && (
                                            <>
                                                <p className="text-2xl font-bold text-green-600">₹{quote.adminPrice.toLocaleString()}</p>
                                                <p className="text-sm text-gray-600">Quoted Price</p>
                                            </>
                                        )}
                                        {!quote.adminPrice && quote.expectedPrice && (
                                            <>
                                                <p className="text-lg text-gray-600">₹{quote.expectedPrice.toLocaleString()}</p>
                                                <p className="text-sm text-gray-600">Expected</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Details */}
                            {expandedId === quote._id && (
                                <div className="border-t border-gray-200 p-6 bg-gray-50 space-y-6">
                                    {/* Basic Info */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-600">Service Type</p>
                                            <p className="font-medium text-gray-900">{quote.serviceType}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Material</p>
                                            <p className="font-medium text-gray-900">{quote.material}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Color</p>
                                            <p className="font-medium text-gray-900">{quote.color}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">Quantity</p>
                                            <p className="font-medium text-gray-900">{quote.quantity} {quote.unit}</p>
                                        </div>
                                    </div>

                                    {/* Notes */}
                                    {quote.notes && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-2">Customer Notes</p>
                                            <p className="text-gray-700 text-sm bg-white p-3 rounded">{quote.notes}</p>
                                        </div>
                                    )}

                                    {/* Admin Remarks */}
                                    {quote.adminRemarks && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-2">Admin Remarks</p>
                                            <p className="text-gray-700 text-sm bg-white p-3 rounded">{quote.adminRemarks}</p>
                                        </div>
                                    )}

                                    {/* Timeline */}
                                    {quote.timeline && quote.timeline.length > 0 && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-3">Timeline</p>
                                            <div className="space-y-2">
                                                {quote.timeline.map((event, index) => (
                                                    <div key={index} className="flex gap-3 text-sm">
                                                        <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 flex-shrink-0"></div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">{event.action}</p>
                                                            <p className="text-xs text-gray-500">{formatDate(event.timestamp)}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Action Form */}
                                    {quote.status === 'PENDING' && (
                                        <div className="bg-white p-4 rounded border-2 border-indigo-100 space-y-4">
                                            <h4 className="font-semibold text-gray-900">Take Action</h4>

                                            {!actionForm && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => setActionForm({ id: quote._id, action: 'accept', price: 0, remarks: '' })}
                                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition"
                                                    >
                                                        Accept Quote
                                                    </button>
                                                    <button
                                                        onClick={() => setActionForm({ id: quote._id, action: 'reject', remarks: '' })}
                                                        className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition"
                                                    >
                                                        Reject Quote
                                                    </button>
                                                </div>
                                            )}

                                            {actionForm && actionForm.id === quote._id && (
                                                <div className="space-y-3 border-t pt-4">
                                                    {actionForm.action === 'accept' && (
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Quoted Price (₹) *
                                                            </label>
                                                            <input
                                                                type="number"
                                                                value={actionForm.price || ''}
                                                                onChange={(e) => setActionForm({ ...actionForm, price: parseFloat(e.target.value) || 0 })}
                                                                placeholder="Enter the price"
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                                            />
                                                        </div>
                                                    )}

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            {actionForm.action === 'accept' ? 'Remarks (Optional)' : 'Rejection Reason *'}
                                                        </label>
                                                        <textarea
                                                            value={actionForm.remarks}
                                                            onChange={(e) => setActionForm({ ...actionForm, remarks: e.target.value })}
                                                            placeholder={actionForm.action === 'accept' ? 'Add any remarks...' : 'Provide reason for rejection...'}
                                                            rows={3}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                        />
                                                    </div>

                                                    <div className="flex gap-2 pt-2">
                                                        <button
                                                            onClick={actionForm.action === 'accept' ? handleAccept : handleReject}
                                                            disabled={actionLoading}
                                                            className={`flex-1 inline-flex items-center justify-center gap-2 ${actionForm.action === 'accept' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white px-4 py-2 rounded-lg font-medium disabled:bg-gray-400 transition`}
                                                        >
                                                            <Send className="w-4 h-4" />
                                                            {actionLoading ? 'Processing...' : (actionForm.action === 'accept' ? 'Send Acceptance' : 'Send Rejection')}
                                                        </button>
                                                        <button
                                                            onClick={() => setActionForm(null)}
                                                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 font-medium transition"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
