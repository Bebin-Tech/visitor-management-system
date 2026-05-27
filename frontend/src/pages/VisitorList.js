import React, { useEffect, useState } from 'react';
import { getVisitors, checkoutVisitor, deleteVisitor } from '../services/api';
import { Search, LogOut, Trash2 } from 'lucide-react';

const VisitorList = () => {
    const [visitors, setVisitors] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchVisitors = async () => {
        try {
            const { data } = await getVisitors();
            setVisitors(data);
        } catch (error) {
            console.error("Failed to load visitors");
        }
    };

    useEffect(() => {
        fetchVisitors();
    }, []);

    const handleCheckout = async (id) => {
        try {
            await checkoutVisitor(id);
            fetchVisitors();
        } catch (error) {
            console.error("Checkout failed");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this visitor record? This action cannot be undone.")) {
            try {
                await deleteVisitor(id);
                fetchVisitors();
            } catch (error) {
                console.error("Delete failed");
                alert("Failed to delete visitor record.");
            }
        }
    };

    const filteredVisitors = visitors.filter(v =>
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.phone.includes(searchTerm)
    );

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800">Visitor Records</h2>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search name/phone..."
                        className="pl-10 pr-4 py-2 border rounded-lg w-full focus:ring-2 focus:ring-indigo-500 outline-none"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Contact</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">QR Pass</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredVisitors.map((visitor) => (
                            <tr key={visitor.id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4 font-medium text-gray-800">{visitor.name}</td>
                                <td className="px-6 py-4 text-gray-600">{visitor.phone}<br/><span className="text-xs">{visitor.email}</span></td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                        visitor.status === 'Inside' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                    }`}>
                                        {visitor.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <a href={`http://localhost:5000/uploads/qrcodes/${visitor.qr_code}`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-sm">View QR</a>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex justify-center space-x-2">
                                        {visitor.status === 'Inside' && (
                                            <button
                                                onClick={() => handleCheckout(visitor.id)}
                                                className="bg-red-50 text-red-600 px-3 py-1 rounded-lg hover:bg-red-100 transition flex items-center"
                                                title="Checkout Visitor"
                                            >
                                                <LogOut className="w-4 h-4 mr-1" /> Checkout
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(visitor.id)}
                                            className="bg-gray-100 text-gray-600 px-3 py-1 rounded-lg hover:bg-red-500 hover:text-white transition flex items-center"
                                            title="Delete Record"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default VisitorList;
