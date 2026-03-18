import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Package, Scale, Palette, Calendar, CreditCard,
    ShieldCheck, CheckCircle, AlertCircle, Loader2, ArrowLeft, Zap, Truck, Info
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface QuoteDetail {
    _id: string;
    serviceType: string;
    material: string;
    quantity: number;
    color: string;
    adminPrice: number;
    expectedPrice: number;
    createdAt: string;
}

declare global {
    interface Window { Razorpay: any; }
}

const isRazorpayConfigured = (keyId: string) =>
    keyId && keyId !== 'rzp_test_YOUR_KEY_ID' && !keyId.includes('placeholder') && !keyId.includes('YOUR');

type PaymentMethod = 'razorpay' | 'cod';

export const PaymentPage = () => {
    const { quoteId } = useParams<{ quoteId: string }>();
    const navigate = useNavigate();
    const token = localStorage.getItem('user_token');

    const [quote, setQuote] = useState<QuoteDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [pageError, setPageError] = useState<string | null>(null);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('razorpay');

    // ── Fetch quote details safely on page load ──
    useEffect(() => {
        const fetchQuote = async () => {
            setLoading(true);
            setPageError(null);
            try {
                const res = await axios.get(`${API_URL}/payment/quote/${quoteId}`, {
                    headers: { 'x-auth-token': token }
                });
                if (res.data.success) setQuote(res.data.quote);
            } catch (err: any) {
                setPageError(err.response?.data?.message || 'Failed to load quote details. Please go back and try again.');
            } finally {
                setLoading(false);
            }
        };
        if (quoteId) fetchQuote();
    }, [quoteId]);

    // Load Razorpay checkout script dynamically
    const loadRazorpayScript = (): Promise<boolean> => new Promise(resolve => {
        if (window.Razorpay) { resolve(true); return; }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

    // ── Cash on Delivery flow ──
    const handleCOD = async () => {
        setPaying(true);
        setError(null);
        try {
            const res = await axios.post(
                `${API_URL}/payment/cod`,
                { quoteId },
                { headers: { 'x-auth-token': token } }
            );
            if (res.data.success) {
                navigate('/dashboard/orders', { state: { paymentSuccess: true, method: 'cod' } });
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setPaying(false);
        }
    };

    // ── Razorpay flow ──
    const handleRazorpay = async () => {
        if (!quote) return;
        setPaying(true);
        setError(null);
        try {
            const orderRes = await axios.post(
                `${API_URL}/payment/create-order`,
                { quoteId },
                { headers: { 'x-auth-token': token } }
            );
            if (!orderRes.data.success) throw new Error(orderRes.data.message);

            const { orderId, amount, keyId } = orderRes.data;

            if (!isRazorpayConfigured(keyId)) {
                setError('⚠️ Razorpay keys are not configured. Add your keys from dashboard.razorpay.com to server/.env to enable online payments. Use Cash on Delivery in the meantime.');
                setPaying(false);
                return;
            }

            const loaded = await loadRazorpayScript();
            if (!loaded) {
                setError('Failed to load Razorpay. Check your internet connection.');
                setPaying(false);
                return;
            }

            const options = {
                key: keyId,
                amount,
                currency: 'INR',
                name: 'Good Will Process',
                description: `${quote.material || quote.serviceType} — ${quote.quantity} kg`,
                image: '/logo.png',
                order_id: orderId,
                handler: async (response: any) => {
                    try {
                        const verifyRes = await axios.post(
                            `${API_URL}/payment/verify`,
                            {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                quoteId
                            },
                            { headers: { 'x-auth-token': token } }
                        );
                        if (verifyRes.data.success) {
                            navigate('/dashboard/orders', { state: { paymentSuccess: true, method: 'razorpay' } });
                        }
                    } catch {
                        setError('Payment received but order confirmation failed. Contact support with Payment ID: ' + response.razorpay_payment_id);
                    } finally {
                        setPaying(false);
                    }
                },
                prefill: {},
                theme: { color: '#4f46e5' },
                modal: {
                    ondismiss: () => {
                        setPaying(false);
                        setError('Payment cancelled. Click the button to try again.');
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', async (response: any) => {
                await axios.post(`${API_URL}/payment/failure`, { quoteId, reason: response.error?.description }, { headers: { 'x-auth-token': token } }).catch(() => { });
                setError(`Payment failed: ${response.error?.description || 'Unknown reason'}. Please try again.`);
                setPaying(false);
            });
            rzp.open();
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Payment initiation failed.');
            setPaying(false);
        }
    };

    const handleConfirm = () => {
        setError(null);
        if (selectedMethod === 'cod') handleCOD();
        else handleRazorpay();
    };

    const price = quote?.adminPrice || quote?.expectedPrice || 0;
    const formattedDate = quote
        ? new Date(quote.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
        : '';

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mx-auto mb-3" />
                    <p className="text-slate-500 text-sm">Loading payment details...</p>
                </div>
            </div>
        );
    }

    if (pageError) {
        return (
            <div className="space-y-6">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm font-medium">
                    <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <div className="bg-rose-50 border border-rose-200 text-rose-700 px-5 py-4 rounded-2xl flex gap-3 items-start">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <p>{pageError}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm font-medium hover:bg-slate-100 px-3 py-2 rounded-xl transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Complete Payment</h1>
                    <p className="text-slate-400 text-sm mt-0.5">Review your order and choose a payment method.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

                {/* ── Left: Order Summary + Payment Methods ── */}
                <div className="lg:col-span-3 space-y-5">

                    {/* Order Summary */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
                            <Package className="h-4 w-4 text-slate-400" />
                            Order Summary
                        </h2>
                        <div className="space-y-0">
                            {[
                                { icon: Package, label: 'Fabric / Service', value: quote?.material || quote?.serviceType || 'N/A' },
                                { icon: Scale, label: 'Quantity', value: `${quote?.quantity?.toLocaleString()} kg` },
                                { icon: Palette, label: 'Selected Colour', value: quote?.color || 'N/A', colorSwatch: quote?.color },
                                { icon: Calendar, label: 'Request Date', value: formattedDate }
                            ].map((row, i) => (
                                <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-2.5 text-slate-500 text-sm">
                                        <row.icon className="h-4 w-4" />
                                        {row.label}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {row.colorSwatch && row.colorSwatch.startsWith('#') && (
                                            <span className="w-4 h-4 rounded-full border border-slate-200" style={{ backgroundColor: row.colorSwatch }} />
                                        )}
                                        <span className="font-semibold text-slate-800 text-sm">{row.value}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-5 bg-indigo-50 rounded-xl p-4 flex items-center justify-between">
                            <span className="text-indigo-700 font-semibold text-sm">Quote Price</span>
                            <span className="text-2xl font-bold text-indigo-700">₹{price.toLocaleString('en-IN')}</span>
                        </div>
                    </div>

                    {/* Payment Method Selection */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-slate-400" />
                            Choose Payment Method
                        </h2>
                        <div className="space-y-3">

                            {/* Razorpay Option */}
                            <button
                                onClick={() => setSelectedMethod('razorpay')}
                                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${selectedMethod === 'razorpay'
                                        ? 'border-indigo-500 bg-indigo-50'
                                        : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg ${selectedMethod === 'razorpay' ? 'bg-indigo-100' : 'bg-white border border-slate-200'
                                    }`}>
                                    ⚡
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-slate-800 text-sm">Razorpay</p>
                                    <p className="text-slate-400 text-xs mt-0.5">UPI · Credit/Debit Card · Net Banking · Wallets</p>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedMethod === 'razorpay' ? 'border-indigo-500' : 'border-slate-300'
                                    }`}>
                                    {selectedMethod === 'razorpay' && (
                                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                                    )}
                                </div>
                            </button>

                            {/* Cash on Delivery Option */}
                            <button
                                onClick={() => setSelectedMethod('cod')}
                                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${selectedMethod === 'cod'
                                        ? 'border-emerald-500 bg-emerald-50'
                                        : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                                    }`}
                            >
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg ${selectedMethod === 'cod' ? 'bg-emerald-100' : 'bg-white border border-slate-200'
                                    }`}>
                                    🚚
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-slate-800 text-sm">Cash on Delivery</p>
                                    <p className="text-slate-400 text-xs mt-0.5">Pay when your fabric order is delivered</p>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedMethod === 'cod' ? 'border-emerald-500' : 'border-slate-300'
                                    }`}>
                                    {selectedMethod === 'cod' && (
                                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                                    )}
                                </div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Right: Payment Panel ── */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-6">
                        <h2 className="font-bold text-slate-800 mb-4">Payment Details</h2>
                        <div className="space-y-2.5 text-sm mb-5">
                            <div className="flex justify-between text-slate-500">
                                <span>Subtotal</span>
                                <span className="font-semibold text-slate-800">₹{price.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>GST (18%)</span>
                                <span className="font-semibold text-slate-800">Included</span>
                            </div>
                            <div className="border-t border-slate-100 pt-2.5 flex justify-between font-bold text-base">
                                <span className="text-slate-700">Total</span>
                                <span className="text-indigo-700">₹{price.toLocaleString('en-IN')}</span>
                            </div>
                        </div>

                        {/* Selected method reminder */}
                        <div className={`flex items-center gap-2 text-xs px-3 py-2.5 rounded-xl mb-4 ${selectedMethod === 'cod'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-indigo-50 text-indigo-700'
                            }`}>
                            {selectedMethod === 'cod'
                                ? <><Truck className="h-3.5 w-3.5 flex-shrink-0" /> Cash on Delivery selected</>
                                : <><Zap className="h-3.5 w-3.5 flex-shrink-0" /> Razorpay selected</>
                            }
                        </div>

                        {error && (
                            <div className={`flex items-start gap-2 text-xs px-4 py-3 rounded-xl mb-4 border ${error.startsWith('⚠️')
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}>
                                <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            onClick={handleConfirm}
                            disabled={paying || price === 0}
                            className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:-translate-y-0.5 disabled:opacity-60 ${selectedMethod === 'cod'
                                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'
                                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
                                }`}
                        >
                            {paying ? (
                                <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</>
                            ) : selectedMethod === 'cod' ? (
                                <><Truck className="h-4 w-4" /> Place COD Order</>
                            ) : (
                                <><Zap className="h-4 w-4" /> Pay ₹{price.toLocaleString('en-IN')}</>
                            )}
                        </button>

                        <div className="flex items-center justify-center gap-2 mt-4 text-slate-400 text-xs">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            {selectedMethod === 'cod' ? 'Pay securely at delivery' : 'Secured by Razorpay — 256-bit SSL'}
                        </div>
                    </div>

                    {/* After Payment steps */}
                    <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-5 text-white">
                        <h3 className="font-bold text-sm mb-3">After Order Placement</h3>
                        <ul className="space-y-2">
                            {[
                                'Order confirmed instantly',
                                'Admin notified for processing',
                                'Production begins within 24 hrs',
                                'Track status in My Orders'
                            ].map((step, i) => (
                                <li key={i} className="flex items-center gap-2 text-xs text-indigo-100">
                                    <CheckCircle className="h-3.5 w-3.5 text-indigo-300 flex-shrink-0" />
                                    {step}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};
