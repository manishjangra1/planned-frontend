'use client';

import appServiceInstance from '@/app/services/AppServices';
import { Check } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Button from '../ui/Button';
import { Dialog, DialogContent } from '@mui/material';

interface Media {
    id: string;
    downloadUrl: string;
    fileType: 'image' | 'video';
    title?: string;
}

const AdminMediaDialog = ({ open, setOpen, setSelectedMediaId }: any) => {
    const [allMedia, setAllMedia] = useState<Media[]>([]);
    const [selectedMedia, setSelectedMedia] = useState<string>('');
    const [activeTab, setActiveTab] = useState<'images' | 'videos'>('images');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState<number>(1);
    const limit = 6;

    const fetchAllMedia = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await appServiceInstance.getAllMedia({
                fileType: activeTab === 'images' ? 'image' : 'video',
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

    const handleMediaSelect = (mediaUrl: string) => {
        setSelectedMedia(mediaUrl);
        setSelectedMediaId(mediaUrl);
    };

    const mediaList = allMedia;

    return (
        <Dialog open={open} onClose={() => setOpen(false)} sx={{ overflow: 'visible' }} maxWidth={false}>
            <DialogContent sx={{ width: '100%' }}>
                <div className="admin-media-dialog mx-auto w-[50rem] max-w-[100%] bg-white rounded-lg">
                    <h2 className="text-2xl font-bold mb-4">Media Library</h2>

                    {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

                    {/* Tabs */}
                    <div className="tabs flex border-b mb-6">
                        {['images', 'videos'].map((tab) => (
                            <button
                                key={tab}
                                className={`px-6 py-3 text-sm font-medium ${
                                    activeTab === tab
                                        ? 'border-b-2 border-blue-500 text-blue-600'
                                        : 'text-gray-600 hover:text-blue-500'
                                }`}
                                onClick={() => {
                                    setActiveTab(tab as 'images' | 'videos');
                                    setPage(1); // Reset page
                                }}
                            >
                                {tab === 'images' ? 'Images' : 'Videos'}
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
                        ) : mediaList.length > 0 ? (
                            mediaList.map((media, index) => (
                                <div
                                    key={index}
                                    className={`media-item relative cursor-pointer p-3 rounded-lg border transition-all ${
                                        selectedMedia === media.downloadUrl
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-blue-300'
                                    }`}
                                    onClick={() => handleMediaSelect(media.downloadUrl)}
                                    tabIndex={0}
                                    role="button"
                                >
                                    {selectedMedia === media.downloadUrl && (
                                        <div className="absolute p-0.5 rounded-full top-2 right-2 bg-blue-500 w-fit">
                                            <Check color="white" size={17} />
                                        </div>
                                    )}
                                    {media.fileType === 'video' ? (
                                        <video
                                            src={media.downloadUrl}
                                            className="w-full h-32 object-cover rounded"
                                            muted
                                            autoPlay
                                        />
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
                                disabled={mediaList.length < limit}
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
                        <Button onClick={() => setOpen(false)}>Add</Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AdminMediaDialog;
