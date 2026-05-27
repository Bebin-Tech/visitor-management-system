import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Bell, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-white shadow-sm px-8 py-4 flex justify-between items-center border-b border-gray-100">
      <div className="text-gray-500 text-sm">
        Welcome back, <span className="font-bold text-gray-800">{user?.username}</span>
      </div>
      <div className="flex items-center space-x-6">
        <button className="text-gray-400 hover:text-indigo-600">
          <Bell className="w-5 h-5" />
        </button>
        <div className="flex items-center space-x-2 border-l pl-6">
          <div className="bg-indigo-100 p-2 rounded-full">
            <User className="w-5 h-5 text-indigo-600" />
          </div>
          <button
            onClick={logout}
            className="text-gray-600 hover:text-red-600 transition"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
