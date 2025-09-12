"use client";

import React, { useRef } from 'react';
import Image from "next/image";
import { Printer, Download } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'react-qr-code';
import { motion, AnimatePresence } from "framer-motion";
import { urlService } from '@/app/utils/urlService';

export default function EnhancedBooklet({ data, loading }: any) {
    const printRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    console.log(`Data:`, data);
    

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = () => {
        // Create a custom print window with better control
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error('Please allow popups to download the PDF');
            return;
        }

        // Get the content from current page
        const bookletContent = document.querySelector('.booklet-content');
        
        if (!bookletContent) {
            toast.error('Content not found. Please refresh and try again.');
            printWindow.close();
            return;
        }

        // Build the print document
        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${data?.content?.section1?.name || 'Memorial'} - Booklet</title>
                <style>
                    @page {
                        size: 8.5in 11in;
                        margin: 0.5in;
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: 'Playfair Display', Georgia, serif;
                    }
                    
                    .page {
                        width: 7.5in;
                        page-break-after: always;
                        position: relative;
                    }
                    
                    .page:last-child {
                        page-break-after: avoid;
                    }
                    
                    /* Hide non-print elements */
                    .no-print {
                        display: none !important;
                    }
                    
                    /* Ensure images display */
                    img {
                        max-width: 100%;
                        height: auto;
                        display: block;
                    }
                </style>
            </head>
            <body>
                ${bookletContent.innerHTML}
            </body>
            </html>
        `;

        // Write content to print window
        printWindow.document.write(printContent);
        printWindow.document.close();

        // Wait for content to load then trigger print
        printWindow.onload = () => {
            setTimeout(() => {
                printWindow.print();
                // Close the window after print dialog
                printWindow.onafterprint = () => {
                    printWindow.close();
                };
            }, 500);
        };

        toast.info('Opening print dialog. Select "Save as PDF" to download.');
    };

    if (loading)
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]" />
            </div>
        );

    // Default placeholder content for better visualization
    // Use empty defaults for new users instead of demo data
    const defaultContent = {
        section1: {
            heading: "",
            image: "",
            name: "",
            DOB: "",
            DOD: ""
        },
        section2: [
            {
                label: "",
                image: "",
                description: ""
            }
        ],
        section3: {
            image: "",
            label: "",
            description: ""
        }
    };

    // Ensure we always have a complete content structure
    const content = {
        section1: {
            heading: data?.content?.section1?.heading || defaultContent.section1.heading,
            image: data?.content?.section1?.image || defaultContent.section1.image,
            name: data?.content?.section1?.name || defaultContent.section1.name,
            DOB: data?.content?.section1?.DOB || defaultContent.section1.DOB,
            DOD: data?.content?.section1?.DOD || defaultContent.section1.DOD
        },
        section2: data?.content?.section2?.length > 0 ? data.content.section2 : defaultContent.section2,
        section3: {
            image: data?.content?.section3?.image || defaultContent.section3.image,
            label: data?.content?.section3?.label || defaultContent.section3.label,
            description: data?.content?.section3?.description || defaultContent.section3.description
        }
    };

    return (
        <>
            {/* Print/Download Controls */}
            <div className="no-print bg-white shadow-lg rounded-lg p-4 mb-6 flex justify-between items-center max-w-4xl mx-auto">
                <div>
                    <h2 className="text-xl font-semibold text-gray-800">Booklet Memorial Program</h2>
                    <p className="text-sm text-gray-600 mt-1">Ready for printing on 8.5" x 11" paper (US Letter)</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Download className="w-5 h-5" />
                        Download PDF
                    </button>
                    {/* <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <Printer className="w-5 h-5" />
                        Print
                    </button> */}
                </div>
            </div>

            {/* Print Styles */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@300;400;600&display=swap');
                
                @media print {
                    @page {
                        size: 8.5in 11in;
                        margin: 0.5in;
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    
                    .no-print {
                        display: none !important;
                    }
                    
                    .print-container {
                        width: 7.5in !important;
                        margin: 0 auto !important;
                        padding: 0 !important;
                        page-break-inside: avoid;
                    }
                }
            `}</style>

            {/* Booklet Container */}
            <div ref={contentRef} className="booklet-content">
                <div 
                    ref={printRef}
                    className="print-container bg-white mx-auto shadow-xl"
                    style={{
                        width: '8.5in',
                        padding: '0.5in'
                    }}
                >
                    {/* Front Cover Page */}
                    <div className="page mb-8" style={{ minHeight: '10in', pageBreakAfter: 'always' }}>
                        <div style={{
                            background: 'linear-gradient(135deg, #425586 0%, #2a3654 100%)',
                            color: 'white',
                            padding: '2in 1in',
                            borderRadius: '8px',
                            textAlign: 'center',
                            minHeight: '10in',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            {/* Decorative elements */}
                            <div style={{
                                position: 'absolute',
                                top: '0',
                                left: '0',
                                width: '100%',
                                height: '100%',
                                opacity: 0.1,
                                backgroundImage: 'url("/img/leaf.png")',
                                backgroundSize: '100px',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'top right'
                            }} />

                            <h1 style={{
                                fontFamily: "'Playfair Display', serif",
                                fontSize: '36pt',
                                marginBottom: '0.5in',
                                textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                            }}>
                                {content.section1.heading || "Celebrating Life"}
                            </h1>

                            <p style={{
                                fontSize: '12pt',
                                letterSpacing: '2px',
                                marginBottom: '0.5in',
                                opacity: 0.9
                            }}>
                                IN LOVING MEMORY OF
                            </p>

                            {/* Main Photo */}
                            {content.section1.image && (
                                <div style={{
                                    width: '3in',
                                    height: '3in',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: '4px solid rgba(255,255,255,0.3)',
                                    marginBottom: '0.5in',
                                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                                }}>
                                    <Image
                                        src={content.section1.image}
                                        alt={content.section1.name}
                                        width={300}
                                        height={300}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                            )}

                            {/* Name */}
                            <h2 style={{
                                fontFamily: "'Playfair Display', serif",
                                fontSize: '28pt',
                                marginBottom: '0.25in',
                                textAlign: 'center',
                                textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                            }}>
                                {content.section1.name || "Enter Name"}
                            </h2>

                            {/* Dates */}
                            <div style={{
                                fontSize: '14pt',
                                marginBottom: '0.5in',
                                textAlign: 'center',
                                letterSpacing: '1px'
                            }}>
                                <p style={{ margin: 0 }}>{content.section1.DOB || "Date of Birth"}</p>
                                <p style={{ margin: '8pt 0', fontSize: '18pt' }}>✦</p>
                                <p style={{ margin: 0 }}>{content.section1.DOD || "Date of Death"}</p>
                            </div>
                        </div>
                    </div>

                    {/* Interior Pages - Dynamic Content */}
                    {content.section2 && content.section2.length > 0 && content.section2.map((item: any, index: number) => (
                        <div key={index} className="page mb-8" style={{ minHeight: '10in', pageBreakAfter: 'always' }}>
                            <div style={{
                                padding: '1in',
                                minHeight: '10in'
                            }}>
                                {item.label && (
                                    <h3 style={{
                                        fontFamily: "'Playfair Display', serif",
                                        fontSize: '24pt',
                                        color: '#425586',
                                        marginBottom: '0.5in',
                                        textAlign: 'center',
                                        borderBottom: '2px solid #425586',
                                        paddingBottom: '0.25in'
                                    }}>
                                        {item.label}
                                    </h3>
                                )}

                                {item.image && (
                                    <div style={{
                                        width: '4in',
                                        height: '3in',
                                        margin: '0 auto 0.5in',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }}>
                                        <Image
                                            src={item.image}
                                            alt={item.label || "Memory"}
                                            width={400}
                                            height={300}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                )}

                                {item.description && (
                                    <p style={{
                                        fontSize: '12pt',
                                        lineHeight: '1.8',
                                        textAlign: 'justify',
                                        color: '#333',
                                        fontFamily: "'Open Sans', sans-serif"
                                    }}>
                                        {item.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Back Cover Page */}
                    <div className="page" style={{ minHeight: '10in' }}>
                        <div style={{
                            padding: '1in',
                            minHeight: '10in',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                        }}>
                            {content.section3.label && (
                                <h3 style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontSize: '24pt',
                                    color: '#425586',
                                    marginBottom: '0.5in',
                                    textAlign: 'center'
                                }}>
                                    {content.section3.label}
                                </h3>
                            )}

                            {content.section3.image && (
                                <div style={{
                                    width: '3in',
                                    height: '3in',
                                    borderRadius: '50%',
                                    overflow: 'hidden',
                                    border: '4px solid #425586',
                                    marginBottom: '0.5in',
                                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                }}>
                                    <Image
                                        src={content.section3.image}
                                        alt="Memorial"
                                        width={300}
                                        height={300}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                            )}

                            {content.section3.description && (
                                <div style={{
                                    backgroundColor: 'white',
                                    padding: '0.5in',
                                    borderRadius: '8px',
                                    marginBottom: '0.5in',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                    maxWidth: '5in'
                                }}>
                                    <p style={{
                                        fontSize: '11pt',
                                        lineHeight: '1.6',
                                        textAlign: 'center',
                                        color: '#333',
                                        fontStyle: 'italic'
                                    }}>
                                        {content.section3.description}
                                    </p>
                                </div>
                            )}

                            {/* Platform Branding */}
                            <div style={{
                                marginTop: '1in',
                                textAlign: 'center',
                                paddingTop: '0.25in',
                                borderTop: '1px solid #ddd'
                            }}>
                                <Image
                                    src="/img/logo-new.png"
                                    alt="My Life, My Story"
                                    width={60}
                                    height={30}
                                    style={{ objectFit: 'contain', margin: '0 auto' }}
                                />
                                <p style={{ fontSize: '8pt', color: '#999', marginTop: '4pt' }}>
                                    Created with My Life, My Story
                                </p>
                            </div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="text-center py-8 border-t border-gray-200 mt-2"
                        >
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">Share This Memorial</h3>
                            <div className="inline-block p-4 bg-white rounded-xl shadow-lg">
                                <QRCode
                                    value={data?.publicSlug && data?.type 
                                        ? urlService.getObituaryUrl(data.publicSlug, data.type)
                                        : `${window.location.origin}/memorial/${data._id}`
                                    }
                                    size={150}
                                    level="H"
                                />
                            </div>
                            <p className="text-sm text-gray-600 mt-4">Scan to visit this memorial page</p>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* Instructions for Users */}
            <div className="no-print max-w-4xl mx-auto mt-6 bg-blue-50 rounded-lg p-4 border border-blue-200 mb-2">
                <h3 className="font-semibold text-blue-900 mb-2">Printing Instructions:</h3>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                    <li>Print on 8.5" x 11" (US Letter) paper</li>
                    <li>Select "Actual Size" or "100%" scale (do not fit to page)</li>
                    <li>Use heavier paper stock (32 lb or 80 gsm) for a professional feel</li>
                    <li>Print double-sided for a booklet effect</li>
                    <li>Bind or staple along the left edge</li>
                </ul>
            </div>
        </>
    );
}