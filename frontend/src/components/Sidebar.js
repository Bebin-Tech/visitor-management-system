import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, FileText, Camera, ShieldCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Add Visitor', path: '/add-visitor', icon: UserPlus },
    { name: 'Scan QR', path: '/scan', icon: Camera },
    { name: 'Visitors', path: '/visitors', icon: Users },
    { name: 'Reports', path: '/reports', icon: FileText },
  ];

  // Only show User Management for Admins
  if (user?.role === 'Admin') {
    menuItems.push({ name: 'Manage Users', path: '/manage-users', icon: ShieldCheck });
  }

  return (
    <div className="w-64 bg-[#1a237e] text-white h-screen sticky top-0 flex flex-col shadow-2xl">
      <div className="p-8 flex flex-col items-center border-b border-indigo-800/50">
        <div className="w-16 h-16 bg-white rounded-xl shadow-lg flex items-center justify-center p-2 mb-4">
            <img
                src="/logo.png"
                alt="SHK Logo"
                className="w-full h-full object-contain"
                onError={(e) => e.target.style.display = 'none'}
            />
        </div>
        <div className="text-xl font-black tracking-wider flex items-center">
            <span>SHK</span>
            <span className="text-[#d4a017] ml-1">VMS</span>
        </div>
      </div>

      <nav className="mt-8 flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center px-6 py-4 rounded-xl transition-all duration-300 group ${
              location.pathname === item.path
                ? 'bg-white text-[#1a237e] shadow-lg'
                : 'hover:bg-white/10 text-white/70 hover:text-white'
            }`}
          >
            <item.icon className={`w-5 h-5 mr-3 transition-transform duration-300 group-hover:scale-110 ${
                location.pathname === item.path ? 'text-[#1a237e]' : ''
            }`} />
            <span className="font-bold text-sm tracking-wide">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="p-6 border-t border-indigo-800/50">
          <div className="text-[10px] text-center font-bold text-white/30 uppercase tracking-[0.2em]">
              Version 2.0
          </div>
      </div>
    </div>
  );
};

export default Sidebar;
