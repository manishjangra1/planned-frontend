'use client';

import React, { useState } from 'react';
import AllMediaDialog from '@/app/components/obituary/AllMediaDialog';
import { toast } from 'sonner';

export default function TestTrifoldPage() {
    const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
    const [selectedMediaId, setSelectedMediaId] = useState<string | { downloadUrl?: string } | null>('');
    const [selectedImage, setSelectedImage] = useState('');

    // This simulates what happens when media is selected
    React.useEffect(() => {
        if (selectedMediaId) {
            console.log('=== TEST PAGE: Media Selected ===');
            console.log('Selected Media:', selectedMediaId);
            console.log('Type:', typeof selectedMediaId);
            
            try {
                // Handle both string (URL) and object (media object) cases
                const imageUrl = typeof selectedMediaId === 'string' 
                    ? selectedMediaId 
                    : selectedMediaId?.downloadUrl;
                
                if (imageUrl) {
                    setSelectedImage(imageUrl);
                    toast.success('Image selected successfully!');
                } else {
                    console.error('No valid image URL found');
                    toast.error('Invalid media selection');
                }
                
                // Reset after successful selection
                setTimeout(() => {
                    setSelectedMediaId('');
                }, 100);
            } catch (error) {
                console.error('Error in test page:', error);
                toast.error('Error selecting image');
            }
        }
    }, [selectedMediaId]);

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">Test Trifold Image Selection</h1>
            
            <div className="mb-4">
                <p>This page tests the image selection functionality in isolation.</p>
                <p className="text-sm text-gray-600 mt-2">Open the browser console (F12) to see debug output.</p>
            </div>

            <button
                onClick={() => {
                    console.log('Opening gallery dialog...');
                    setOpenGalleryDialog(true);
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
                Select Image
            </button>

            {selectedImage && (
                <div className="mt-4">
                    <h2 className="text-lg font-semibold mb-2">Selected Image:</h2>
                    <div className="p-4 bg-gray-100 rounded">
                        <p className="text-sm break-all">{selectedImage}</p>
                        <img 
                            src={selectedImage} 
                            alt="Selected" 
                            className="mt-2 max-w-xs"
                            onError={(e) => {
                                console.error('Image failed to load');
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                </div>
            )}

            <AllMediaDialog
                open={openGalleryDialog}
                setOpen={setOpenGalleryDialog}
                setSelectedMediaId={setSelectedMediaId}
                allowedTabs={['image']}
            />
        </div>
    );
}