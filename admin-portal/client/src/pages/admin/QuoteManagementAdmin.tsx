import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AdminLayout } from '../../layout/AdminLayout';
import { Filter, DollarSign, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Quote {
    _id: string;
    userId: {
        name: string;
        email: string;
        companyName: string;
    };
    serviceType: string;
    quantity: number;
    unit: string;
    expectedPrice?: number;
    adminPrice?: number;
    status: string;
    adminRemarks?: string;
    notes?: string;
    material?: string;
    color?: string;
    createdAt: string;
}

export const QuoteManagementAdmin: React.FC = () => {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
    const [priceInput, setPriceInput] = useState('');
    const [notesInput, setNotesInput] = useState('');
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

            setQuotes(response.data.quotes);
            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error('Error fetching quotes:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const openQuoteModal = (quote: Quote) => {
        setSelectedQuote(quote);
        setPriceInput(quote.adminPrice?.toString() || '');
        setNotesInput(quote.adminRemarks || '');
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
                    adminRemarks: notesInput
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
        <AdminLayout>
            <div className="space-y-6">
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Quote ID
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Items
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Price
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                            Loading quotes...
                                        </td>
                                    </tr>
                                ) : quotes.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                            No quotes found
                                        </td>
                                    </tr>
                                ) : (
                                    quotes.map((quote) => (
                                        <tr key={quote._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                                {quote._id.slice(-8)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="font-medium text-gray-900">{quote.userId?.name}</div>
                                                    <div className="text-sm text-gray-500">{quote.userId?.companyName}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    {quote.serviceType}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {quote.quantity} {quote.unit}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                                                        quote.status
                                                    )}`}
                                                >
                                                    {quote.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {quote.adminPrice
                                                    ? `₹${quote.adminPrice.toLocaleString()}`
                                                    : '-'}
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
                                {/* Customer Info */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="font-semibold text-gray-900 mb-2">Customer Information</h3>
                                    <div className="space-y-1 text-sm">
                                        <p><span className="font-medium">Name:</span> {selectedQuote.userId?.name}</p>
                                        <p><span className="font-medium">Company:</span> {selectedQuote.userId?.companyName}</p>
                                        <p><span className="font-medium">Email:</span> {selectedQuote.userId?.email}</p>
                                    </div>
                                </div>

                                {/* Quote Items */}
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-2">Quote Details</h3>
                                    <div className="space-y-2">
                                        <div className="border border-gray-200 rounded-lg p-3">
                                            <p className="font-medium text-gray-900">{selectedQuote.serviceType}</p>
                                            <p className="text-sm text-gray-600">Quantity: {selectedQuote.quantity} {selectedQuote.unit}</p>
                                            {selectedQuote.material && <p className="text-sm text-gray-600">Material: {selectedQuote.material}</p>}
                                            {selectedQuote.color && <p className="text-sm text-gray-600">Color: <span style={{ color: selectedQuote.color }}>{selectedQuote.color}</span></p>}
                                            {selectedQuote.notes && <p className="text-sm text-gray-600 mt-1">Notes: {selectedQuote.notes}</p>}
                                        </div>
                                    </div>
                                </div>

                                {/* Update Form */}
                                <form onSubmit={updateQuote} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Status
                                        </label>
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
                                            Quoted Price (₹)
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
                                            Notes to Customer
                                        </label>
                                        <textarea
                                            value={notesInput}
                                            onChange={(e) => setNotesInput(e.target.value)}
                                            placeholder="Add any notes for the customer..."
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
        </AdminLayout>
    );
};
