'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface PDFGeneratorProps {
    elementId: string;
    filename: string;
    children?: React.ReactNode;
}

export const PDFGenerator = ({
    elementId,
    filename,
    children,
}: PDFGeneratorProps) => {
    const [isGenerating, setIsGenerating] = useState(false);

    const generatePDF = async () => {
        setIsGenerating(true);
        try {
            // Small delay to ensure DOM is settled
            await new Promise((resolve) => setTimeout(resolve, 100));

            const element = document.getElementById(elementId);
            if (!element) {
                console.error(`Element with ID "${elementId}" not found`);
                throw new Error(
                    `Preview element not found. Please ensure the template is loaded.`
                );
            }

            if (!element.textContent?.trim()) {
                throw new Error('Template content is empty. Please add some content first.');
            }

            toast('Preparing your PDF...', { duration: 2000 });

            const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
                import('html2canvas-pro'),
                import('jspdf')
            ]);

            element.style.display = 'block';
            element.style.visibility = 'visible';

            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                width: element.scrollWidth,
                height: element.scrollHeight,
            });


            const imgData = canvas.toDataURL('image/png', 1.0);
            const pdf = new jsPDF('p', 'mm', 'a4');

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            pdf.save(`${filename}.pdf`);
            toast.success('PDF downloaded successfully!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : 'Failed to generate PDF. Please try again.';
            toast.error(errorMessage);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="flex items-center gap-2">
            {children}

            <button className="px-3 py-2 absolute right-4 z-50 min-w-[150px]  rounded-2xl bg-custom-primary text-white flex items-center justify-center cursor-pointer text-sm"
                disabled={isGenerating}
                onClick={generatePDF}
            >
                {isGenerating ? (
                    <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Generating...
                    </>
                ) : (
                    <>
                        <Download className="w-4 h-4 mr-2" />
                        Download PDF
                    </>
                )}
            </button>

        </div>
    );
};
