'use client';

import React, { useEffect, useState } from 'react';
import { Download, AlertCircle, Check } from 'lucide-react';
import { toast } from 'sonner';
import packageServiceInstance from '@/app/services/packageService';
import appServiceInstance from '@/app/services/AppServices';

interface TrackedPDFDownloadProps {
    data?: any;
    type: 'trifold' | 'booklet';
}

// Helper to read a cookie
function getCookie(name: string) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
}


export default function TrackedPDFDownload({ data, type }: TrackedPDFDownloadProps) {
    const [loading, setLoading] = useState(false);
    const [downloadCount, setDownloadCount] = useState(0);
    const [downloadLimit, setDownloadLimit] = useState(0);
    const [canDownload, setCanDownload] = useState(true);
    const [remainingDownloads, setRemainingDownloads] = useState<number | null>(null);
    const [token, setToken] = useState<string | null>(null);


    useEffect(() => {
        setToken(getCookie("token"));
        checkDownloadStatus();
    }, []);

    const checkDownloadStatus = async () => {
        try {
            const subscriptionAccess = await packageServiceInstance.getCurrentSubscription();
            if (subscriptionAccess && subscriptionAccess.subscription) {
                const { subscription, downloadsRemaining } = subscriptionAccess;
                const packageData = subscription.package;

                const limit = packageData?.features?.downloadLimit || 0;
                const currentCount = subscription.downloadCount || 0;

                setDownloadCount(currentCount);
                setDownloadLimit(limit);
                setRemainingDownloads(downloadsRemaining);
                setCanDownload(downloadsRemaining > 0 && subscriptionAccess.canDownload);
            }
        } catch (error) {
            console.error("Error checking download status:", error);
            setCanDownload(true);
        }
    };

    const trackDownload = async () => {
        if (!token) return false; // no token yet
        try {
            // const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080";
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8070/api/v1";
            const response = await fetch(`${baseUrl}/subscription/track-download`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    // Authorization: `Bearer ${localStorage.getItem("token")}`,
                    Authorization: `Bearer ${token}`,

                },
                body: JSON.stringify({
                    contentType: type === "trifold" ? "trifold_pdf" : "booklet_pdf",
                    contentId: data?._id || "preview",
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || "Failed to track download");
            }

            const result = await response.json();

            setDownloadCount(result.data.downloadCount);
            setRemainingDownloads(result.data.remainingDownloads); // 👈 update here
            setCanDownload(result.data.remainingDownloads > 0);

            return true;
        } catch (error: any) {
            console.error("Error tracking download:", error);
            if (error.message.includes("limit reached")) {
                setCanDownload(false);
                toast.error(
                    `Download limit reached. You have used ${downloadLimit} of ${downloadLimit} downloads.`
                );
                return false;
            }
            return true;
        }
    };


    // const checkDownloadStatus = async () => {
    //     try {
    //         const subscriptionAccess = await packageServiceInstance.getCurrentSubscription();
    //         if (subscriptionAccess && subscriptionAccess.subscription) {

    //             console.log(`Subscription access:`, subscriptionAccess);
                
    //             const { subscription, downloadsRemaining } = subscriptionAccess;
    //             const packageData = subscription.package;
                
    //             // Get download limit from package features
    //             const limit = packageData?.features?.downloadLimit || 0;
    //             const currentCount = subscription.downloadCount || 0;
                
    //             setDownloadCount(currentCount);
    //             setDownloadLimit(limit);
    //             setCanDownload(downloadsRemaining > 0 && subscriptionAccess.canDownload);
    //         }
    //     } catch (error) {
    //         console.error('Error checking download status:', error);
    //         // Default to allowing download if we can't check
    //         setCanDownload(true);
    //     }
    // };

    // const trackDownload = async () => {
    //     try {
    //         const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';
    //         const response = await fetch(`${baseUrl}/api/v1/subscription/track-download`, {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //                 'Authorization': `Bearer ${localStorage.getItem('token')}`
    //             },
    //             body: JSON.stringify({
    //                 contentType: type === 'trifold' ? 'trifold_pdf' : 'booklet_pdf',
    //                 contentId: data?._id || 'preview'
    //             })
    //         });

    //         if (!response.ok) {
    //             const error = await response.json();
    //             throw new Error(error.message || 'Failed to track download');
    //         }

    //         const result = await response.json();
    //         setDownloadCount(result.data.downloadCount);
    //         setCanDownload(result.data.remainingDownloads > 0);
            
    //         return true;
    //     } catch (error: any) {
    //         console.error('Error tracking download:', error);
    //         if (error.message.includes('limit reached')) {
    //             setCanDownload(false);
    //             toast.error(`Download limit reached. You have used ${downloadLimit} of ${downloadLimit} downloads.`);
    //             return false;
    //         }
    //         // Continue with download even if tracking fails
    //         return true;
    //     }
    // };

    const handleDownload = async () => {
        if (!canDownload) {
            toast.error(`Download limit reached. You have used ${downloadLimit} of ${downloadLimit} downloads. Please upgrade your package for more downloads.`);
            return;
        }

        setLoading(true);

        try {
            // Track the download first
            const canProceed = await trackDownload();
            if (!canProceed) {
                setLoading(false);
                return;
            }

            if (type === 'trifold') {
                await downloadTrifold();
            } else {
                await downloadBooklet();
            }

            toast.success('PDF download started. Please check your downloads folder.');
            
            // Refresh download status
            await checkDownloadStatus();
        } catch (error) {
            console.error('Error downloading PDF:', error);
            toast.error('Failed to download PDF. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const downloadTrifold = async () => {
        // Get the content from current page
        const outsidePanel = document.querySelector('.trifold-outside-panel');
        const insidePanel = document.querySelector('.trifold-inside-panel');
        
        if (!outsidePanel || !insidePanel) {
            throw new Error('Content not found');
        }

        // Create a blob with the HTML content
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${data?.content?.page1?.section3?.name || 'Memorial'} - Trifold</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@300;400;600&display=swap');
                    
                    @page {
                        size: 11in 8.5in landscape;
                        margin: 0;
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: 'Open Sans', sans-serif;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    
                    .page {
                        width: 11in;
                        height: 8.5in;
                        max-height: 8.5in;
                        page-break-after: always;
                        page-break-inside: avoid;
                        position: relative;
                        overflow: hidden;
                    }
                    
                    .page:last-child {
                        page-break-after: avoid;
                    }
                    
                    .no-print {
                        display: none !important;
                    }
                    
                    img {
                        max-width: 100%;
                        height: auto;
                        page-break-inside: avoid;
                        break-inside: avoid;
                    }
                    
                    /* Prevent content from breaking across pages */
                    .print-container {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                        width: 11in !important;
                        height: 8.5in !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: hidden !important;
                    }
                    
                    /* Ensure trifold panels stay together */
                    .trifold-outside-panel,
                    .trifold-inside-panel {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                        width: 11in !important;
                        height: 8.5in !important;
                        overflow: hidden !important;
                    }
                    
                    /* Prevent grid layouts from breaking */
                    [style*="grid"] {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    /* Ensure all content sections stay together */
                    div[style*="padding"] {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    /* Prevent text blocks from breaking */
                    h1, h2, h3, h4, h5, h6, p {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    
                    /* Ensure QR codes and images stay together */
                    .text-center,
                    [class*="text-center"] {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }

                    /* Preserve all inline styles */
                    ${Array.from(document.styleSheets)
                        .filter(sheet => {
                            try {
                                return sheet.cssRules;
                            } catch (e) {
                                return false;
                            }
                        })
                        .map(sheet => {
                            try {
                                return Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n');
                            } catch (e) {
                                return '';
                            }
                        })
                        .join('\n')
                    }
                </style>
            </head>
            <body>
                <div class="page">
                    ${outsidePanel.outerHTML}
                </div>
                <div class="page">
                    ${insidePanel.outerHTML}
                </div>
                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                            setTimeout(function() {
                                window.close();
                            }, 100);
                        }, 1000);
                    }
                </script>
            </body>
            </html>
        `;

        // Create a blob and download
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        // Open in new window for printing/saving as PDF
        const printWindow = window.open(url, '_blank');
        if (!printWindow) {
            throw new Error('Please allow popups to download the PDF');
        }
    };

    const downloadBooklet = async () => {
        // Similar implementation for booklet
        const bookletContent = document.querySelector('.booklet-container');
        if (!bookletContent) {
            throw new Error('Booklet content not found');
        }

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${data?.content?.section1?.name || 'Memorial'} - Booklet</title>
                <style>
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Georgia, serif;
                    }
                    
                    .booklet-page {
                        width: 210mm;
                        height: 297mm;
                        page-break-after: always;
                    }
                </style>
            </head>
            <body>
                ${bookletContent.innerHTML}
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(function() {
                            window.close();
                        }, 100);
                    }
                </script>
            </body>
            </html>
        `;

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const printWindow = window.open(url, '_blank');
        if (!printWindow) {
            throw new Error('Please allow popups to download the PDF');
        }
    };

    // const remainingDownloads = downloadLimit - downloadCount;

    return (
        <div className="flex items-center gap-3">
            <button
                onClick={handleDownload}
                disabled={loading || !canDownload}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    canDownload 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                }`}
            >
                {loading ? (
                    <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                        <span>Processing...</span>
                    </>
                ) : (
                    <>
                        <Download className="w-5 h-5" />
                        <span>Download PDF</span>
                    </>
                )}
            </button>
            
            {/* Download counter badge */}
            {/* <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                remainingDownloads > 0 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
            }`}>
                {remainingDownloads > 0 ? (
                    <span className="flex items-center gap-1">
                        <Check className="w-4 h-4" />
                        {remainingDownloads} downloads left
                    </span>
                ) : (
                    <span className="flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        No downloads left
                    </span>
                )}
            </div> */}
            <div
                className={`px-3 py-1 rounded-full text-sm font-medium ${remainingDownloads && remainingDownloads > 0
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
            >
                {remainingDownloads && remainingDownloads > 0 ? (
                    <span className="flex items-center gap-1">
                        <Check className="w-4 h-4" />
                        {remainingDownloads} downloads left
                    </span>
                ) : (
                    <span className="flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        No downloads left
                    </span>
                )}
            </div>
        </div>
    );
}