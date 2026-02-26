'use client';

import appServiceInstance from '@/app/services/AppServices';
import { Check } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Button from '../ui/Button';
import { Dialog, DialogContent } from '@mui/material';

interface Media {
    id: string;
    downloadUrl: string;
    fileType: 'image' | 'video' | 'audio';
    title?: string;
}

interface AllMediaDialogProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    setSelectedMediaId: (id: string | any) => void;
    allowedTabs?: ('image' | 'video' | 'audio')[];
    defaultTab?: 'image' | 'video' | 'audio';
    forSlideshow?: boolean;
}

const AllMediaDialog = ({
    open,
    setOpen,
    setSelectedMediaId,
    allowedTabs = ['image', 'video', 'audio'],
    defaultTab,
    forSlideshow = false
}: AllMediaDialogProps) => {
    const initialTab = defaultTab && allowedTabs.includes(defaultTab) ? defaultTab : allowedTabs[0];
    const [allMedia, setAllMedia] = useState<Media[]>([]);
    const [selectedMedia, setSelectedMedia] = useState<any>('');
    const [activeTab, setActiveTab] = useState<'image' | 'video' | 'audio'>(initialTab);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState<number>(1);
    const limit = 6;

    const fetchAllMedia = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await appServiceInstance.getAllMedia({
                fileType: activeTab,
                page,
                limit,
            });
            if (response.status === 200) {
                setAllMedia(response.data.data.files);
            } else {
                setError('Failed to load media.');
            }
        } catch (err: any) {
            setError('An error occurred while fetching media.');
            console.error(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAllMedia();
    }, [activeTab, page]);

    // Fallback if allowedTabs change and current activeTab becomes invalid
    useEffect(() => {
        if (!allowedTabs.includes(activeTab)) {
            setActiveTab(allowedTabs[0]);
        }
    }, [allowedTabs]);

    // Reset selection and tab when dialog opens
    useEffect(() => {
        if (open) {
            setSelectedMedia(null);
            // Reset to the correct default tab
            const resetTab = defaultTab && allowedTabs.includes(defaultTab) ? defaultTab : allowedTabs[0];
            setActiveTab(resetTab);
            setPage(1);
        }
    }, [open, defaultTab]);

    const handleMediaSelect = (media: any) => {
        setSelectedMedia(media);
        // Don't set the ID immediately - wait for Add button click
    };

    const handleAddMedia = () => {
        if (!selectedMedia) {
            console.warn('No media selected');
            return;
        }

        try {
            if (forSlideshow) {
                // For slideshow, pass the full media object
                setSelectedMediaId(selectedMedia);
                // Close dialog after selection
                setOpen(false);
            } else {
                // For other components, check if they expect a string (URL) or object
                if (selectedMedia?.downloadUrl) {
                    // Pass the full media object to parent component
                    // The parent component can handle both string and object
                    setSelectedMediaId(selectedMedia);

                    // Close dialog immediately
                    setOpen(false);
                } else {
                    console.error('Selected media has no downloadUrl');
                    return;
                }
            }
        } catch (error) {
            console.error('Error in handleAddMedia:', error);
        }
    };

    return (
        <Dialog open={open} onClose={() => setOpen(false)} sx={{ overflow: 'visible' }} maxWidth={false}>
            <DialogContent sx={{ width: '100%' }}>
                <div className="admin-media-dialog mx-auto w-[50rem] max-w-[100%] bg-white rounded-lg">
                    <h2 className="text-2xl font-bold mb-4">Media Library</h2>

                    {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

                    {/* Tabs */}
                    <div className="tabs flex border-b mb-6">
                        {allowedTabs.map((tab) => (
                            <button
                                key={tab}
                                className={`px-6 py-3 text-sm font-medium ${activeTab === tab
                                        ? 'border-b-2 border-blue-500 text-blue-600'
                                        : 'text-gray-600 hover:text-blue-500'
                                    }`}
                                onClick={() => {
                                    setActiveTab(tab);
                                    setPage(1);
                                }}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Media Grid */}
                    <div className="media-grid grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[calc(100vh-375px)] overflow-y-auto overflow-x-hidden">
                        {isLoading ? (
                            Array.from({ length: limit }).map((_, index) => (
                                <div
                                    key={index}
                                    className="w-full h-48 p-3 rounded-lg animate-pulse bg-gray-100"
                                >
                                    <div className="w-full h-28 bg-gray-300 rounded mb-2" />
                                    <div className="h-4 bg-gray-300 rounded w-3/4" />
                                </div>
                            ))
                        ) : allMedia.length > 0 ? (
                            allMedia.map((media: any, index: number) => (
                                <div
                                    key={index}
                                    className={`media-item relative  cursor-pointer p-3 rounded-lg border transition ${selectedMedia?._id === media._id
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-blue-300'
                                        }`}
                                    onClick={() => handleMediaSelect(media)}
                                    tabIndex={0}
                                    role="button"
                                >
                                    {selectedMedia?._id === media._id && (
                                        <div className="absolute p-0.5 rounded-full top-2 right-2 bg-blue-500 w-fit">
                                            <Check color="white" size={17} />
                                        </div>
                                    )}

                                    {media.fileType === 'video' ? (
                                        <video
                                            src={media.downloadUrl}
                                            className="w-full h-32 object-cover rounded"
                                            muted
                                            preload="metadata"
                                        />
                                    ) : media.fileType === 'audio' ? (
                                        <audio controls className="w-full mt-10 pointer-events-none">
                                            <source src={media.downloadUrl} type="audio/mpeg" />
                                            Your browser does not support the audio element.
                                        </audio>
                                    ) : (
                                        <img
                                            src={media.downloadUrl}
                                            alt={media.title || 'Image'}
                                            className="w-[300px] h-40 object-cover rounded"
                                        />
                                    )}
                                    <p className="text-sm mt-2 text-gray-700 truncate">
                                        {media.title || 'Untitled'}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <p className="col-span-full text-center text-gray-500">No media available.</p>
                        )}
                    </div>

                    {/* Pagination */}
                    {!isLoading && (
                        <div className="flex justify-between items-center mt-6">
                            <Button
                                variant="outline"
                                disabled={page === 1}
                                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                            >
                                Previous
                            </Button>
                            <p className="text-sm text-gray-500">Page {page}</p>
                            <Button
                                variant="outline"
                                disabled={allMedia.length < limit}
                                onClick={() => setPage((prev) => prev + 1)}
                            >
                                Next
                            </Button>
                        </div>
                    )}

                    {/* Footer Buttons */}
                    <div className="flex w-full gap-3 justify-between items-center mt-6">
                        <p className="col-span-full text-center text-gray-500">
                            Add more media in the gallery to show here
                        </p>
                        <div className='flex gap-3'>
                            <Button variant="outline" onClick={() => setOpen(false)}>
                                Cancel
                            </Button>
                            <Button
                                onClick={handleAddMedia}
                                disabled={!selectedMedia}
                                className={!selectedMedia ? 'opacity-50 cursor-not-allowed' : ''}
                            >
                                Add Selected {activeTab === 'image' ? 'Image' : activeTab === 'video' ? 'Video' : activeTab === 'audio' ? 'Audio' : 'Media'}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AllMediaDialog;
