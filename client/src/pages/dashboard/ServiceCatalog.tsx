import { useEffect, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Plus, ShoppingBag, X, Layers, Palette, CheckCircle, ArrowRight, Zap, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface Material {
    _id: string;
    name: string;
    imageUrl: string;
    description: string;
}

export const ServiceCatalog = () => {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [config, setConfig] = useState({ quantity: 500, color: '#000000', material: '' });
    const [errors, setErrors] = useState({ material: '' });

    const fadeInUp = {
        initial: { opacity: 0, y: 40 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-30px' },
        transition: { duration: 0.5 }
    };

    useEffect(() => {
        const list: Material[] = [
            {
                _id: 'derby',
                name: 'Derby Fabric',
                imageUrl: '/photos/derby%20fabrics.jpg.jpeg',
                description: 'Tightly woven, heavy-duty fabric perfect for uniforms and workwear with excellent color retention.'
            },
            {
                _id: 'interlock',
                name: 'Interlock Fabric',
                imageUrl: '/photos/interlock%20dyeing.avif',
                description: 'Smooth double-knit fabric with even surface on both sides, ideal for quality T-shirts and sportswear.'
            },
            {
                _id: 'loop-knit',
                name: 'Loop Knit Fabric',
                imageUrl: '/photos/loopknit.jpg.jpeg',
                description: 'Soft looped texture fabric popular for sweatshirts and hoodies with excellent absorbency.'
            },
            {
                _id: 'lycra-ribbon',
                name: 'Lycra Ribbon Fabric',
                imageUrl: '/photos/lycra%20ribbon.jpeg',
                description: 'Stretch ribbon fabric with elastane blend for form-fitting apparel and activewear.'
            },
            {
                _id: 'single-jersey',
                name: 'Single Jersey Fabric',
                imageUrl: '/photos/Single-Jersey-Fabrics.jpeg',
                description: 'Lightweight, breathable knit fabric widely used for everyday T-shirts and casual wear.'
            }
        ];
        setMaterials(list);
        setLoading(false);
    }, []);

    const openConfig = (material: Material) => {
        setSelectedMaterial(material);
        setConfig({ quantity: 500, color: '#000000', material: '' });
        setErrors({ material: '' });
    };

    const handleAddToCart = () => {
        if (!selectedMaterial) return;
        
        // Validation
        if (!config.material || config.material === '') {
            setErrors({ ...errors, material: 'Please select a material.' });
            return;
        }

        if (config.quantity < 500) { alert('Minimum quantity is 500 kg'); return; }
        
        addToCart({
            serviceId: selectedMaterial._id,
            name: selectedMaterial.name,
            quantity: config.quantity,
            colorDetails: config.color,
            material: config.material
        });
        setSelectedMaterial(null);
        alert('Added to Quote Cart');
    };

    const tagColors = [
        'bg-indigo-100 text-indigo-700',
        'bg-teal-100 text-teal-700',
        'bg-rose-100 text-rose-700',
        'bg-amber-100 text-amber-700',
        'bg-violet-100 text-violet-700'
    ];

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-48 bg-slate-200 rounded-3xl animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                            <div className="h-52 bg-slate-200" />
                            <div className="p-5 space-y-2">
                                <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
                                <div className="h-3 bg-slate-200 rounded w-full" />
                                <div className="h-10 bg-slate-200 rounded-xl mt-4 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10">

            {/* ── HERO BANNER ── */}
            <div className="relative rounded-3xl overflow-hidden min-h-[220px]">
                <img
                    src="/photos/slider11.png"
                    alt="Textile dyeing services"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/30" />
                <div className="relative z-10 p-8 md:p-10 flex flex-col justify-center min-h-[220px]">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-4 backdrop-blur-sm">
                            <Layers className="h-3.5 w-3.5" />
                            Premium Fabric Dyeing Services
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 leading-tight">
                            Choose Your <span className="bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">Fabric Type</span>
                        </h1>
                        <p className="text-slate-300 text-sm max-w-xl leading-relaxed mb-5">
                            Select from our range of premium fabric materials. Configure your quantity, color, and composition — then add to your quote cart.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {['Min. 500 kg orders', 'Color matching lab', 'GST registered unit'].map((f, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 text-white/70 text-xs">
                                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> {f}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ── Trust Strip ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { title: '25+ Years', sub: 'Industry Experience' },
                    { title: '50 Tonnes', sub: 'Daily Capacity' },
                    { title: '100%', sub: 'Color Matched' },
                    { title: 'Fast', sub: 'Turnaround Time' }
                ].map((item, i) => (
                    <div key={i} className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-100">
                        <p className="text-slate-800 font-bold text-lg">{item.title}</p>
                        <p className="text-slate-400 text-xs">{item.sub}</p>
                    </div>
                ))}
            </div>

            {/* ── Section Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">What We Do</span>
                    <h2 className="text-xl font-bold text-slate-800">Available Fabric Types</h2>
                </div>
                <div className="text-slate-400 text-sm flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-indigo-400" />
                    {materials.length} fabric types available
                </div>
            </div>

            {/* ── Material Grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {materials.map((material, i) => (
                    <motion.div
                        key={material._id}
                        {...fadeInUp}
                        className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col"
                        style={{ transitionDelay: `${i * 60}ms` }}
                    >
                        {/* Image */}
                        <div className="relative h-52 overflow-hidden">
                            <img
                                src={material.imageUrl}
                                alt={material.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="absolute top-3 left-3">
                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${tagColors[i % tagColors.length]}`}>
                                    Dyeing
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-5 flex flex-col flex-1 gap-3">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base mb-1">{material.name}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">{material.description}</p>
                            </div>
                            <div className="mt-auto flex gap-2">
                                <button
                                    onClick={() => openConfig(material)}
                                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-md shadow-indigo-100 hover:-translate-y-0.5 group/btn"
                                >
                                    <Plus className="h-4 w-4 group-hover/btn:rotate-90 transition-transform duration-200" />
                                    Select
                                </button>
                                <button className="px-4 py-3 border border-slate-200 text-slate-500 hover:bg-slate-50 font-semibold text-sm rounded-xl transition-colors flex items-center gap-1">
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* ── CTA Button ── */}
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-3xl p-8 text-center shadow-xl shadow-indigo-100">
                <h3 className="text-xl font-bold text-white mb-2">Ready to Place a Bulk Order?</h3>
                <p className="text-indigo-200 text-sm mb-6 max-w-md mx-auto">
                    Add fabric types to your Quote Cart and submit your request for instant processing.
                </p>
                <button
                    onClick={() => window.location.href = '/dashboard/cart'}
                    className="inline-flex items-center gap-2 bg-white text-indigo-700 font-bold py-3 px-6 rounded-xl hover:bg-indigo-50 transition-all shadow-lg"
                >
                    <Zap className="h-4 w-4" />
                    View Quote Cart
                </button>
            </div>

            {/* ── Config Modal ── */}
            {selectedMaterial && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="relative h-36 overflow-hidden">
                            <img src={selectedMaterial.imageUrl} alt={selectedMaterial.name} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/20 flex items-end p-5">
                                <div className="flex-1">
                                    <p className="text-white/60 text-xs font-semibold uppercase tracking-widest">Configure</p>
                                    <h3 className="text-white font-bold text-lg leading-tight">{selectedMaterial.name}</h3>
                                </div>
                                <button
                                    onClick={() => setSelectedMaterial(null)}
                                    className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        <div className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Quantity <span className="text-slate-400 font-normal">(min. 500 kg)</span>
                                </label>
                                <input
                                    type="number" min="500"
                                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    value={config.quantity}
                                    onChange={e => setConfig({ ...config, quantity: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Material Composition</label>
                                <select
                                    className={`w-full border ${errors.material ? 'border-red-500' : 'border-slate-200'} rounded-xl px-4 py-3 text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white`}
                                    value={config.material}
                                    onChange={e => {
                                        setConfig({ ...config, material: e.target.value });
                                        if (errors.material) setErrors({ ...errors, material: '' });
                                    }}
                                >
                                    <option value="">Select Material</option>
                                    <option value="Cotton">Cotton</option>
                                    <option value="Polycotton">Polycotton</option>
                                </select>
                                {errors.material && (
                                    <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                                        <AlertCircle className="h-3 w-3" />
                                        {errors.material}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                                    <Palette className="h-4 w-4 text-slate-400" /> Color Selection
                                </label>
                                <div className="flex items-center gap-3 border border-slate-200 rounded-xl px-4 py-2">
                                    <input
                                        type="color"
                                        className="h-9 w-9 rounded-lg border-none cursor-pointer"
                                        value={config.color}
                                        onChange={e => setConfig({ ...config, color: e.target.value })}
                                    />
                                    <span className="text-slate-600 font-mono text-sm font-medium">{config.color.toUpperCase()}</span>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setSelectedMaterial(null)}
                                    className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 font-semibold text-sm rounded-xl hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
                                >
                                    <ShoppingBag className="h-4 w-4" />
                                    Add to Quote Cart
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
