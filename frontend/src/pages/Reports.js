import React, { useState, useEffect } from 'react';
import { getVisitors } from '../services/api';
import { FileDown, Download } from 'lucide-react';

const Reports = () => {
    const [visitors, setVisitors] = useState([]);

    useEffect(() => {
        const fetchVisitors = async () => {
            try {
                const { data } = await getVisitors();
                setVisitors(data);
            } catch (error) {
                console.error("Failed to fetch reports data");
            }
        };
        fetchVisitors();
    }, []);

    const handleExportCSV = () => {
        const headers = ["ID", "Name", "Email", "Phone", "Status"];
        const rows = visitors.map(v => [v.id, v.name, v.email, v.phone, v.status]);

        let csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "visitor_report.csv");
        document.body.appendChild(link);
        link.click();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">System Reports</h1>
                <div className="space-x-4">
                    <button
                        onClick={handleExportCSV}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-green-700 transition"
                    >
                        <Download className="w-4 h-4 mr-2" /> Export CSV
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold mb-4">Visitor Summary</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 text-sm">
                            <tr>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3">Total Entries</th>
                                <th className="px-4 py-3">Completed Visits</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            <tr>
                                <td className="px-4 py-3 font-medium">Today</td>
                                <td className="px-4 py-3">{visitors.length}</td>
                                <td className="px-4 py-3">{visitors.filter(v => v.status === 'Checked Out').length}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
