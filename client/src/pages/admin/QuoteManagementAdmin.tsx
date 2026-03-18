import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Loader, Filter, ChevronLeft, ChevronRight, DollarSign, MessageSquare } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Quote {
    _id: string;
    userId: {
        _id: string;
        name: string;
        email: string;
        phone: string;
        companyName?: string;
    };
    serviceType: string;
    quantity: number;
    unit: string;
    material?: string;
    color?: string;
    expectedPrice?: number;
    adminPrice?: number;
    status: 'PENDING' | 'REVIEWED' | 'ACCEPTED' | 'REJECTED';
    adminRemarks?: string;
    notes?: string;
    reviewedBy?: {
        name: string;
        email: string;
    };
    timeline?: Array<{
        action: string;
        timestamp: string;
        performedBy?: { name: string };
    }>;
    createdAt: string;
    updatedAt: string;
}

export const QuoteManagementAdmin: React.FC = () => {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
    const [priceInput, setPriceInput] = useState('');
    const [remarksInput, setRemarksInput] = useState('');
    const [statusInput, setStatusInput] = useState('');

    useEffect(() => {
        fetchQuotes();
    }, [currentPage, statusFilter]);

    const fetchQuotes = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('admin_token');
            const response = await axios.get(`${API_URL}/admin/quotes`, {
                headers: { 'x-auth-token': token },
                params: {
                    page: currentPage,
                    limit: 10,
                    status: statusFilter
                }
            });

            setQuotes(response.data.quotes || []);
            setTotalPages(response.data.totalPages || 1);
        } catch (error) {
            console.error('Error fetching quotes:', error);
            setQuotes([]);
        } finally {
            setIsLoading(false);
        }
    };

    const openQuoteModal = (quote: Quote) => {
        setSelectedQuote(quote);
        setPriceInput(quote.adminPrice?.toString() || '');
        setRemarksInput(quote.adminRemarks || '');
        setStatusInput(quote.status);
    };

    const updateQuote = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedQuote) return;

        try {
            const token = localStorage.getItem('admin_token');
            await axios.put(
                `${API_URL}/admin/quotes/${selectedQuote._id}`,
                {
                    status: statusInput,
                    adminPrice: priceInput ? parseFloat(priceInput) : undefined,
                    adminRemarks: remarksInput
                },
                { headers: { 'x-auth-token': token } }
            );

            setSelectedQuote(null);
            fetchQuotes();
            alert('Quote updated successfully');
        } catch (error: any) {
            console.error('Error updating quote:', error);
            alert(error.response?.data?.message || 'Failed to update quote');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'PENDING':
                return 'bg-yellow-100 text-yellow-800';
            case 'REVIEWED':
                return 'bg-blue-100 text-blue-800';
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
            day: 'numeric'
        });
    };

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Quote Management</h1>
                <p className="text-gray-600 mt-1">Review and respond to customer quote requests</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-4">
                    <Filter className="w-5 h-5 text-gray-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                        <option value="">All Status</option>
                        <option value="PENDING">Pending</option>
                        <option value="REVIEWED">Reviewed</option>
                        <option value="ACCEPTED">Accepted</option>
                        <option value="REJECTED">Rejected</option>
                    </select>
                </div>
            </div>

            {/* Quotes Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Color</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                                        <div className="flex items-center justify-center">
                                            <Loader className="w-5 h-5 mr-2 animate-spin" />
                                            Loading quotes...
                                        </div>
                                    </td>
                                </tr>
                            ) : quotes.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                                        No quotes found
                                    </td>
                                </tr>
                            ) : (
                                quotes.map((quote) => (
                                    <tr key={quote._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {quote.userId?.name || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {quote.serviceType}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {quote.material || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {quote.color || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {quote.quantity} {quote.unit}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(quote.status)}`}>
                                                {quote.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(quote.createdAt)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button
                                                onClick={() => openQuoteModal(quote)}
                                                className="text-purple-600 hover:text-purple-900"
                                            >
                                                Review
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                            Page {currentPage} of {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setCurrentPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Quote Modal */}
            {selectedQuote && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-900">Review Quote</h2>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Quote Info */}
                            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                                <div>
                                    <p className="text-sm text-gray-600">Customer Name</p>
                                    <p className="font-medium text-gray-900">{selectedQuote.userId?.name}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Service</p>
                                        <p className="font-medium text-gray-900">{selectedQuote.serviceType}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Quantity</p>
                                        <p className="font-medium text-gray-900">{selectedQuote.quantity} {selectedQuote.unit}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Material</p>
                                        <p className="font-medium text-gray-900">{selectedQuote.material || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Color</p>
                                        <p className="font-medium text-gray-900">{selectedQuote.color || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Update Form */}
                            <form onSubmit={updateQuote} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                    <select
                                        value={statusInput}
                                        onChange={(e) => setStatusInput(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        required
                                    >
                                        <option value="PENDING">Pending</option>
                                        <option value="REVIEWED">Reviewed</option>
                                        <option value="ACCEPTED">Accepted</option>
                                        <option value="REJECTED">Rejected</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <DollarSign className="w-4 h-4 inline mr-1" />
                                        Admin Price (₹)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={priceInput}
                                        onChange={(e) => setPriceInput(e.target.value)}
                                        placeholder="Enter price"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <MessageSquare className="w-4 h-4 inline mr-1" />
                                        Admin Remarks
                                    </label>
                                    <textarea
                                        value={remarksInput}
                                        onChange={(e) => setRemarksInput(e.target.value)}
                                        placeholder="Add any remarks..."
                                        rows={4}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    ></textarea>
                                </div>

                                <div className="flex justify-end gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedQuote(null)}
                                        className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                                    >
                                        Update Quote
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
