'use client';

import React from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

interface SimplePDFDownloadProps {
    data?: any;
}

export default function SimplePDFDownload({ data }: SimplePDFDownloadProps) {
    const handleDownload = () => {
        // Create a custom print window with better control
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error('Please allow popups to download the PDF');
            return;
        }

        // Get the content from current page
        const outsidePanel = document.querySelector('.trifold-outside-panel');
        const insidePanel = document.querySelector('.trifold-inside-panel');
        
        if (!outsidePanel || !insidePanel) {
            toast.error('Content not found. Please refresh and try again.');
            printWindow.close();
            return;
        }

        // Build the print document
        const printContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${data?.content?.page1?.section3?.name || 'Memorial'} - Trifold</title>
                <style>
                    @page {
                        size: 11in 8.5in landscape;
                        margin: 0;
                    }
                    
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: 'Playfair Display', Georgia, serif;
                    }
                    
                    .page {
                        width: 11in;
                        height: 8.5in;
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
                <div class="page">
                    ${outsidePanel.innerHTML}
                </div>
                <div class="page">
                    ${insidePanel.innerHTML}
                </div>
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

    return (
        <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
            <Download className="w-5 h-5" />
            Download PDF
        </button>
    );
}