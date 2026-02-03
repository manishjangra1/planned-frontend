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
        // Restore subscription check so download limits are enforced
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
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
            const response = await fetch(`${baseUrl}/subscription/track-download`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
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
            setRemainingDownloads(result.data.remainingDownloads);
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
            // Continue with download even if tracking fails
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
        // Restore limit check so the button respects subscription limits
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
        // Use html2canvas + jsPDF to capture the trifold panels onto a large
        // A1 landscape sheet so printed text is physically bigger.
        const [html2canvasModule, jsPDFModule] = await Promise.all([
            import('html2canvas'),
            import('jspdf')
        ]);

        const html2canvas = html2canvasModule.default;
        const jsPDF = jsPDFModule.default;

        const outsidePanel = document.querySelector('.trifold-outside-panel') as HTMLElement | null;
        const insidePanel = document.querySelector('.trifold-inside-panel') as HTMLElement | null;

        if (!outsidePanel || !insidePanel) {
            throw new Error('Could not find trifold content to export. Please refresh the page and try again.');
        }

        // Create PDF: A2, landscape, millimetres (larger than A3/A4, smaller than A1)
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a2',
        });

        // Helper to add a canvas to the PDF without cropping, preserving aspect ratio
        const addCanvasToPdf = (canvas: HTMLCanvasElement, isFirstPage: boolean) => {
            const pageWidth = pdf.internal.pageSize.getWidth();   // in mm
            const pageHeight = pdf.internal.pageSize.getHeight(); // in mm

            const imgAspect = canvas.width / canvas.height;
            const pageAspect = pageWidth / pageHeight;

            let renderWidth: number;
            let renderHeight: number;

            if (imgAspect > pageAspect) {
                // Image is relatively wider than the page: fit by width
                renderWidth = pageWidth;
                renderHeight = pageWidth / imgAspect;
            } else {
                // Image is relatively taller than the page: fit by height
                renderHeight = pageHeight;
                renderWidth = pageHeight * imgAspect;
            }

            const x = (pageWidth - renderWidth) / 2;
            const y = (pageHeight - renderHeight) / 2;

            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            if (!isFirstPage) {
                pdf.addPage();
            }
            pdf.addImage(imgData, 'JPEG', x, y, renderWidth, renderHeight);
        };

        const commonCaptureOptions = {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false,
            backgroundColor: '#ffffff',
            scrollX: 0,
            scrollY: 0,
            onclone: (clonedDoc: Document) => {
                const images = clonedDoc.querySelectorAll('img');
                images.forEach((img) => {
                    (img as HTMLImageElement).style.display = 'block';
                });
                
                // Convert all colors to computed RGB values for PDF compatibility
                // This fixes the "oklch" unsupported color function error
                const clonedElements = Array.from(clonedDoc.querySelectorAll('*'));
                const originalElements = Array.from(document.querySelectorAll('*'));
                
                clonedElements.forEach((clonedEl, index) => {
                    if (index < originalElements.length) {
                        const originalEl = originalElements[index];
                        const computedStyle = window.getComputedStyle(originalEl);
                        const clonedElement = clonedEl as HTMLElement;
                        
                        // Force computed colors (converts oklch to rgb)
                        if (computedStyle.backgroundColor && computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)') {
                            clonedElement.style.backgroundColor = computedStyle.backgroundColor;
                        }
                        
                        if (computedStyle.color) {
                            clonedElement.style.color = computedStyle.color;
                        }
                        
                        if (computedStyle.borderColor && computedStyle.borderColor !== 'rgb(0, 0, 0)') {
                            clonedElement.style.borderColor = computedStyle.borderColor;
                        }
                    }
                });
            },
        } as const;

        // Capture outside panel at its natural size
        const canvasOutside = await html2canvas(outsidePanel, commonCaptureOptions);
        addCanvasToPdf(canvasOutside, true);

        // Capture inside panel
        const canvasInside = await html2canvas(insidePanel, commonCaptureOptions);
        addCanvasToPdf(canvasInside, false);

        const deceasedName = data?.content?.page1?.section3?.name || 'Memorial';
        const fileName = `${deceasedName.replace(/\s+/g, '_')}_Trifold.pdf`;

        pdf.save(fileName);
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