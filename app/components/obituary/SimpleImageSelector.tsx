'use client';

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import appServiceInstance from '@/app/services/AppServices';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';

interface SimpleImageSelectorProps {
    open: boolean;
    onClose: () => void;
    onImageSelect: (imageUrl: string) => void;
}

const SimpleImageSelector: React.FC<SimpleImageSelectorProps> = ({ open, onClose, onImageSelect }) => {
    const [images, setImages] = useState<any[]>([]);
    const [selectedImage, setSelectedImage] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const limit = 12;

    useEffect(() => {
        if (open) {
            fetchImages();
        } else {
            setPage(1);
        }
    }, [open, page]);

    const fetchImages = async () => {
        setLoading(true);
        try {
            const response = await appServiceInstance.getAllMedia({
                fileType: 'image',
                page: page,
                limit: limit,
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
        setSelectedImage(imageUrl);
    };

    const handleConfirm = () => {
        try {
            if (selectedImage) {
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
                        <>
                            <div className="grid grid-cols-3 gap-4 mb-4">
                                {images.length > 0 ? (
                                    images
                                        .filter((image) => image.downloadUrl && image.downloadUrl.trim() !== '')
                                        .map((image, index) => (
                                            <div
                                                key={index}
                                                onClick={() => handleImageClick(image.downloadUrl)}
                                                className={`relative cursor-pointer border-2 rounded-lg overflow-hidden ${selectedImage === image.downloadUrl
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
                                        ))
                                ) : (
                                    <div className="col-span-3 text-center py-8 text-gray-500">
                                        No images found
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-center mb-4">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className={`p-1 rounded-full ${page === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'}`}
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <span className="text-sm text-gray-500">Page {page}</span>
                                <button
                                    onClick={() => setPage(p => p + 1)}
                                    disabled={images.length < limit}
                                    className={`p-1 rounded-full ${images.length < limit ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'}`}
                                >
                                    <ChevronRight size={24} />
                                </button>
                            </div>
                        </>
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
                            className={`px-4 py-2 rounded text-white ${selectedImage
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