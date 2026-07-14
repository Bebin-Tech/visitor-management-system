import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { loginUser } from '../services/api';

const Login = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await loginUser(credentials);
            login(data);
            navigate('/');
        } catch (error) {
            console.error("Login error:", error);
            // Get the actual baseURL being used by the api service
            const actualApiUrl = error.config?.baseURL || "Unknown";
            const errorMsg = `Connection Failed.

The app is trying to reach the database at: ${actualApiUrl}

If this URL is wrong, you must update the REACT_APP_API_URL in Render and redeploy with 'Clear Build Cache'.`;
            alert(errorMsg);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f8f7f4]">
            {/* Branding Top Left */}
            <div className="p-8 flex items-center space-x-3">
                <div className="w-12 h-12 bg-white shadow-sm rounded-lg flex items-center justify-center p-1">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-full h-full object-contain"
                        onError={(e) => e.target.style.display = 'none'}
                    />
                </div>
                <div className="text-xl font-black flex items-center">
                    <span className="text-[#1a237e]">SHK</span>
                    <span className="text-[#d4a017] ml-1">VMS</span>
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-4 pb-20">
                <div className="bg-white rounded-[2.5rem] shadow-xl w-full max-w-[450px] p-12 flex flex-col items-center">
                    <h2 className="text-4xl font-bold text-[#1a237e] mb-2">Sign In</h2>
                    <p className="text-gray-400 text-sm mb-10">Welcome back to SHK Industries</p>

                    <form onSubmit={handleSubmit} className="w-full space-y-6">
                        <div>
                            <label className="block text-gray-800 font-bold text-sm mb-2">Email Address</label>
                            <input
                                type="text"
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-gray-300"
                                placeholder="name@shkindustries.com"
                                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-gray-800 font-bold text-sm mb-2">Password</label>
                            <input
                                type="password"
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-gray-300"
                                placeholder="********"
                                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                required
                            />
                        </div>

                        <div className="flex items-center justify-between text-sm py-2">
                            <label className="flex items-center text-gray-500 cursor-pointer">
                                <input type="checkbox" className="mr-2 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                                Remember me
                            </label>
                            <button type="button" className="text-[#1a237e] font-bold hover:underline">Forgot Password?</button>
                        </div>

                        <button className="w-full bg-[#1a237e] text-white py-4 rounded-xl hover:bg-[#121858] transition-all font-bold shadow-lg uppercase tracking-widest text-sm mt-4">
                            SIGN IN
                        </button>

                        <button
                            type="button"
                            onClick={async () => {
                                try {
                                    const response = await fetch(process.env.REACT_APP_API_URL || 'https://shk-vms-backend.onrender.com/api/auth/roles');
                                    if (response.ok) alert("Connection Successful! Your backend is online.");
                                    else alert("Backend found, but it returned an error. Status: " + response.status);
                                } catch (e) {
                                    alert("Connection Failed! The backend is not responding at this URL.");
                                }
                            }}
                            className="w-full mt-2 text-[10px] font-bold text-gray-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
                        >
                            🔍 Test Server Connection
                        </button>
                    </form>

                    <div className="mt-12 text-[#1a237e] text-xs font-bold tracking-widest opacity-60">
                        version 2.0
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
