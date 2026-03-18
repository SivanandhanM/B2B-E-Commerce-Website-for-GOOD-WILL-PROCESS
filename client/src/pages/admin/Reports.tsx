import React, { useState } from 'react';
import axios from 'axios';
import { AdminLayout } from '../../layout/AdminLayout';
import { Calendar, Download, TrendingUp, Users, FileText, DollarSign } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

type ReportType = 'daily' | 'monthly' | 'users' | 'quotes' | 'orders' | 'completed_orders' | 'payments' | 'revenue';

export const Reports: React.FC = () => {
    const [reportType, setReportType] = useState<ReportType>('daily');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [reportData, setReportData] = useState<any>(null);
    const [detailData, setDetailData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const generateReport = async () => {
        setIsLoading(true);
        setReportData(null);
        setDetailData([]);
        try {
            const token = localStorage.getItem('admin_token');
            let endpoint = '';
            let params = {};

            if (reportType === 'daily') {
                endpoint = `${API_URL}/admin/reports/daily`;
                params = { date: selectedDate };
            } else if (reportType === 'monthly') {
                endpoint = `${API_URL}/admin/reports/monthly`;
                params = { month: selectedMonth, year: selectedYear };
            } else if (reportType === 'users') {
                endpoint = `${API_URL}/admin/reports/users`;
            } else if (reportType === 'quotes') {
                endpoint = `${API_URL}/admin/reports/quotes`;
            } else if (reportType === 'orders') {
                endpoint = `${API_URL}/admin/reports/orders`;
            } else if (reportType === 'completed_orders') {
                endpoint = `${API_URL}/admin/reports/orders/completed`;
            } else if (reportType === 'payments') {
                endpoint = `${API_URL}/admin/reports/payments`;
            } else if (reportType === 'revenue') {
                endpoint = `${API_URL}/admin/reports/revenue`;
            }

            const response = await axios.get(endpoint, {
                headers: { 'x-auth-token': token },
                params
            });

            if (['daily', 'monthly', 'revenue'].includes(reportType)) {
                setReportData(response.data.data || response.data);
            } else {
                setDetailData(response.data.data || []);
            }
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Failed to generate report');
        } finally {
            setIsLoading(false);
        }
    };

    const downloadReport = () => {
        let dataToExport = [];
        let filename = `${reportType}-report.csv`;

        if (detailData.length > 0) {
            dataToExport = detailData;
        } else if (reportData) {
            dataToExport = [reportData];
        } else {
            return;
        }

        const headers = Object.keys(dataToExport[0]).filter(k => typeof dataToExport[0][k] !== 'object');
        const csv = [
            headers.join(','),
            ...dataToExport.map(row => headers.map(header => JSON.stringify(row[header])).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
    };

    return (
        <AdminLayout>
            <div className="space-y-6 max-w-6xl pb-12">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
                    <p className="text-gray-600 mt-1">Generate and download business reports</p>
                </div>

                {/* Report Configuration */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Configure Report</h2>

                    <div className="space-y-6">
                        {/* Report Type Grid */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                                Select Report Detail
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {[
                                    { id: 'daily', label: 'Daily Summary' },
                                    { id: 'monthly', label: 'Monthly Summary' },
                                    { id: 'users', label: 'Total Users' },
                                    { id: 'quotes', label: 'Quote Requests' },
                                    { id: 'orders', label: 'All Orders' },
                                    { id: 'completed_orders', label: 'Completed Orders' },
                                    { id: 'payments', label: 'Payment History' },
                                    { id: 'revenue', label: 'Revenue Report' }
                                ].map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => setReportType(type.id as ReportType)}
                                        className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
                                            reportType === type.id 
                                            ? 'bg-purple-600 text-white border-purple-600 shadow-sm' 
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
                                        }`}
                                    >
                                        {type.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Date Selection (Only for Daily/Monthly) */}
                        {reportType === 'daily' && (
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
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 w-full md:w-auto"
                                />
                            </div>
                        )}
                        
                        {reportType === 'monthly' && (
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
                        <div className="flex items-center gap-4">
                            <button
                                onClick={generateReport}
                                disabled={isLoading}
                                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors disabled:opacity-50 shadow-md font-bold"
                            >
                                <TrendingUp className="w-5 h-5" />
                                {isLoading ? 'Generating...' : 'Generate Report'}
                            </button>
                            
                            {(reportData || detailData.length > 0) && (
                                <button
                                    onClick={downloadReport}
                                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors shadow-md font-bold"
                                >
                                    <Download className="w-5 h-5" />
                                    Export CSV
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Report Results */}
                {(reportData || detailData.length > 0) && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900 capitalize">
                                {reportType.replace('_', ' ')} results
                            </h2>
                        </div>

                        {/* Metrics Grid (for Summaries) */}
                        {reportData && !['revenue'].includes(reportType) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <MetricCard icon={<Users />} label="New Users" value={reportData.newUsers} color="purple" />
                                <MetricCard icon={<FileText />} label="New Quotes" value={reportData.newQuotes} color="blue" />
                                <MetricCard icon={<TrendingUp />} label="New Orders" value={reportData.newOrders} color="orange" />
                                <MetricCard icon={<DollarSign />} label="Revenue" value={`₹${(reportData.dailyRevenue || reportData.monthlyRevenue || 0).toLocaleString()}`} color="green" />
                            </div>
                        )}

                        {/* Revenue Report Card */}
                        {reportType === 'revenue' && reportData && (
                            <div className="bg-gradient-to-br from-green-500 to-green-700 rounded-2xl shadow-xl p-8 text-white">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                                        <DollarSign className="w-10 h-10" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg opacity-90 font-medium">Total Business Revenue</h3>
                                        <p className="text-4xl font-black">₹{reportData.totalRevenue?.toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/20">
                                    <div>
                                        <p className="text-sm opacity-80">Completed Orders</p>
                                        <p className="text-2xl font-bold">{reportData.completedOrdersCount}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm opacity-80">Avg. Order Value</p>
                                        <p className="text-2xl font-bold">₹{reportData.completedOrdersCount ? Math.round(reportData.totalRevenue / reportData.completedOrdersCount).toLocaleString() : 0}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Detailed Table (for lists) */}
                        {detailData.length > 0 && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-50 border-b border-gray-100">
                                            <tr>
                                                {Object.keys(detailData[0])
                                                    .filter(k => k !== '__v' && k !== '_id' && typeof detailData[0][k] !== 'object')
                                                    .map(header => (
                                                        <th key={header} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                            {header.replace(/([A-Z])/g, ' $1').trim()}
                                                        </th>
                                                    ))
                                                }
                                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {detailData.map((row, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                                    {Object.keys(row)
                                                        .filter(k => k !== '__v' && k !== '_id' && typeof row[k] !== 'object')
                                                        .map(col => (
                                                            <td key={col} className="px-6 py-4 text-sm text-gray-700">
                                                                {row[col]?.toString()}
                                                            </td>
                                                        ))
                                                    }
                                                    <td className="px-6 py-4 text-sm text-gray-500 font-medium">
                                                        {new Date(row.createdAt || row.date).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                        
                        {detailData.length === 0 && !reportData && !isLoading && (
                            <div className="bg-gray-50 rounded-xl border border-dashed border-gray-300 p-12 text-center text-gray-400">
                                <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                <p>No data found for this selection</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

const MetricCard = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: any, color: string }) => {
    const colors = {
        purple: 'bg-purple-100 text-purple-600',
        blue: 'bg-blue-100 text-blue-600',
        orange: 'bg-orange-100 text-orange-600',
        green: 'bg-green-100 text-green-600'
    }[color] || 'bg-gray-100 text-gray-600';

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className={`p-3 rounded-xl w-fit mb-4 ${colors}`}>
                {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-6 h-6' })}
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
            <p className="text-3xl font-black text-gray-900 mt-1">{value || 0}</p>
        </div>
    );
};
