import React, { useEffect, useState } from 'react';
import { getStats, getVisitors } from '../services/api';
import { Users, UserCheck, Calendar, Clock, Activity, ArrowRightLeft } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, active: 0, today: 0 });
  const [recentVisitors, setRecentVisitors] = useState([]);

  const fetchData = async () => {
    try {
      const statsRes = await getStats();
      const visitorsRes = await getVisitors();
      setStats(statsRes.data);
      // Sort by latest entry
      setRecentVisitors(visitorsRes.data.slice(-5).reverse());
    } catch (error) {
      console.error("Dashboard refresh failed");
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); // Live real-time updates every 5s
    return () => clearInterval(interval);
  }, []);

  const chartData = {
    labels: ['9AM', '11AM', '1PM', '3PM', '5PM', '7PM'],
    datasets: [
      {
        label: 'Live Traffic',
        data: [2, 5, 8, stats.active, 4, 1],
        borderColor: '#1a237e',
        backgroundColor: 'rgba(26, 35, 126, 0.1)',
        fill: true,
        tension: 0.4
      },
    ],
  };

  const cards = [
    { name: 'Live Visitors Inside', value: stats.active, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
    { name: 'Today\'s Total Entry', value: stats.today, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: "Historical Entries", value: stats.total, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-[#1a237e] tracking-tight">Command Center</h1>
          <p className="text-gray-400 text-sm font-medium">Monitoring SHK VMS Activity</p>
        </div>
        <div className="flex items-center text-[10px] font-black text-green-600 bg-green-50 px-4 py-2 rounded-full border border-green-100 uppercase tracking-widest shadow-sm">
            <span className="relative flex h-3 w-3 mr-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            System Live
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.name} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-3">{card.name}</p>
                    <p className="text-5xl font-black text-[#1a237e]">{card.value}</p>
                </div>
                <div className={`p-4 rounded-2xl ${card.bg} ${card.color} shadow-inner`}>
                    <card.icon className="w-8 h-8" />
                </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Analytics Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-10">
                <h2 className="text-xl font-black text-[#1a237e] uppercase tracking-tight flex items-center">
                    <Activity className="mr-3 text-[#d4a017]" /> Traffic Analytics
                </h2>
                <select className="bg-gray-50 border border-gray-100 text-[10px] font-black rounded-xl px-4 py-2 outline-none uppercase tracking-widest">
                    <option>Today</option>
                    <option>Weekly</option>
                </select>
            </div>
            <div className="h-[300px]">
                <Line data={chartData} options={{
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { display: false } },
                        x: { grid: { display: false } }
                    }
                }} />
            </div>
        </div>

        {/* Live Visitor Feed */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
            <div className="p-6 border-b border-gray-50 bg-gray-50/30">
                <h2 className="text-sm font-black flex items-center text-gray-800 uppercase tracking-widest">
                    <ArrowRightLeft className="mr-3 w-5 h-5 text-[#d4a017]" /> Activity Feed
                </h2>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[400px]">
                {recentVisitors.length > 0 ? recentVisitors.map((v) => (
                    <div key={v.id} className="flex items-center group cursor-default">
                        <div className="relative">
                            <img
                                src={v.photo || "/img.png"}
                                className="w-14 h-14 rounded-2xl object-cover border-4 border-white shadow-md transition-transform group-hover:scale-110"
                                alt={v.name}
                            />
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${v.status === 'Inside' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        </div>
                        <div className="ml-4 flex-1">
                            <h4 className="text-sm font-black text-[#1a237e] uppercase">{v.name}</h4>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                                {v.status === 'Inside' ? 'Just Entered' : 'Departed'}
                            </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-black ${v.status === 'Inside' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {v.status === 'Inside' ? 'IN' : 'OUT'}
                        </div>
                    </div>
                )) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-300 opacity-50">
                        <Clock className="w-12 h-12 mb-2" />
                        <p className="text-[10px] font-black uppercase">No Recent Activity</p>
                    </div>
                )}
            </div>
            <button className="w-full py-5 text-[10px] font-black text-[#1a237e] hover:bg-indigo-50 transition border-t uppercase tracking-[0.3em]">
                View Full Logs
            </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
