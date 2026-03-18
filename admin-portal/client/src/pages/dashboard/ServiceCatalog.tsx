import { useEffect, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { Plus } from 'lucide-react';
// axios is no longer required

// switch to a fixed list of materials
interface Material {
    _id: string;
    name: string;
    imageUrl: string;
}

export const ServiceCatalog = () => {
    const [materials, setMaterials] = useState<Material[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    // Config Modal State
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
    const [config, setConfig] = useState({
        quantity: 100,
        color: ''
    });

    useEffect(() => {
        const list: Material[] = [
            { _id: 'derby', name: 'Derby Fabric', imageUrl: '/photos/derby%20fabrics.jpg.jpeg' },
            { _id: 'interlock', name: 'Interlock Fabric', imageUrl: '/photos/interlock%20dyeing.avif' },
            { _id: 'loop-knit', name: 'Loop Knit Fabric', imageUrl: '/photos/loopknit.jpg.jpeg' },
            { _id: 'lycra-ribbon', name: 'Lycra Ribbon Fabric', imageUrl: '/photos/lycra%20ribbon.jpeg' },
            { _id: 'single-jersey', name: 'Single Jersey Fabric', imageUrl: '/photos/Single-Jersey-Fabrics.jpeg' }
        ];
        setMaterials(list);
        setLoading(false);
    }, []);

    const openConfig = (material: Material) => {
        setSelectedMaterial(material);
        setConfig({ quantity: 100, color: '' });
    };

    const handleAddToCart = () => {
        if (!selectedMaterial) return;
        addToCart({
            serviceId: selectedMaterial._id,
            name: selectedMaterial.name,
            quantity: config.quantity,
            colorDetails: config.color
        });
        setSelectedMaterial(null);
        alert('Added to Quote Cart');
    };

    if (loading) {
        return (
            <div>
                <div className="flex justify-between items-center mb-6">
                    <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col animate-pulse">
                            <div className="h-48 bg-gray-200 w-full"></div>
                            <div className="p-5 flex-1 space-y-3">
                                <div className="flex justify-between">
                                    <div className="h-4 bg-gray-200 rounded w-20"></div>
                                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                                </div>
                                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                <div className="space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                                </div>
                                <div className="h-10 bg-gray-200 rounded w-full mt-4"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Service Catalog</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {materials.map(material => (
                    <div key={material._id} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition flex flex-col">
                        <div className="h-48 overflow-hidden">
                            <img src={material.imageUrl} alt={material.name} className="w-full h-full object-cover transform hover:scale-105 transition duration-500" />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">{material.name}</h3>
                            <button
                                onClick={() => openConfig(material)}
                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700"
                            >
                                <Plus className="h-4 w-4 mr-2" /> Select
                            </button>
                        </div>
                    </div>
                ))}
                {materials.length === 0 && (
                    <div className="col-span-3 text-center py-10 text-gray-500">
                        No materials available.
                    </div>
                )}
            </div>

            {/* Config Modal */}
            {selectedMaterial && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center -m-10 z-50 overflow-y-auto px-4">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md my-8">
                        <div className="flex justify-between items:center mb-4">
                            <h3 className="text-lg font-bold">Configure {selectedMaterial.name}</h3>
                            <button onClick={() => setSelectedMaterial(null)} className="text-gray-400 hover:text-gray-600">&times;</button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Quantity</label>
                                <input
                                    type="number"
                                    min="1"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    value={config.quantity}
                                    onChange={e => setConfig({ ...config, quantity: Number(e.target.value) })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Color</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                    placeholder="e.g., Pantone 19-4052 or 'Navy Blue'"
                                    value={config.color}
                                    onChange={e => setConfig({ ...config, color: e.target.value })}
                                />
                            </div>
                            <button
                                onClick={handleAddToCart}
                                className="w-full bg-primary-600 text-white py-3 rounded-md font-bold hover:bg-primary-700 mt-2"
                            >
                                Add to Quote Cart
                            </button>
                        </div>
                    </div>
                </div>
            )}        </div>
    );
};
