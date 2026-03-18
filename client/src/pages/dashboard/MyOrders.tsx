import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import { CheckCircle, Clock, Truck, Package, AlertCircle, Loader, ChevronRight } from 'lucide-react';

interface Order {
    _id: string;
    items: Array<{
        _id: string;
        productName: string;
        quantity: number;
        price: number;
        subtotal: number;
    }>;
    linkedQuoteId?: string;
    totalAmount: number;
    orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
    shippingAddress: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    timeline: Array<{
        status: string;
        timestamp: string;
        note?: string;
    }>;
    createdAt: string;
    updatedAt: string;
}

const getStatusIcon = (status: string) => {
    switch (status) {
        case 'pending':
            return <Clock className="w-5 h-5 text-yellow-500" />;
        case 'confirmed':
            return <CheckCircle className="w-5 h-5 text-blue-500" />;
        case 'processing':
            return <Package className="w-5 h-5 text-purple-500" />;
        case 'shipped':
            return <Truck className="w-5 h-5 text-blue-600" />;
        case 'delivered':
            return <CheckCircle className="w-5 h-5 text-green-500" />;
        case 'cancelled':
            return <AlertCircle className="w-5 h-5 text-red-500" />;
        default:
            return null;
    }
};

const getStatusBadgeColor = (status: string) => {
    switch (status) {
        case 'pending':
            return 'bg-yellow-100 text-yellow-800';
        case 'confirmed':
            return 'bg-blue-100 text-blue-800';
        case 'processing':
            return 'bg-purple-100 text-purple-800';
        case 'shipped':
            return 'bg-blue-100 text-blue-800';
        case 'delivered':
            return 'bg-green-100 text-green-800';
        case 'cancelled':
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

export const MyOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const { } = useAuth();
    const socket = useSocket();

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError(null);
            const token = localStorage.getItem('user_token');
            const response = await axios.get('http://localhost:5000/api/orders/user/my-orders', {
                headers: { 'x-auth-token': token }
            });
            setOrders(response.data.orders || response.data);
        } catch (err: any) {
            const message = err.response?.data?.message || 'Failed to fetch orders';
            setError(message);
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();

        if (socket) {
            socket.on('order_update', () => {
                fetchOrders();
            });
        }

        return () => {
            if (socket) {
                socket.off('order_update');
            }
        };
    }, [socket]);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <Loader className="w-12 h-12 mx-auto mb-4 animate-spin text-indigo-600" />
                    <p className="text-gray-600">Loading your orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Orders in Progress & History</h1>
                <p className="text-gray-600 mt-1">Track all your orders and their current status</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    {error}
                </div>
            )}

            {orders.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-12 text-center">
                    <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
                    <p className="text-gray-600 mb-6">You don't have any orders yet. Start by submitting a quote request.</p>
                    <a
                        href="/dashboard/catalog"
                        className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition"
                    >
                        Submit a Quote Request
                    </a>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order._id}
                            className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
                        >
                            {/* Summary Row */}
                            <div
                                className="p-6 cursor-pointer"
                                onClick={() => setExpandedId(expandedId === order._id ? null : order._id)}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4 flex-1">
                                        <div className="pt-1">
                                            {getStatusIcon(order.orderStatus)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    Order #{order._id.substring(0, 8).toUpperCase()}
                                                </h3>
                                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeColor(order.orderStatus)}`}>
                                                    {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                                                </span>
                                                {order.paymentStatus && (
                                                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                                                        order.paymentStatus === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                        Payment: {order.paymentStatus}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-gray-600 text-sm">
                                                {order.items.length} item{order.items.length !== 1 ? 's' : ''} • Ordered: {formatDate(order.createdAt)}
                                            </p>
                                            <a 
                                              href={`/dashboard/order-tracking/${order._id}`}
                                              className="inline-flex items-center text-xs font-bold text-purple-600 hover:text-purple-700 mt-2 uppercase tracking-tight bg-purple-50 px-2 py-1 rounded"
                                              onClick={(e) => e.stopPropagation()}
                                            >
                                              Track Dyeing Progress <ChevronRight className="w-3 h-3 ml-0.5" />
                                            </a>
                                        </div>
                                    </div>

                                    <div className="text-right ml-4">
                                        <p className="text-2xl font-bold text-gray-900">₹{order.totalAmount.toLocaleString()}</p>
                                        <p className="text-sm text-gray-600">Total Amount</p>
                                    </div>
                                </div>
                            </div>

                            {/* Expanded Details */}
                            {expandedId === order._id && (
                                <div className="border-t border-gray-200 p-6 bg-gray-50 space-y-6">
                                    {/* Items */}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-3">Order Items</h4>
                                        <div className="space-y-2">
                                            {order.items.map((item) => (
                                                <div key={item._id} className="flex justify-between items-center bg-white p-3 rounded">
                                                    <div>
                                                        <p className="font-medium text-gray-900">{item.productName}</p>
                                                        <p className="text-sm text-gray-600">Qty: {item.quantity} × ₹{item.price}</p>
                                                    </div>
                                                    <p className="font-semibold text-gray-900">₹{item.subtotal?.toLocaleString() || (item.quantity * item.price).toLocaleString()}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Shipping Address */}
                                    <div>
                                        <h4 className="font-semibold text-gray-900 mb-3">Shipping Address</h4>
                                        <div className="bg-white p-3 rounded text-gray-700 text-sm">
                                            <p>{order.shippingAddress.street}</p>
                                            <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                                            <p>{order.shippingAddress.country}</p>
                                        </div>
                                    </div>

                                    {/* Timeline */}
                                    {order.timeline && order.timeline.length > 0 && (
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-3">Order Timeline</h4>
                                            <div className="space-y-3">
                                                {order.timeline.map((event, index) => (
                                                    <div key={index} className="flex gap-3 bg-white p-3 rounded">
                                                        <div className="w-2 h-2 rounded-full bg-indigo-600 mt-2 flex-shrink-0"></div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium text-gray-900">{event.status}</p>
                                                            {event.note && <p className="text-xs text-gray-600 mt-1">{event.note}</p>}
                                                            <p className="text-xs text-gray-500 mt-1">{formatDate(event.timestamp)}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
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
