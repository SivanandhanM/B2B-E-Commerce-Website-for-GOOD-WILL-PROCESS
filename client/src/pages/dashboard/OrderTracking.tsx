import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { DashboardLayout } from '../../layout/DashboardLayout';
import { 
  Package, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Truck, 
  AlertCircle,
  Calendar,
  Layers,
  Palette,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';

interface Order {
  _id: string;
  userId: {
    name: string;
    email: string;
    phone: string;
  };
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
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
    note: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

const statusSteps = [
  { key: 'confirmed', label: 'Order Confirmed', icon: CheckCircle },
  { key: 'processing', label: 'Processing', icon: Clock },
  { key: 'dyeing', label: 'Dyeing', icon: Layers },
  { key: 'washing', label: 'Washing', icon: Palette },
  { key: 'quality_check', label: 'Quality Check', icon: CheckCircle },
  { key: 'dispatched', label: 'Dispatched', icon: Truck },
  { key: 'completed', label: 'Completed', icon: CheckCircle }
];

export const OrderTracking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('user_token');
        const response = await axios.get(`http://localhost:5000/api/orders/${id}`, {
          headers: { 'x-auth-token': token }
        });
        setOrder(response.data.order);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  if (loading) return <DashboardLayout><div>Loading tracking info...</div></DashboardLayout>;
  if (error || !order) return <DashboardLayout><div className="text-red-500">{error || 'Order not found'}</div></DashboardLayout>;

  const currentStatusIndex = statusSteps.findIndex(step => step.key === order.orderStatus);

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <Link to="/dashboard/my-orders" className="flex items-center text-purple-600 hover:text-purple-700 font-medium mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to My Orders
        </Link>

        {/* Header card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Order ID</p>
              <h1 className="text-2xl font-bold text-gray-900">#{order._id.toUpperCase()}</h1>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 font-semibold mb-1">Expected Delivery</p>
              <div className="flex items-center text-gray-900 justify-end">
                <Calendar className="w-4 h-4 mr-2 text-purple-600" />
                <span className="font-bold">
                  {new Date(new Date(order.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tracking progress */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-8">Dyeing Progress</h2>
          <div className="relative">
            {/* Progress line */}
            <div className="absolute left-4 top-0 h-full w-0.5 bg-gray-100 hidden md:block" style={{ left: '50%', transform: 'translateX(-50%)' }}></div>
            
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4 relative z-10">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const isActive = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 transition-colors ${
                      isActive ? 'bg-purple-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'
                    } ${isCurrent ? 'ring-4 ring-purple-100' : ''}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className={`text-xs font-bold uppercase tracking-tighter ${isActive ? 'text-purple-700' : 'text-gray-400'}`}>
                      {step.label}
                    </p>
                    {isCurrent && <span className="text-[10px] text-purple-500 font-bold animate-pulse mt-1">IN PROGRESS</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Order Details */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900 flex items-center">
                  <Package className="w-4 h-4 mr-2" />
                  Order Summary
                </h3>
              </div>
              <div className="p-4 space-y-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                    <div>
                      <h4 className="font-semibold text-gray-900">{item.productName}</h4>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-bold text-gray-900">₹{item.subtotal.toLocaleString()}</p>
                  </div>
                ))}
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Total Amount</span>
                  <span className="text-xl font-bold text-purple-600">₹{order.totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Timeline Detail */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-900 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Activity Timeline
                </h3>
              </div>
              <div className="p-6">
                <div className="space-y-8">
                  {order.timeline.slice().reverse().map((event, i) => (
                    <div key={i} className="relative pl-6 pb-2 border-l-2 border-purple-100 last:border-0">
                      <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-purple-600 border-4 border-white shadow-sm"></div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900 uppercase">{event.status}</span>
                        <span className="text-xs text-gray-500">{new Date(event.timestamp).toLocaleString()}</span>
                        {event.note && (
                          <div className="mt-2 text-sm text-gray-600 bg-purple-50 p-2 rounded-lg border border-purple-100">
                            {event.note}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase mb-4">Current Status</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">Order Status</p>
                  <p className="text-lg font-bold text-purple-700 uppercase tracking-wide">{order.orderStatus}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">Payment Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-bold uppercase mt-1 ${
                    order.paymentStatus === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {order.paymentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase font-semibold">Payment Method</p>
                  <p className="text-sm font-bold text-gray-700 uppercase">{order.paymentMethod.replace('_', ' ')}</p>
                </div>
              </div>
            </div>

            {/* Shipping Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                Shipping To
              </h3>
              <div className="text-sm text-gray-700 space-y-1">
                <p className="font-bold">{order.userId.name}</p>
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                <p>{order.shippingAddress.country}</p>
                <p className="pt-2 text-gray-500 font-medium">{order.userId.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
