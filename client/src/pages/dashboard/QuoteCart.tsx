import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import axios from 'axios';
import { Trash2, Send, ArrowRight, ShoppingBag, Package, Palette, Scale, FileText, CheckCircle, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

export const QuoteCart = () => {
    const { items, removeFromCart, clearCart } = useCart();
    const navigate = useNavigate();

    const handleRequestQuote = async () => {
        if (items.length === 0) return;

        try {
            const token = localStorage.getItem('user_token');

            const quotePromises = items.map(item =>
                axios.post(
                    'http://localhost:5000/api/quotes',
                    {
                        serviceType: item.name || item.productName,
                        quantity: item.quantity,
                        unit: item.unit || 'kg',
                        expectedPrice: item.basePrice || item.price,
                        material: item.material,
                        color: item.colorDetails,
                        notes: item.notes || `Urgency: ${item.urgency || 'Standard'}`
                    },
                    { headers: { 'x-auth-token': token } }
                )
            );

            await Promise.all(quotePromises);
            clearCart();
            navigate('/dashboard/my-quotes');
            alert('Quote requests submitted successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to submit quote requests. Please try again.');
        }
    };

    // ── Empty State ──
    if (items.length === 0) {
        return (
            <div className="space-y-8">
                {/* Page header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quote Cart</h1>
                    <p className="text-slate-400 text-sm mt-1">Your selected fabric services for quotation.</p>
                </div>

                {/* Empty state card */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center py-20 px-8 text-center">
                    <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-5">
                        <ShoppingBag className="h-9 w-9 text-slate-300" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Your Quote Cart is Empty</h2>
                    <p className="text-slate-400 text-sm mb-8 max-w-xs">
                        Browse our fabric catalog and select the services you need. They'll appear here.
                    </p>
                    <Link
                        to="/dashboard/catalog"
                        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-md shadow-indigo-100 transition-all hover:-translate-y-0.5"
                    >
                        <Layers className="h-4 w-4" />
                        Browse Services
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {/* How it works - mini */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                        { icon: Layers, title: 'Browse Catalog', desc: 'Select fabric types from our service catalog.', step: '1' },
                        { icon: Scale, title: 'Configure Order', desc: 'Set quantity, color, and material composition.', step: '2' },
                        { icon: Send, title: 'Submit Quote', desc: 'We\'ll review and respond within 24 hours.', step: '3' }
                    ].map((item, i) => (
                        <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-start gap-4">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                                <item.icon className="h-4 w-4 text-indigo-600" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-700 text-sm">{item.step}. {item.title}</p>
                                <p className="text-slate-400 text-xs mt-0.5">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const totalQty = items.reduce((acc, i) => acc + i.quantity, 0);

    // ── Filled Cart ──
    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quote Cart</h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Review your selections before submitting your quote request.
                    </p>
                </div>
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 text-sm font-semibold px-4 py-2 rounded-xl">
                    <ShoppingBag className="h-4 w-4" />
                    {items.length} item{items.length > 1 ? 's' : ''} selected
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ── Left: Item List ── */}
                <div className="lg:col-span-2 space-y-4">
                    {items.map((item) => (
                        <div
                            key={item.serviceId}
                            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md transition-shadow"
                        >
                            {/* Icon */}
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                                <Package className="h-6 w-6 text-indigo-500" />
                            </div>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-slate-800 text-base">{item.name}</h3>
                                <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-2">
                                    <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                                        <Scale className="h-3.5 w-3.5" /> {item.quantity} kg
                                    </span>
                                    {item.material && (
                                        <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                                            <Layers className="h-3.5 w-3.5" /> {item.material}
                                        </span>
                                    )}
                                    {item.colorDetails && (
                                        <span className="flex items-center gap-1.5 text-slate-400 text-xs">
                                            <Palette className="h-3.5 w-3.5" />
                                            <span
                                                className="inline-block w-3 h-3 rounded-full border border-slate-200"
                                                style={{ backgroundColor: item.colorDetails }}
                                            />
                                            {item.colorDetails}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Remove */}
                            <button
                                onClick={() => removeFromCart(item.serviceId || item.productId || '')}
                                className="flex items-center gap-1.5 text-sm text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-3 py-2 rounded-xl transition-colors flex-shrink-0"
                            >
                                <Trash2 className="h-4 w-4" />
                                Remove
                            </button>
                        </div>
                    ))}

                    {/* Add more link */}
                    <Link
                        to="/dashboard/catalog"
                        className="flex items-center justify-center gap-2 w-full py-3.5 border-2 border-dashed border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-500 rounded-2xl text-sm font-medium transition-colors"
                    >
                        <ArrowRight className="h-4 w-4" />
                        Add More Services
                    </Link>
                </div>

                {/* ── Right: Summary ── */}
                <div className="space-y-4">
                    {/* Summary card */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h2 className="font-bold text-slate-800 text-base mb-5 flex items-center gap-2">
                            <FileText className="h-4 w-4 text-slate-400" />
                            Order Summary
                        </h2>

                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between text-slate-500">
                                <span>Fabric Types</span>
                                <span className="font-semibold text-slate-800">{items.length}</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>Total Quantity</span>
                                <span className="font-semibold text-slate-800">{totalQty.toLocaleString()} kg</span>
                            </div>
                            <div className="border-t border-slate-100 pt-3 flex justify-between">
                                <span className="font-semibold text-slate-700">Est. Min. Order</span>
                                <span className="font-bold text-indigo-600">500 kg / type</span>
                            </div>
                        </div>

                        <button
                            onClick={handleRequestQuote}
                            className="w-full mt-6 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md shadow-indigo-100 hover:-translate-y-0.5"
                        >
                            <Send className="h-4 w-4" />
                            Submit Quote Request
                        </button>

                        <p className="text-slate-400 text-xs text-center mt-3">
                            Our team will review and respond within 24 hours.
                        </p>
                    </div>

                    {/* Guarantees */}
                    <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-5 text-white">
                        <h3 className="font-bold text-sm mb-3">What Happens Next?</h3>
                        <ul className="space-y-2.5">
                            {[
                                'Admin reviews your request',
                                'Lab dip sample prepared',
                                'You approve & production begins',
                                'Delivery with tracking'
                            ].map((step, i) => (
                                <li key={i} className="flex items-start gap-2.5 text-xs text-indigo-100">
                                    <CheckCircle className="h-3.5 w-3.5 text-indigo-300 flex-shrink-0 mt-0.5" />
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
