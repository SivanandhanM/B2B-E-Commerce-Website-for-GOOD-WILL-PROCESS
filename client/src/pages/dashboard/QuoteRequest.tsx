import React, { useState } from 'react';
import axios from 'axios';
import { Plus, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const QuoteRequest: React.FC = () => {
  const [formData, setFormData] = useState({
    serviceType: '',
    quantity: '',
    unit: 'kg',
    material: '',
    color: '',
    expectedPrice: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!formData.serviceType.trim() || !formData.quantity) {
      setError('Service type and quantity are required');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('user_token');

      await axios.post(
        `${API_URL}/quotes`,
        {
          serviceType: formData.serviceType.trim(),
          quantity: parseFloat(formData.quantity),
          unit: formData.unit,
          material: formData.material.trim(),
          color: formData.color.trim(),
          expectedPrice: formData.expectedPrice ? parseFloat(formData.expectedPrice) : null,
          notes: formData.notes.trim()
        },
        { headers: { 'x-auth-token': token } }
      );

      setSuccess(true);
      setFormData({ serviceType: '', quantity: '', unit: 'kg', material: '', color: '', expectedPrice: '', notes: '' });
      
      // Show success for 3 seconds then redirect
      setTimeout(() => {
        window.location.href = '/dashboard/my-quotes';
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit quote request');
      console.error('Error submitting quote:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Request a Quote</h1>
          <p className="text-gray-600">Submit your dyeing service requirements and get a competitive quote from our team</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-1">Quote Request Submitted!</h3>
            <p className="text-green-700">Your request has been submitted successfully. Redirecting to your quote manager...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Service Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Type *
            </label>
            <input
              type="text"
              name="serviceType"
              value={formData.serviceType}
              onChange={handleChange}
              placeholder="e.g., Cotton Dyeing, Polyester Printing"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Specify the dyeing service you need (e.g., fabric type and process)</p>
          </div>

          {/* Material Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Material *
            </label>
            <input
              type="text"
              name="material"
              value={formData.material}
              onChange={handleChange}
              placeholder="e.g., Cotton, Polyester, Silk, Blended Fabric"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Specify the material type you want dyed</p>
          </div>

          {/* Color */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Desired Color *
            </label>
            <input
              type="text"
              name="color"
              value={formData.color}
              onChange={handleChange}
              placeholder="e.g., Navy Blue, Red, Black, Multi-color"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Specify the color or color combination required</p>
          </div>

          {/* Quantity and Unit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="0.00"
                step="0.01"
                min="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit *
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="meter">Meter</option>
                <option value="batch">Batch</option>
                <option value="piece">Piece</option>
              </select>
            </div>
          </div>

          {/* Expected Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expected Budget (Optional)
            </label>
            <input
              type="number"
              name="expectedPrice"
              value={formData.expectedPrice}
              onChange={handleChange}
              placeholder="₹0.00"
              step="0.01"
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            <p className="text-xs text-gray-500 mt-1">Your budget expectation (helps us provide relevant quotes)</p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any special requirements, delivery timeline, or additional details..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-6 py-3 rounded-lg font-medium disabled:bg-gray-400 transition-all shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              {loading ? 'Submitting...' : 'Submit Quote Request'}
            </button>
            <button
              type="reset"
              onClick={() => {
                setFormData({ serviceType: '', quantity: '', unit: 'kg', material: '', color: '', expectedPrice: '', notes: '' });
                setError(null);
                setSuccess(false);
              }}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              Clear
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">What happens next?</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>✓ Your quote request is reviewed by our team</li>
            <li>✓ We'll provide a competitive quote with detailed pricing</li>
            <li>✓ Accept or reject the quote in your Quote Manager</li>
            <li>✓ Accepted quotes move to Orders in Progress</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
