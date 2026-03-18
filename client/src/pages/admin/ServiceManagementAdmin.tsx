import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AdminLayout } from '../../layout/AdminLayout';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Service {
    _id: string;
    name: string;
    description: string;
    category?: string;
    basePrice?: number;
    unit?: string;
    isActive: boolean;
    createdAt: string;
    imageUrl?: string;
}

export const ServiceManagementAdmin: React.FC = () => {
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        basePrice: '',
        unit: 'kg',
        isActive: true,
        imageUrl: ''
    });

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('admin_token');
            const response = await axios.get(`${API_URL}/admin/services`, {
                headers: { 'x-auth-token': token }
            });
            setServices(response.data.services);
        } catch (error) {
            console.error('Error fetching services:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const openAddModal = () => {
        setEditingService(null);
        setFormData({
            name: '',
            description: '',
            category: '',
            basePrice: '',
            unit: 'kg',
            isActive: true,
            imageUrl: ''
        });
        setShowModal(true);
    };

    const openEditModal = (service: Service) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            description: service.description,
            category: service.category || '',
            basePrice: service.basePrice?.toString() || '',
            unit: service.unit || 'kg',
            isActive: service.isActive,
            imageUrl: service.imageUrl || ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('admin_token');
            const payload = {
                ...formData,
                basePrice: formData.basePrice ? parseFloat(formData.basePrice) : undefined
            };

            if (editingService) {
                await axios.put(
                    `${API_URL}/admin/services/${editingService._id}`,
                    payload,
                    { headers: { 'x-auth-token': token } }
                );
            } else {
                await axios.post(
                    `${API_URL}/admin/services`,
                    payload,
                    { headers: { 'x-auth-token': token } }
                );
            }

            setShowModal(false);
            fetchServices();
            alert(`Service ${editingService ? 'updated' : 'created'} successfully`);
        } catch (error: any) {
            console.error('Error saving service:', error);
            alert(error.response?.data?.message || 'Failed to save service');
        }
    };

    const deleteService = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this service?')) {
            return;
        }

        try {
            const token = localStorage.getItem('admin_token');
            await axios.delete(`${API_URL}/admin/services/${id}`, {
                headers: { 'x-auth-token': token }
            });
            fetchServices();
            alert('Service deleted successfully');
        } catch (error: any) {
            console.error('Error deleting service:', error);
            alert(error.response?.data?.message || 'Failed to delete service');
        }
    };

    const toggleServiceStatus = async (service: Service) => {
        try {
            const token = localStorage.getItem('admin_token');
            await axios.put(
                `${API_URL}/admin/services/${service._id}`,
                { isActive: !service.isActive },
                { headers: { 'x-auth-token': token } }
            );
            fetchServices();
        } catch (error) {
            console.error('Error toggling service status:', error);
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Service Management</h1>
                        <p className="text-gray-600 mt-1">Manage dyeing and processing services</p>
                    </div>
                    <button
                        onClick={openAddModal}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Add Service
                    </button>
                </div>

                {/* Services Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            Loading services...
                        </div>
                    ) : services.length === 0 ? (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No services found. Add your first service!
                        </div>
                    ) : (
                        services.map((service) => (
                            <div
                                key={service._id}
                                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                                    <span
                                        className={`px-2 py-1 text-xs font-semibold rounded-full ${service.isActive
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                            }`}
                                    >
                                        {service.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                {/* Image preview */}
                                {service.imageUrl && (
                                    <div className="mb-4 h-32 w-full rounded-md overflow-hidden bg-gray-100">
                                        <img src={service.imageUrl} alt={service.name} className="w-full h-full object-cover" />
                                    </div>
                                )}

                                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{service.description}</p>

                                {service.category && (
                                    <p className="text-sm text-gray-500 mb-2">
                                        <span className="font-medium">Category:</span> {service.category}
                                    </p>
                                )}

                                {service.basePrice && (
                                    <p className="text-lg font-semibold text-purple-600 mb-4">
                                        ₹{service.basePrice}/{service.unit || 'unit'}
                                    </p>
                                )}

                                <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
                                    <button
                                        onClick={() => openEditModal(service)}
                                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => toggleServiceStatus(service)}
                                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                                    >
                                        {service.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        {service.isActive ? 'Hide' : 'Show'}
                                    </button>
                                    <button
                                        onClick={() => deleteService(service._id)}
                                        className="px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Add/Edit Service Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-900">
                                    {editingService ? 'Edit Service' : 'Add New Service'}
                                </h2>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Service Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="e.g., Cotton Dyeing"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Image URL
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.imageUrl}
                                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="/photos/image.jpg"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="Describe the service..."
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Category
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="e.g., Dyeing"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Base Price (₹)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.basePrice}
                                            onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Unit
                                        </label>
                                        <select
                                            value={formData.unit}
                                            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        >
                                            <option value="kg">Kilogram (kg)</option>
                                            <option value="meter">Meter (m)</option>
                                            <option value="piece">Piece</option>
                                            <option value="unit">Unit</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Status
                                        </label>
                                        <select
                                            value={formData.isActive.toString()}
                                            onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'true' })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        >
                                            <option value="true">Active</option>
                                            <option value="false">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                                    >
                                        {editingService ? 'Update Service' : 'Add Service'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};
