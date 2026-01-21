'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import appServiceInstance from '@/app/services/AppServices';
import { Check } from 'lucide-react';

interface SimpleImageSelectorProps {
    open: boolean;
    onClose: () => void;
    onImageSelect: (imageUrl: string) => void;
}

const SimpleImageSelector: React.FC<SimpleImageSelectorProps> = ({ open, onClose, onImageSelect }) => {
    const [images, setImages] = useState<any[]>([]);
    const [selectedImage, setSelectedImage] = useState<string>('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            fetchImages();
        }
    }, [open]);

    const fetchImages = async () => {
        setLoading(true);
        try {
            const response = await appServiceInstance.getAllMedia({
                fileType: 'image',
                page: 1,
                limit: 12,
            });
            if (response.status === 200) {
                setImages(response.data.data.files || []);
            }
        } catch (error) {
            console.error('Error fetching images:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleImageClick = (imageUrl: string) => {
        console.log('Image clicked:', imageUrl);
        setSelectedImage(imageUrl);
    };

    const handleConfirm = () => {
        try {
            if (selectedImage) {
                console.log('Confirming image:', selectedImage);
                onImageSelect(selectedImage);
                setSelectedImage('');
                onClose();
            }
        } catch (error) {
            console.error('Error in handleConfirm:', error);
            onClose();
        }
    };

    const handleCancel = () => {
        setSelectedImage('');
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleCancel} maxWidth="md" fullWidth>
            <DialogContent>
                <div className="p-4">
                    <h2 className="text-xl font-bold mb-4">Select an Image</h2>
                    
                    {loading ? (
                        <div className="text-center py-8">Loading images...</div>
                    ) : (
                        <div className="grid grid-cols-3 gap-4 mb-4">
                            {images
                                .filter((image) => image.downloadUrl && image.downloadUrl.trim() !== '')
                                .map((image, index) => (
                                    <div
                                        key={index}
                                        onClick={() => handleImageClick(image.downloadUrl)}
                                        className={`relative cursor-pointer border-2 rounded-lg overflow-hidden ${
                                            selectedImage === image.downloadUrl
                                                ? 'border-blue-500'
                                                : 'border-gray-200'
                                        }`}
                                    >
                                        {image.downloadUrl ? (
                                            <img
                                                src={image.downloadUrl}
                                                alt={`Image ${index + 1}`}
                                                className="w-full h-32 object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-32 bg-gray-100 flex items-center justify-center text-gray-400">
                                                No Image
                                            </div>
                                        )}
                                        {selectedImage === image.downloadUrl && (
                                            <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-1">
                                                <Check className="w-4 h-4 text-white" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                        </div>
                    )}
                    
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={handleCancel}
                            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            disabled={!selectedImage}
                            className={`px-4 py-2 rounded text-white ${
                                selectedImage
                                    ? 'bg-blue-500 hover:bg-blue-600'
                                    : 'bg-gray-300 cursor-not-allowed'
                            }`}
                        >
                            Select Image
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default SimpleImageSelector;