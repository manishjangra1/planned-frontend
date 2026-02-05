import React from 'react';
import { Dialog } from '@mui/material';
import { X, Shield, Mail, CheckCircle, ArrowRight, Upload, Lock } from 'lucide-react';

interface TrustedContactGuidanceProps {
    open: boolean;
    onClose: () => void;
    onContinue: () => void;
}

const TrustedContactGuidance: React.FC<TrustedContactGuidanceProps> = ({ open, onClose, onContinue }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: { xs: '0px', sm: '24px' },
                    margin: { xs: '16px', sm: '32px' },
                    width: { xs: 'calc(100% - 32px)', sm: 'auto' },
                    maxWidth: '900px',
                    overflow: 'hidden'
                }
            }}
        >
            <div className="flex flex-col md:flex-row min-h-[500px]">
                {/* Left Side - Visual/Hero */}
                <div className="md:w-1/3 bg-gradient-to-br from-[#425586] to-[#2a3655] p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-2xl"></div>
                    <div className="absolute bottom-0 right-0 w-48 h-48 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl"></div>

                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center mb-6">
                            <Shield className="w-6 h-6 text-white" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-bold mb-4 leading-tight">Secure Your Digital Legacy</h2>
                        <p className="text-white/80 text-sm leading-relaxed">
                            Trusted contacts are the guardians of your digital presence. By adding a trusted contact, you're ensuring your important memories and documents are in safe hands.
                        </p>
                    </div>

                    <div className="relative z-10 mt-8">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                <Lock className="w-4 h-4 text-green-300" />
                            </div>
                            <div className="text-sm font-medium">End-to-end Encrypted</div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                <Upload className="w-4 h-4 text-blue-300" />
                            </div>
                            <div className="text-sm font-medium">Secure File Sharing</div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Steps & Actions */}
                <div className="md:w-2/3 p-6 sm:p-8 bg-white flex flex-col">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-bold text-gray-800">How it works</h3>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                        >
                            <X className="w-4 h-4 text-gray-600" />
                        </button>
                    </div>

                    <div className="flex-1 space-y-6">
                        {/* Step 1 */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-[#425586] font-bold">
                                1
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-1">Add Contact Details</h4>
                                <p className="text-sm text-gray-500 leading-relaxed">
                                    Enter the name and email address of the person you want to designate as a trusted contact.
                                </p>
                            </div>
                        </div>

                        {/* Step 2 */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-[#425586] font-bold">
                                2
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-1">Send Invitation</h4>
                                <p className="text-sm text-gray-500 leading-relaxed">
                                    We'll send them a secure email invitation. They'll need to accept this invitation to be connected to your account.
                                </p>
                            </div>
                        </div>

                        {/* Step 3 */}
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-[#425586] font-bold">
                                3
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-1">Manage Permissions</h4>
                                <p className="text-sm text-gray-500 leading-relaxed">
                                    Once connected, you can choose exactly which memories, or wishes you want to share with them. Nothing is shared by default.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-100 mt-8 pt-6 flex justify-end gap-4">
                        <button
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onContinue}
                            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-medium hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2"
                        >
                            I Understand, Proceed
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </Dialog>
    );
};

export default TrustedContactGuidance;
