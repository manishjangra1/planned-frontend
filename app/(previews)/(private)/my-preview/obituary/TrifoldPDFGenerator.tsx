'use client';

import React from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

interface TrifoldPDFGeneratorProps {
    contentRef: React.RefObject<HTMLDivElement>;
    data?: any;
}

export default function TrifoldPDFGenerator({ contentRef, data }: TrifoldPDFGeneratorProps) {
    const [isGenerating, setIsGenerating] = React.useState(false);

    const generatePDF = async () => {
        setIsGenerating(true);
        toast.info('Preparing PDF download...');

        try {
            // Dynamically import the libraries only when needed
            const [html2canvasModule, jsPDFModule] = await Promise.all([
                import('html2canvas'),
                import('jspdf')
            ]);
            
            const html2canvas = html2canvasModule.default;
            const jsPDF = jsPDFModule.default;

            if (!contentRef.current) {
                throw new Error('Content reference not found');
            }

            // Find both panels
            const outsidePanel = contentRef.current.querySelector('.trifold-outside-panel') as HTMLElement;
            const insidePanel = contentRef.current.querySelector('.trifold-inside-panel') as HTMLElement;

            if (!outsidePanel || !insidePanel) {
                console.error('Panels not found:', { outsidePanel: !!outsidePanel, insidePanel: !!insidePanel });
                throw new Error('Could not find trifold panels. Please refresh and try again.');
            }

            // Create PDF
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'in',
                format: 'letter'
            });

            // Capture outside panel
            console.log('Capturing outside panel...');
            const canvasOutside = await html2canvas(outsidePanel, {
                scale: 1.5,
                useCORS: true,
                allowTaint: false,
                logging: false,
                backgroundColor: '#ffffff',
                imageTimeout: 15000,
                onclone: (clonedDoc) => {
                    // Ensure images are loaded in the cloned document
                    const images = clonedDoc.querySelectorAll('img');
                    images.forEach((img) => {
                        img.style.display = 'block';
                    });
                }
            });

            // Add to PDF
            const imgDataOutside = canvasOutside.toDataURL('image/jpeg', 0.95);
            pdf.addImage(imgDataOutside, 'JPEG', 0, 0, 11, 8.5);

            // Capture inside panel
            console.log('Capturing inside panel...');
            const canvasInside = await html2canvas(insidePanel, {
                scale: 1.5,
                useCORS: true,
                allowTaint: false,
                logging: false,
                backgroundColor: '#ffffff',
                imageTimeout: 15000,
                onclone: (clonedDoc) => {
                    const images = clonedDoc.querySelectorAll('img');
                    images.forEach((img) => {
                        img.style.display = 'block';
                    });
                }
            });

            // Add second page
            pdf.addPage();
            const imgDataInside = canvasInside.toDataURL('image/jpeg', 0.95);
            pdf.addImage(imgDataInside, 'JPEG', 0, 0, 11, 8.5);

            // Generate filename
            const deceasedName = data?.content?.page1?.section3?.name || 'Memorial';
            const fileName = `${deceasedName.replace(/\s+/g, '_')}_Trifold.pdf`;

            // Save PDF
            pdf.save(fileName);
            toast.success('PDF downloaded successfully!');
        } catch (error: any) {
            console.error('PDF generation error:', error);
            toast.error(error.message || 'Failed to generate PDF. Please try using the Print option instead.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <button
            onClick={generatePDF}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <Download className="w-5 h-5" />
            {isGenerating ? 'Generating...' : 'Download PDF'}
        </button>
    );
}