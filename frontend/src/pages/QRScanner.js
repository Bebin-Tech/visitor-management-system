import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { checkoutVisitor, checkinVisitor } from '../services/api';
import { LogIn, LogOut, ShieldCheck, User, Clock, Camera, CameraOff, Power } from 'lucide-react';

const QRScanner = () => {
    const [devices, setDevices] = useState([]);
    const [selectedInCamera, setSelectedInCamera] = useState('');
    const [selectedOutCamera, setSelectedOutCamera] = useState('');

    // ON/OFF States for cameras
    const [isInActive, setIsInActive] = useState(false);
    const [isOutActive, setIsOutActive] = useState(false);

    const [scannedVisitors, setScannedVisitors] = useState([]);
    const [activeVisitor, setActiveVisitor] = useState(null);

    const scannerInRef = useRef(null);
    const scannerOutRef = useRef(null);
    const isStartingIn = useRef(false);
    const isStartingOut = useRef(false);

    // To prevent multiple rapid scans of the same QR code
    const lastScannedRef = useRef(new Map()); // Map<id_type, timestamp>

    // Load available cameras
    useEffect(() => {
        Html5Qrcode.getCameras().then(cameras => {
            if (cameras && cameras.length > 0) {
                setDevices(cameras);
                setSelectedInCamera(cameras[0].id);
                if (cameras.length > 1) {
                    setSelectedOutCamera(cameras[1].id);
                } else {
                    setSelectedOutCamera(cameras[0].id);
                }
            }
        }).catch(err => console.error("Error getting cameras", err));

        return () => {
            if (scannerInRef.current) scannerInRef.current.stop().catch(() => {});
            if (scannerOutRef.current) scannerOutRef.current.stop().catch(() => {});
        };
    }, []);

    const startScanner = async (type, cameraId) => {
        const elementId = type === 'IN' ? 'reader-in' : 'reader-out';
        const scannerRef = type === 'IN' ? scannerInRef : scannerOutRef;
        const startingFlag = type === 'IN' ? isStartingIn : isStartingOut;

        if (startingFlag.current) return;
        startingFlag.current = true;

        try {
            if (scannerRef.current) {
                try { await scannerRef.current.stop(); } catch (e) {}
            }
            const scanner = new Html5Qrcode(elementId);
            scannerRef.current = scanner;

            await scanner.start(
                cameraId,
                { fps: 10, qrbox: { width: 250, height: 250 } },
                (result) => onScanSuccess(result, type),
                (err) => {}
            );
        } catch (err) {
            console.error(`Failed to start scanner ${type}:`, err);
        } finally {
            startingFlag.current = false;
        }
    };

    const stopScanner = async (type) => {
        const scannerRef = type === 'IN' ? scannerInRef : scannerOutRef;
        if (scannerRef.current) {
            try {
                await scannerRef.current.stop();
                scannerRef.current = null;
            } catch (e) {
                console.error(`Failed to stop scanner ${type}:`, e);
            }
        }
    };

    // React to IN Camera Toggle
    useEffect(() => {
        if (isInActive && selectedInCamera) {
            startScanner('IN', selectedInCamera);
        } else if (!isInActive) {
            stopScanner('IN');
        }
    }, [isInActive, selectedInCamera]);

    // React to OUT Camera Toggle
    useEffect(() => {
        if (isOutActive && selectedOutCamera) {
            startScanner('OUT', selectedOutCamera);
        } else if (!isOutActive) {
            stopScanner('OUT');
        }
    }, [isOutActive, selectedOutCamera]);

    const onScanSuccess = async (result, type) => {
        const now = Date.now();
        const scanKey = `${result}_${type}`;

        // Prevent multiple scans: Check if this specific QR was scanned in the last 5 seconds
        if (lastScannedRef.current.has(scanKey)) {
            const lastTime = lastScannedRef.current.get(scanKey);
            if (now - lastTime < 5000) return; // Ignore if less than 5 seconds ago
        }

        lastScannedRef.current.set(scanKey, now);

        if (result.startsWith("VISITOR_ID:")) {
            const visitorId = result.split(":")[1];
            try {
                let response;
                if (type === 'IN') {
                    response = await checkinVisitor(visitorId);
                } else {
                    response = await checkoutVisitor(visitorId);
                }

                const newScan = {
                    id: visitorId,
                    type: type,
                    time: new Date().toLocaleTimeString(),
                    ...response.data.visitor
                };

                setActiveVisitor(newScan);
                setScannedVisitors(prev => [newScan, ...prev].slice(0, 10));
                setTimeout(() => setActiveVisitor(null), 5000);
            } catch (error) {
                console.error("Scan error", error);
                // Clear the throttle if the API failed so they can try again
                lastScannedRef.current.delete(scanKey);
            }
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ENTRY TERMINAL */}
                <div className={`bg-white p-5 rounded-xl shadow-sm border transition-all ${isInActive ? 'border-green-200 ring-2 ring-green-50' : 'border-gray-200'}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className={`text-lg font-bold flex items-center ${isInActive ? 'text-green-700' : 'text-gray-400'}`}>
                            <LogIn className="mr-2 w-5 h-5" /> ENTRY TERMINAL (IN)
                        </h2>
                        <div className="flex items-center space-x-3">
                            <select
                                className="text-[10px] border rounded p-1 outline-none bg-gray-50 font-bold uppercase disabled:opacity-50"
                                value={selectedInCamera}
                                onChange={(e) => setSelectedInCamera(e.target.value)}
                                disabled={isInActive}
                            >
                                {devices.map(d => <option key={d.id} value={d.id}>{d.label || `Camera ${d.id.substring(0,5)}`}</option>)}
                            </select>
                            <button
                                onClick={() => setIsInActive(!isInActive)}
                                className={`p-2 rounded-full transition-all ${isInActive ? 'bg-green-600 text-white shadow-lg shadow-green-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                                title={isInActive ? "Turn Camera OFF" : "Turn Camera ON"}
                            >
                                {isInActive ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                    <div className="relative w-full aspect-video bg-gray-900 rounded-lg overflow-hidden border-4 border-gray-50 shadow-inner group">
                        <div id="reader-in" className="w-full h-full"></div>
                        {!isInActive && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 text-gray-500 z-10">
                                <Power className="w-12 h-12 mb-2 opacity-20" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Camera Offline</p>
                                <button
                                    onClick={() => setIsInActive(true)}
                                    className="mt-4 px-4 py-1.5 bg-green-600 text-white rounded-full text-[10px] font-bold hover:bg-green-700 transition"
                                >
                                    Activate Scanner
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* EXIT TERMINAL */}
                <div className={`bg-white p-5 rounded-xl shadow-sm border transition-all ${isOutActive ? 'border-red-200 ring-2 ring-red-50' : 'border-gray-200'}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className={`text-lg font-bold flex items-center ${isOutActive ? 'text-red-700' : 'text-gray-400'}`}>
                            <LogOut className="mr-2 w-5 h-5" /> EXIT TERMINAL (OUT)
                        </h2>
                        <div className="flex items-center space-x-3">
                            <select
                                className="text-[10px] border rounded p-1 outline-none bg-gray-50 font-bold uppercase disabled:opacity-50"
                                value={selectedOutCamera}
                                onChange={(e) => setSelectedOutCamera(e.target.value)}
                                disabled={isOutActive}
                            >
                                {devices.map(d => <option key={d.id} value={d.id}>{d.label || `Camera ${d.id.substring(0,5)}`}</option>)}
                            </select>
                            <button
                                onClick={() => setIsOutActive(!isOutActive)}
                                className={`p-2 rounded-full transition-all ${isOutActive ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                                title={isOutActive ? "Turn Camera OFF" : "Turn Camera ON"}
                            >
                                {isOutActive ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                    <div className="relative w-full aspect-video bg-gray-900 rounded-lg overflow-hidden border-4 border-gray-50 shadow-inner">
                        <div id="reader-out" className="w-full h-full"></div>
                        {!isOutActive && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/90 text-gray-500 z-10">
                                <Power className="w-12 h-12 mb-2 opacity-20" />
                                <p className="text-[10px] font-black uppercase tracking-widest">Camera Offline</p>
                                <button
                                    onClick={() => setIsOutActive(true)}
                                    className="mt-4 px-4 py-1.5 bg-red-600 text-white rounded-full text-[10px] font-bold hover:bg-red-700 transition"
                                >
                                    Activate Scanner
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* VISITOR DETAILS SECTION */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
                <div className="bg-indigo-900 p-4 text-white flex items-center justify-between">
                    <h3 className="font-bold flex items-center uppercase tracking-wider text-sm">
                        <User className="mr-2 w-4 h-4" /> Visitor Details Section (Recent Activity)
                    </h3>
                    <div className="flex space-x-2">
                        <span className="text-[10px] bg-green-600 px-2 py-1 rounded font-bold uppercase tracking-tighter">Live Database Sync</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {scannedVisitors.length > 0 ? (
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 text-gray-500 text-[10px] uppercase font-black border-b">
                                <tr>
                                    <th className="px-6 py-4">Photo</th>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Phone</th>
                                    <th className="px-6 py-4 text-center">Movement</th>
                                    <th className="px-6 py-4">Time</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {scannedVisitors.map((v, i) => (
                                    <tr key={i} className={`animate-in slide-in-from-bottom duration-500 ${i === 0 ? 'bg-indigo-50/30' : ''}`}>
                                        <td className="px-6 py-3">
                                            <div className="w-12 h-12 rounded-lg border-2 border-white shadow-sm overflow-hidden bg-gray-200">
                                                <img
                                                    src={`http://localhost:5000/api/visitors/photo/${v.id}`}
                                                    onError={(e) => e.target.src="/img.png"}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 font-bold text-gray-800 text-sm uppercase">{v.name}</td>
                                        <td className="px-6 py-3 text-gray-500 text-xs font-mono">{v.phone}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                                v.type === 'IN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                                {v.type === 'IN' ? <LogIn className="w-3 h-3 mr-1" /> : <LogOut className="w-3 h-3 mr-1" />}
                                                {v.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-gray-600 font-bold text-xs">{v.time}</td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex items-center justify-end text-green-600 font-bold text-[10px]">
                                                <ShieldCheck className="w-3 h-3 mr-1" /> SAVED
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-16 text-center text-gray-300">
                            <Camera className="mx-auto w-16 h-16 mb-4 opacity-10" />
                            <p className="font-black uppercase text-xs tracking-[0.2em]">Awaiting Visitor Scanning...</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Floating Notification */}
            {activeVisitor && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in duration-300">
                    <div className={`flex items-center space-x-4 p-4 rounded-2xl shadow-2xl border-2 ${
                        activeVisitor.type === 'IN' ? 'bg-green-600 border-green-400' : 'bg-red-600 border-red-400'
                    } text-white min-w-[300px]`}>
                         <div className="bg-white/20 p-3 rounded-xl">
                             {activeVisitor.type === 'IN' ? <LogIn className="w-8 h-8" /> : <LogOut className="w-8 h-8" />}
                         </div>
                         <div>
                             <p className="text-[10px] font-black opacity-80 uppercase tracking-widest">Successful {activeVisitor.type}</p>
                             <p className="text-xl font-black uppercase leading-tight">{activeVisitor.name}</p>
                             <div className="flex items-center opacity-90 mt-1">
                                 <Clock className="w-3 h-3 mr-1" />
                                 <span className="text-xs font-bold">{activeVisitor.time}</span>
                             </div>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QRScanner;
