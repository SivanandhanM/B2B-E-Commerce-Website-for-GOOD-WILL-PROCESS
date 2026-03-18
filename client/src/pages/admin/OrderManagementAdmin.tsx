import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AdminLayout } from '../../layout/AdminLayout';
import { Filter, Package, ChevronLeft, ChevronRight, MessageSquare, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Order {
    _id: string;
    userId: {
        _id: string;
        name: string;
        email: string;
        companyName: string;
        phone: string;
    };
    orderStatus: string;
    paymentStatus: string;
    paymentMethod: string;
    totalAmount?: number;
    items: Array<{
        productName?: string;
        quantity: number;
        price: number;
    }>;
    timeline: Array<{
        status: string;
        timestamp: string;
        note?: string;
    }>;
    notes?: string;
    linkedQuoteId?: any;
    createdAt: string;
}

export const OrderManagementAdmin: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [statusInput, setStatusInput] = useState('');
    const [noteInput, setNoteInput] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, [currentPage, statusFilter]);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('admin_token');
            const response = await axios.get(`${API_URL}/admin/orders`, {
                headers: { 'x-auth-token': token },
                params: {
                    page: currentPage,
                    limit: 10,
                    status: statusFilter
                }
            });

            setOrders(response.data.orders || []);
            setTotalPages(response.data.totalPages || 1);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const openOrderModal = (order: Order) => {
        setSelectedOrder(order);
        setStatusInput(order.orderStatus);
        setNoteInput('');
    };

    const updateOrderStatus = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedOrder) return;
        setIsUpdating(true);

        try {
            const token = localStorage.getItem('admin_token');
            await axios.put(
                `${API_URL}/admin/orders/${selectedOrder._id}/status`,
                {
                    orderStatus: statusInput,
                    note: noteInput
                },
                { headers: { 'x-auth-token': token } }
            );

            setSelectedOrder(null);
            fetchOrders();
            alert('Order status updated successfully');
        } catch (error: any) {
            console.error('Error updating order:', error);
            alert(error.response?.data?.message || 'Failed to update order');
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-800',
            confirmed: 'bg-blue-100 text-blue-800',
            processing: 'bg-indigo-100 text-indigo-800',
            dyeing: 'bg-blue-100 text-blue-800',
            washing: 'bg-cyan-100 text-cyan-800',
            drying: 'bg-orange-100 text-orange-800',
            quality_check: 'bg-purple-100 text-purple-800',
            dispatched: 'bg-indigo-100 text-indigo-800',
            shipped: 'bg-indigo-100 text-indigo-800',
            delivered: 'bg-green-100 text-green-800',
            completed: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getPaymentStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            pending: 'bg-yellow-100 text-yellow-800',
            completed: 'bg-green-100 text-green-800',
            failed: 'bg-red-100 text-red-800',
            refunded: 'bg-purple-100 text-purple-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const formatStatus = (status: string) => {
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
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

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
                        <p className="text-gray-600 mt-1">Track and update order status</p>
                    </div>
                    <button
                        onClick={() => fetchOrders()}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                    </button>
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
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="dyeing">Dyeing</option>
                            <option value="washing">Washing</option>
                            <option value="drying">Drying</option>
                            <option value="quality_check">Quality Check</option>
                            <option value="dispatched">Dispatched</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* Orders Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Order ID
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Order Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Payment
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Amount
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
                                            Loading orders...
                                        </td>
                                    </tr>
                                ) : orders.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                            No orders found
                                        </td>
                                    </tr>
                                ) : (
                                    orders.map((order) => (
                                        <tr key={order._id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                                {order._id.slice(-8)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="font-medium text-gray-900">{order.userId?.name || 'N/A'}</div>
                                                    <div className="text-sm text-gray-500">{order.userId?.companyName || order.userId?.email || ''}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                                                        order.orderStatus
                                                    )}`}
                                                >
                                                    {formatStatus(order.orderStatus)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getPaymentStatusColor(
                                                        order.paymentStatus
                                                    )}`}
                                                >
                                                    {formatStatus(order.paymentStatus)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {order.totalAmount ? `₹${order.totalAmount.toLocaleString()}` : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatDate(order.createdAt)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => openOrderModal(order)}
                                                    className="text-purple-600 hover:text-purple-900"
                                                >
                                                    Update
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

                {/* Update Order Modal */}
                {selectedOrder && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-900">Update Order Status</h2>
                                <p className="text-sm text-gray-500 mt-1">Order ID: {selectedOrder._id}</p>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Customer Info */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h3 className="font-semibold text-gray-900 mb-2">Customer Information</h3>
                                    <div className="space-y-1 text-sm">
                                        <p><span className="font-medium">Name:</span> {selectedOrder.userId?.name || 'N/A'}</p>
                                        <p><span className="font-medium">Company:</span> {selectedOrder.userId?.companyName || 'N/A'}</p>
                                        <p><span className="font-medium">Email:</span> {selectedOrder.userId?.email || 'N/A'}</p>
                                        <p><span className="font-medium">Phone:</span> {selectedOrder.userId?.phone || 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Order Details */}
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <h3 className="font-semibold text-gray-900 mb-2">Order Details</h3>
                                    <div className="space-y-1 text-sm">
                                        <p><span className="font-medium">Amount:</span> ₹{selectedOrder.totalAmount?.toLocaleString() || '0'}</p>
                                        <p><span className="font-medium">Payment Status:</span> {formatStatus(selectedOrder.paymentStatus)}</p>
                                        <p><span className="font-medium">Payment Method:</span> {formatStatus(selectedOrder.paymentMethod || 'N/A')}</p>
                                        {selectedOrder.notes && (
                                            <p><span className="font-medium">Notes:</span> {selectedOrder.notes}</p>
                                        )}
                                    </div>
                                    {selectedOrder.items && selectedOrder.items.length > 0 && (
                                        <div className="mt-3">
                                            <p className="font-medium text-sm mb-1">Items:</p>
                                            {selectedOrder.items.map((item, idx) => (
                                                <p key={idx} className="text-sm text-gray-600">
                                                    {item.productName || 'Item'} — Qty: {item.quantity}, Price: ₹{item.price?.toLocaleString()}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Timeline */}
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-3">Order Timeline</h3>
                                    <div className="space-y-3">
                                        {selectedOrder.timeline?.map((event, index) => (
                                            <div key={index} className="flex gap-3">
                                                <div className="flex flex-col items-center">
                                                    <div className="w-3 h-3 bg-purple-600 rounded-full"></div>
                                                    {index < selectedOrder.timeline.length - 1 && (
                                                        <div className="w-0.5 h-full bg-gray-300 my-1"></div>
                                                    )}
                                                </div>
                                                <div className="flex-1 pb-4">
                                                    <p className="font-medium text-gray-900">{formatStatus(event.status)}</p>
                                                    <p className="text-sm text-gray-500">{formatDate(event.timestamp)}</p>
                                                    {event.note && <p className="text-sm text-gray-600 mt-1">{event.note}</p>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Update Form */}
                                <form onSubmit={updateOrderStatus} className="space-y-4 border-t pt-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <Package className="w-4 h-4 inline mr-1" />
                                            Update Status
                                        </label>
                                        <select
                                            value={statusInput}
                                            onChange={(e) => setStatusInput(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            required
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="dyeing">Dyeing</option>
                                            <option value="washing">Washing</option>
                                            <option value="drying">Drying</option>
                                            <option value="quality_check">Quality Check</option>
                                            <option value="dispatched">Dispatched</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            <MessageSquare className="w-4 h-4 inline mr-1" />
                                            Add Note (Optional)
                                        </label>
                                        <textarea
                                            value={noteInput}
                                            onChange={(e) => setNoteInput(e.target.value)}
                                            placeholder="Add any notes about this status update..."
                                            rows={3}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        ></textarea>
                                    </div>

                                    <div className="flex justify-end gap-4 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedOrder(null)}
                                            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isUpdating}
                                            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg disabled:opacity-50"
                                        >
                                            {isUpdating ? 'Updating...' : 'Update Status'}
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
