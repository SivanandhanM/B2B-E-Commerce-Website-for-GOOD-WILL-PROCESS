import React, { useState } from 'react';
import axios from 'axios';
import { AdminLayout } from '../../layout/AdminLayout';
import { Calendar, Download, TrendingUp, Users, FileText, DollarSign } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const Reports: React.FC = () => {
    const [reportType, setReportType] = useState<'daily' | 'monthly'>('daily');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [reportData, setReportData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(false);

    const generateReport = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('admin_token');
            let endpoint = '';
            let params = {};

            if (reportType === 'daily') {
                endpoint = `${API_URL}/admin/reports/daily`;
                params = { date: selectedDate };
            } else {
                endpoint = `${API_URL}/admin/reports/monthly`;
                params = { month: selectedMonth, year: selectedYear };
            }

            const response = await axios.get(endpoint, {
                headers: { 'x-auth-token': token },
                params
            });

            setReportData(response.data);
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Failed to generate report');
        } finally {
            setIsLoading(false);
        }
    };

    const downloadReport = () => {
        if (!reportData) return;

        const reportName = reportType === 'daily'
            ? `Daily Report - ${selectedDate}`
            : `Monthly Report - ${selectedMonth}/${selectedYear}`;

        const csv = [
            [reportName],
            [],
            ['Metric', 'Value'],
            ['New Users', reportData.newUsers || 0],
            ['New Quotes', reportData.newQuotes || 0],
            ['New Orders', reportData.newOrders || 0],
            ['Revenue', `₹${(reportData.dailyRevenue || reportData.monthlyRevenue || 0).toLocaleString()}`]
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportType}-report-${reportType === 'daily' ? selectedDate : `${selectedYear}-${selectedMonth}`}.csv`;
        a.click();
    };

    return (
        <AdminLayout>
            <div className="space-y-6 max-w-6xl">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="text-gray-600 mt-1">Generate and download business reports</p>
                </div>

                {/* Report Configuration */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Configure Report</h2>

                    <div className="space-y-4">
                        {/* Report Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Report Type
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="daily"
                                        checked={reportType === 'daily'}
                                        onChange={(e) => setReportType(e.target.value as 'daily')}
                                        className="mr-2"
                                    />
                                    Daily Report
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="monthly"
                                        checked={reportType === 'monthly'}
                                        onChange={(e) => setReportType(e.target.value as 'monthly')}
                                        className="mr-2"
                                    />
                                    Monthly Report
                                </label>
                            </div>
                        </div>

                        {/* Date Selection */}
                        {reportType === 'daily' ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <Calendar className="w-4 h-4 inline mr-1" />
                                    Select Date
                                </label>
                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        ) : (
                            <div className="flex gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Month
                                    </label>
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        {[...Array(12)].map((_, i) => (
                                            <option key={i + 1} value={i + 1}>
                                                {new Date(2000, i, 1).toLocaleString('default', { month: 'long' })}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Year
                                    </label>
                                    <select
                                        value={selectedYear}
                                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        {[...Array(5)].map((_, i) => {
                                            const year = new Date().getFullYear() - i;
                                            return (
                                                <option key={year} value={year}>
                                                    {year}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* Generate Button */}
                        <button
                            onClick={generateReport}
                            disabled={isLoading}
                            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors disabled:opacity-50"
                        >
                            <TrendingUp className="w-5 h-5" />
                            {isLoading ? 'Generating...' : 'Generate Report'}
                        </button>
                    </div>
                </div>

                {/* Report Results */}
                {reportData && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                {reportType === 'daily' ? `Daily Report - ${selectedDate}` : `Monthly Report - ${selectedMonth}/${selectedYear}`}
                            </h2>
                            <button
                                onClick={downloadReport}
                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
                            >
                                <Download className="w-5 h-5" />
                                Download CSV
                            </button>
                        </div>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-3 bg-purple-100 rounded-lg">
                                        <Users className="w-6 h-6 text-purple-600" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600">New Users</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{reportData.newUsers || 0}</p>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-3 bg-blue-100 rounded-lg">
                                        <FileText className="w-6 h-6 text-blue-600" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600">New Quotes</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{reportData.newQuotes || 0}</p>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-3 bg-orange-100 rounded-lg">
                                        <TrendingUp className="w-6 h-6 text-orange-600" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600">New Orders</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{reportData.newOrders || 0}</p>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-3 bg-green-100 rounded-lg">
                                        <DollarSign className="w-6 h-6 text-green-600" />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600">Revenue</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">
                                    ₹{(reportData.dailyRevenue || reportData.monthlyRevenue || 0).toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {/* Summary Card */}
                        <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl shadow-lg p-6 text-white">
                            <h3 className="text-lg font-semibold mb-4">Summary</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                    <p className="opacity-90">Total New Users</p>
                                    <p className="text-2xl font-bold mt-1">{reportData.newUsers || 0}</p>
                                </div>
                                <div>
                                    <p className="opacity-90">Total New Quotes</p>
                                    <p className="text-2xl font-bold mt-1">{reportData.newQuotes || 0}</p>
                                </div>
                                <div>
                                    <p className="opacity-90">Total New Orders</p>
                                    <p className="text-2xl font-bold mt-1">{reportData.newOrders || 0}</p>
                                </div>
                                <div>
                                    <p className="opacity-90">Total Revenue</p>
                                    <p className="text-2xl font-bold mt-1">
                                        ₹{(reportData.dailyRevenue || reportData.monthlyRevenue || 0).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};
