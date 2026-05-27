import React, { useState, useRef, useCallback } from 'react';
import { addVisitor } from '../services/api';
import { useNavigate } from 'react-router-dom';
import Webcam from "react-webcam";
import { QRCodeCanvas } from 'qrcode.react';
import { Camera, RefreshCw, Printer } from 'lucide-react';

/**
 * AddVisitor Component
 *
 * Provides a user interface for registering new visitors in real-time.
 * Features include:
 * - Webcam capture for visitor photos
 * - Form for visitor details (name, email, phone, ID proof, etc.)
 * - Automatic generation of a visitor pass with a QR code
 * - Option to print the generated visitor pass
 */
const AddVisitor = () => {
    const navigate = useNavigate();
    const webcamRef = useRef(null);

    // State for managing visitor photo and registration status
    const [imgSrc, setImgSrc] = useState(null);
    const [isRegistered, setIsRegistered] = useState(false);
    const [visitorId, setVisitorId] = useState(null);

    // State for the registration form data
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '',
        id_proof_type: 'Aadhar', id_proof_number: '',
        host_name: '', purpose: ''
    });

    /**
     * Captures a screenshot from the webcam and updates the imgSrc state.
     */
    const capture = useCallback(() => {
        const imageSrc = webcamRef.current.getScreenshot();
        setImgSrc(imageSrc);
    }, [webcamRef]);

    /**
     * Handles changes in form input fields.
     * @param {React.ChangeEvent} e The input change event.
     */
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    /**
     * Submits the visitor registration form.
     * Validates that a photo has been captured, prepares FormData,
     * and calls the API to add the visitor.
     * @param {React.FormEvent} e The form submission event.
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!imgSrc) {
            alert("Please capture a visitor photo first");
            return;
        }

        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        data.append('photo', imgSrc);

        try {
            const response = await addVisitor(data);
            setVisitorId(response.data.visitor_id);
            setIsRegistered(true);
        } catch (error) {
            console.error("Error adding visitor:", error);
            const errorMsg = error.response?.data?.msg || "Server connection failed. Please ensure the backend is running.";
            alert(`Error adding visitor: ${errorMsg}`);
        }
    };

    /**
     * Triggers the browser's print dialog to print the visitor pass.
     */
    const handlePrint = () => {
        window.print();
    };

    // If registration is successful, show the Visitor Pass view
    if (isRegistered) {
        return (
            <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-lg border border-gray-200 text-center print:shadow-none print:border-0">
                <h2 className="text-2xl font-bold mb-4 text-indigo-900">Visitor Pass Generated</h2>
                <div id="printable-pass" className="p-4 border-2 border-indigo-500 rounded-lg mb-6">
                    <img src={imgSrc} alt="Visitor" className="w-32 h-32 mx-auto rounded-full mb-4 border-2 border-indigo-100 object-cover" />
                    <h3 className="text-xl font-bold">{formData.name}</h3>
                    <p className="text-gray-600 mb-4">{formData.phone}</p>
                    <div className="flex justify-center mb-4">
                        <QRCodeCanvas value={`VISITOR_ID:${visitorId}`} size={150} level={"H"} />
                    </div>
                    <p className="text-sm text-gray-500 uppercase tracking-widest font-bold">Pass ID: {visitorId}</p>
                </div>
                <div className="flex space-x-4 justify-center print:hidden">
                    <button onClick={handlePrint} className="flex items-center bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold">
                        <Printer className="mr-2 w-5 h-5" /> Print Pass
                    </button>
                    <button onClick={() => navigate('/visitors')} className="text-gray-600 font-medium">Go to List</button>
                </div>
            </div>
        );
    }

    // Default view: Registration Form
    return (
        <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">Real-time Visitor Registration</h2>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Left Side: Camera Preview and Capture */}
                <div className="space-y-4">
                    <div className="relative bg-black rounded-xl overflow-hidden aspect-video flex items-center justify-center">
                        {!imgSrc ? (
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <img src={imgSrc} alt="Captured" className="w-full h-full object-cover" />
                        )}
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                            {!imgSrc ? (
                                <button type="button" onClick={capture} className="bg-white/90 p-3 rounded-full shadow-xl hover:bg-white text-indigo-600 transition">
                                    <Camera className="w-8 h-8" />
                                </button>
                            ) : (
                                <button type="button" onClick={() => setImgSrc(null)} className="bg-white/90 p-3 rounded-full shadow-xl hover:bg-white text-red-600 transition">
                                    <RefreshCw className="w-8 h-8" />
                                </button>
                            )}
                        </div>
                    </div>
                    <p className="text-sm text-center text-gray-500 font-medium">Capture a clear front-facing photo of the visitor</p>
                </div>

                {/* Right Side: Visitor and Host Details Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">Full Name</label>
                        <input type="text" name="name" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="John Doe" required />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">Phone</label>
                        <input type="text" name="phone" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="+1234567890" required />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">Email</label>
                        <input type="email" name="email" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="john@example.com" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">ID Type</label>
                        <select name="id_proof_type" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                            <option>Aadhar</option>
                            <option>PAN Card</option>
                            <option>Driving License</option>
                            <option>Passport</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">ID Number</label>
                        <input type="text" name="id_proof_number" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="XXXX-XXXX-XXXX" required />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">Host Name</label>
                        <input type="text" name="host_name" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Manager Name" required />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1 uppercase text-[10px] tracking-wider">Purpose</label>
                        <input type="text" name="purpose" onChange={handleChange} className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Meeting" required />
                    </div>
                    <div className="md:col-span-2 mt-4">
                        <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-bold shadow-lg shadow-indigo-100">
                            Register & Generate Pass
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddVisitor;
