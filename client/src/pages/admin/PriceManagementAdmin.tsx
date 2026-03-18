import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Price {
  _id: string;
  serviceName: string;
  basePrice: number;
  unit: string;
  description: string;
  category: string;
  isActive: boolean;
  lastUpdatedBy: { _id: string; name: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export const PriceManagementAdmin: React.FC = () => {
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    serviceName: '',
    basePrice: '',
    unit: 'kg',
    description: '',
    category: 'General'
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  // Fetch all prices
  const fetchPrices = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`${API_URL}/prices`, {
        headers: { 'x-auth-token': token }
      });
      setPrices(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch prices');
      console.error('Error fetching prices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.serviceName.trim() || !formData.basePrice) {
      setError('Service name and price are required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('admin_token');

      if (editingId) {
        // Update
        await axios.put(`${API_URL}/prices/${editingId}`, formData, {
          headers: { 'x-auth-token': token }
        });
      } else {
        // Create
        await axios.post(`${API_URL}/prices`, formData, {
          headers: { 'x-auth-token': token }
        });
      }

      await fetchPrices();
      setFormData({ serviceName: '', basePrice: '', unit: 'kg', description: '', category: 'General' });
      setShowForm(false);
      setEditingId(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save price');
      console.error('Error saving price:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (price: Price) => {
    setFormData({
      serviceName: price.serviceName,
      basePrice: price.basePrice.toString(),
      unit: price.unit,
      description: price.description,
      category: price.category
    });
    setEditingId(price._id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this price?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      await axios.delete(`${API_URL}/prices/${id}`, {
        headers: { 'x-auth-token': token }
      });
      await fetchPrices();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete price');
      console.error('Error deleting price:', err);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ serviceName: '', basePrice: '', unit: 'kg', description: '', category: 'General' });
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Price Management</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          {showForm ? 'Cancel' : 'Add New Price'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Edit Price' : 'Add New Price'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Service Name *
              </label>
              <input
                type="text"
                name="serviceName"
                value={formData.serviceName}
                onChange={handleInputChange}
                placeholder="e.g., Cotton Dyeing"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Base Price *
              </label>
              <input
                type="number"
                name="basePrice"
                value={formData.basePrice}
                onChange={handleInputChange}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit *
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="meter">Meter</option>
                <option value="batch">Batch</option>
                <option value="piece">Piece</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                placeholder="e.g., Fabric Dyeing"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Add details about this service..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition disabled:bg-gray-400"
              >
                {loading ? 'Saving...' : editingId ? 'Update Price' : 'Create Price'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-300 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Prices Table */}
      <div className="overflow-x-auto">
        {loading && !showForm ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : prices.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No prices found. <button onClick={() => setShowForm(true)} className="text-indigo-600 hover:underline">Create one now</button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Service Name</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Price</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Unit</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Category</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Updated By</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Last Updated</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {prices.map(price => (
                <tr key={price._id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-gray-900 font-medium">{price.serviceName}</td>
                  <td className="px-4 py-3 text-gray-900">₹ {price.basePrice.toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-700">{price.unit}</td>
                  <td className="px-4 py-3 text-gray-700">{price.category}</td>
                  <td className="px-4 py-3 text-gray-700">{price.lastUpdatedBy.name}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {new Date(price.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => handleEdit(price)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(price._id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
