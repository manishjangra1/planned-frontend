'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import {
    ExternalLink, User, Plus, Trash2, QrCode, FileText,
    Upload, Image as ImageIcon, X, BookOpen, Eye, Calendar,
} from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'react-qr-code';
import { urlService } from '@/app/utils/urlService';

// Dynamically import BookletView to avoid SSR issues
const BookletView = dynamic(() => import('./BookletView'), {
    ssr: false,
    loading: () => (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading booklet preview...</p>
            </div>
        </div>
    )
});

interface BookletData {
    section1: {
        heading: string;
        tagline: string;
        image: string;
        name: string;
        DOB: string;
        DOD: string;
    };
    section2: {
        label: string;
        image: string;
        description: string;
        pageNumber?: number;
    }[];
    section3: {
        image: string;
        label: string;
        description: string;
        service?: {
            churchName: string;
            serviceDate: string;
            serviceTime: string;
        };
    };
    qrCodeUrl?: string;
    showPageNumbers?: boolean;
    publicSlug?: string;
    type?: string;
    // New fields for page customization
    showCover?: boolean;
    showBack?: boolean;
    selectedPageIndices?: number[];
}

const BookletObituaryPage = () => {
    usePageAccess(); // This will handle the access check and redirect

    const router = useRouter();
    const searchParams = useSearchParams();
    const editingUserId = searchParams.get('userId'); // Get userId from query params for trustee editing
    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [showPreview, setShowPreview] = useState(false);
    const [uploadingImages, setUploadingImages] = useState<{ [key: string]: boolean }>({});
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [dobDateValue, setDobDateValue] = useState('');
    const [dodDateValue, setDodDateValue] = useState('');

    // Format date from YYYY-MM-DD to readable format
    const formatDateForDisplay = (dateString: string) => {
        if (!dateString) return '';
        // If already in readable format, return as is
        if (!dateString.match(/^\d{4}-\d{2}-\d{2}$/)) return dateString;

        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Convert readable date format to YYYY-MM-DD for date picker
    const parseDateForPicker = (dateString: string) => {
        if (!dateString) return '';
        // If already in YYYY-MM-DD format, return it
        if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) return dateString;

        // Try to parse readable format (e.g., "January 28, 2024")
        try {
            const date = new Date(dateString);
            if (!isNaN(date.getTime())) {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            }
        } catch (e) {
            // If parsing fails, return empty
        }
        return '';
    };

    // Initialize with empty data for new users instead of demo data
    const [bookletData, setBookletData] = useState<BookletData>({
        section1: {
            heading: '',
            tagline: '',
            image: '',
            name: '',
            DOB: '',
            DOD: ''
        },
        section2: [
            {
                label: '',
                image: '',
                description: ''
            },
        ],
        section3: {
            image: '',
            label: '',
            description: '',
            service: {
                churchName: '',
                serviceDate: '',
                serviceTime: '',
            },
        },
        showPageNumbers: true,
        publicSlug: '',
        type: '',
        showCover: true,
        showBack: true,
        selectedPageIndices: [0] // Initially select the first item
    });

    // Generate unique QR code URL
    const uniqueQrUrl = useMemo(() => {
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const uniqueId = obituaryId || `temp-${Date.now()}`;
        console.log(`bookletData`, bookletData);
        return bookletData?.publicSlug && bookletData?.type
            ? urlService.getObituaryUrl(bookletData.publicSlug, bookletData.type)
            : `${baseUrl}/memorial/${uniqueId}`;
    }, [obituaryId, bookletData]);

    const createObituary = async () => {
        const token = document.cookie.split('; ').find(row => row.startsWith('token='));
        if (!token) {
            toast.error('You are not logged in. Please login and try again.');
            return;
        }

        if (!bookletData.section1?.name?.trim()) {
            toast.error('Please enter the person\'s name in Section 1');
            return;
        }

        const enhancedBookletData = {
            ...bookletData,
            qrCodeUrl: uniqueQrUrl,
            section2: (bookletData.section2 || []).map((item, index) => ({
                ...item,
                pageNumber: index + 2
            }))
        };

        const payload = { type: 'booklet', content: enhancedBookletData };

        try {
            setIsSaving(true);
            let response;

            // Check if editing as trustee
            if (editingUserId) {
                // Trustee editing another user's obituary
                if (obituaryId) {
                    response = await appServiceInstance.updateObituaryByTrustee(editingUserId, obituaryId, payload);
                } else {
                    response = await appServiceInstance.createObituaryByTrustee(editingUserId, payload);
                }
            } else {
                // User editing their own obituary
                if (obituaryId) {
                    response = await appServiceInstance.updateObituary(obituaryId, payload);
                } else {
                    response = await appServiceInstance.createObituary(payload);
                }
            }

            if (response?.status === 200 || response?.status === 201) {
                toast.success(obituaryId ? 'Booklet updated successfully!' : 'Booklet created successfully!');
                if (!obituaryId && response?.data?.data?.obituary?._id) {
                    setObituaryId(response.data.data.obituary._id);
                }
            } else {
                toast.error('Failed to save booklet');
            }
        } catch (err: any) {
            console.error('Error saving booklet:', err);
            toast.error('Failed to save booklet');
        } finally {
            setIsSaving(false);
        }
    };

    const fetchData = async () => {
        try {
            setIsLoading(true);

            if (!appServiceInstance || !appServiceInstance.getObituaryContent) {
                console.error('AppService instance not properly initialized');
                return;
            }

            let response;
            // Check if editing as trustee
            if (editingUserId) {
                response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
            } else {
                response = await appServiceInstance.getObituaryContent('booklet');
            }

            if (response?.status === 200) {
                const obituaries = response?.data?.data?.obituaries;
                // Filter for booklet type if editing as trustee (since trustee API returns all types)
                const booklet = editingUserId
                    ? obituaries?.filter((obit: any) => obit.type === 'booklet')
                    : obituaries;
                if (booklet && booklet.length > 0 && booklet[0]?.content) {
                    const loadedData = booklet[0].content;

                    // Ensure section1 exists with all required fields
                    if (!loadedData.section1 || typeof loadedData.section1 !== 'object') {
                        loadedData.section1 = {
                            heading: '',
                            tagline: '',
                            image: '',
                            name: '',
                            DOB: '',
                            DOD: ''
                        };
                    } else {
                        loadedData.section1 = {
                            heading: loadedData.section1.heading || '',
                            tagline: loadedData.section1.tagline || '',
                            image: loadedData.section1.image || '',
                            name: loadedData.section1.name || '',
                            DOB: loadedData.section1.DOB || '',
                            DOD: loadedData.section1.DOD || ''
                        };
                    }

                    // Ensure section2 is a valid array
                    if (!Array.isArray(loadedData.section2)) {
                        loadedData.section2 = [{ label: '', image: '', description: '' }];
                    } else {
                        // Ensure each item in section2 is a valid object
                        loadedData.section2 = loadedData.section2.map(item =>
                            item && typeof item === 'object'
                                ? { label: item.label || '', image: item.image || '', description: item.description || '' }
                                : { label: '', image: '', description: '' }
                        );
                    }

                    // Ensure section3 exists with all required fields
                    if (!loadedData.section3 || typeof loadedData.section3 !== 'object') {
                        loadedData.section3 = {
                            label: '',
                            description: '',
                            service: {
                                churchName: '',
                                serviceDate: '',
                                serviceTime: '',
                            },
                        };
                    } else {
                        loadedData.section3 = {
                            label: loadedData.section3.label || '',
                            description: loadedData.section3.description || '',
                            service: {
                                churchName:
                                    loadedData.section3.service?.churchName || '',
                                serviceDate:
                                    loadedData.section3.service?.serviceDate || '',
                                serviceTime:
                                    loadedData.section3.service?.serviceTime || '',
                            },
                        };
                    }

                    // Include publicSlug and type from the API response
                    const enhancedData = {
                        ...loadedData,
                        publicSlug: booklet[0].publicSlug || '',
                        type: booklet[0].type || 'booklet',
                        showCover: loadedData.showCover !== undefined ? loadedData.showCover : true,
                        showBack: loadedData.showBack !== undefined ? loadedData.showBack : true,
                        selectedPageIndices: loadedData.selectedPageIndices ||
                            (loadedData.section2 ? loadedData.section2.map((_: any, i: number) => i) : [0])
                    };

                    setBookletData(enhancedData);
                    setObituaryId(booklet[0]._id);
                }
            }
        } catch (err: any) {
            // Handle error silently for 404 (no obituary found - expected case)
            if (err?.response?.status === 404) {
                console.log('No existing booklet found - ready to create new one');
            } else if (err?.response) {
                // Only log actual errors
                console.warn('Error fetching booklet:', err?.response?.status, err?.response?.data?.message);
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        path: string
    ) => {
        const { value } = e.target;
        setBookletData((prevData) => {
            const newData: any = { ...prevData };
            const pathParts = path.split('.');
            let currentLevel = newData;

            for (let i = 0; i < pathParts.length - 1; i++) {
                const key = pathParts[i];
                // ensure nested object exists
                if (currentLevel[key] === undefined) {
                    currentLevel[key] = {};
                }
                currentLevel = currentLevel[key];
            }
            currentLevel[pathParts[pathParts.length - 1]] = value;
            return newData;
        });
    };

    const handleSection2Change = (index: number, field: 'label' | 'description', value: string) => {
        setBookletData((prevData) => {
            if (!prevData.section2 || !Array.isArray(prevData.section2)) {
                return prevData;
            }
            const newSection2 = [...prevData.section2];
            if (newSection2[index]) {
                newSection2[index] = { ...newSection2[index], [field]: value };
            }
            return { ...prevData, section2: newSection2 };
        });
    };

    const addSection2Item = () => {
        setBookletData((prevData) => ({
            ...prevData,
            section2: [...(prevData.section2 || []), { label: '', image: '', description: '' }]
        }));
    };

    const removeSection2Item = (index: number) => {
        if (bookletData.section2 && bookletData.section2.length > 1) {
            setBookletData((prevData) => {
                const newSection2 = (prevData.section2 || []).filter((_, i) => i !== index);
                // Also update selected indices
                const newSelectedIndices = (prevData.selectedPageIndices || [])
                    .filter(i => i !== index)
                    .map(i => i > index ? i - 1 : i);

                return {
                    ...prevData,
                    section2: newSection2,
                    selectedPageIndices: newSelectedIndices.length > 0 ? newSelectedIndices : [0]
                };
            });
        }
    };

    const togglePageSelection = (index: number) => {
        setBookletData(prev => {
            const currentSelected = prev.selectedPageIndices || [];
            const isSelected = currentSelected.includes(index);
            let nextSelected;
            if (isSelected) {
                nextSelected = currentSelected.filter(i => i !== index);
            } else {
                nextSelected = [...currentSelected, index].sort((a, b) => a - b);
            }
            return { ...prev, selectedPageIndices: nextSelected };
        });
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB');
            return;
        }

        if (!file.type.startsWith('image/')) {
            toast.error('Please upload an image file');
            return;
        }

        setUploadingImages(prev => ({ ...prev, [path]: true }));

        try {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;

                if (path.startsWith('section2.')) {
                    const match = path.match(/section2\.(\d+)\.image/);
                    if (match) {
                        const index = parseInt(match[1]);
                        setBookletData((prevData) => {
                            const newSection2 = [...(prevData.section2 || [])];
                            newSection2[index] = { ...newSection2[index], image: base64String };
                            return { ...prevData, section2: newSection2 };
                        });
                    }
                } else {
                    handleInputChange({ target: { value: base64String } } as any, path);
                }

                toast.success('Image uploaded successfully');
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error('Failed to upload image');
        } finally {
            setUploadingImages(prev => ({ ...prev, [path]: false }));
        }
    };

    const handleSection2ImageChange = (index: number, value: string) => {
        setBookletData((prevData) => {
            if (!prevData.section2 || !Array.isArray(prevData.section2)) {
                return prevData;
            }
            const newSection2 = [...prevData.section2];
            if (newSection2[index]) {
                newSection2[index] = { ...newSection2[index], image: value };
            }
            return { ...prevData, section2: newSection2 };
        });
    };

    const clearImage = (path: string) => {
        if (path.startsWith('section2.')) {
            const match = path.match(/section2\.(\d+)\.image/);
            if (match) {
                const index = parseInt(match[1]);
                handleSection2ImageChange(index, '');
            }
        } else {
            handleInputChange({ target: { value: '' } } as any, path);
        }
    };

    if (isLoading) {
        return (
            <div className="w-full flex justify-center items-center mt-20">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#00AFE5]"></div>
            </div>
        );
    }

    // Show preview if requested
    if (showPreview) {
        return (
            <div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
                    <button
                        onClick={() => setShowPreview(false)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                        ← Back to Editor
                    </button>
                </div>
                <BookletView
                    bookletData={bookletData}
                    obituaryId={obituaryId || 'temp'}
                    publicSlug={bookletData.publicSlug}
                    type={bookletData.type}
                />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-3 sm:p-4 md:p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
                <div className='flex w-full justify-between flex-wrap gap-3 sm:gap-4 items-center'>
                    <div className="text-start sm:text-left">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Booklet Obituary</h1>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">Create a beautiful booklet-style memorial</p>
                    </div>
                    <button
                        className='flex items-center gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 text-sm sm:text-base'
                        onClick={() => setShowPreview(true)}
                    >
                        <BookOpen className="w-4 h-4" />
                        <span className="hidden sm:inline">Book Preview</span>
                        <span className="sm:hidden">Preview</span>
                    </button>
                </div>
            </div>

            {/* Section 1 - Cover Page */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-3">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <span className="w-6 h-6 sm:w-8 sm:h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold">1</span>
                        <span className="text-sm sm:text-base">Cover Page (Page 1)</span>
                    </h2>
                    <label className="flex items-center gap-2 cursor-pointer bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                        <input
                            type="checkbox"
                            checked={bookletData.showCover}
                            onChange={(e) => setBookletData(prev => ({ ...prev, showCover: e.target.checked }))}
                            className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-sm font-medium text-blue-700">Include in Booklet</span>
                    </label>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <InputWithLabel
                        label="Heading"
                        type="text"
                        value={bookletData?.section1?.heading || ''}
                        onChange={(e) => handleInputChange(e, 'section1.heading')}
                        placeholder="Enter heading"
                    />

                    <InputWithLabel
                        label="Tagline"
                        type="text"
                        value={bookletData?.section1?.tagline || ''}
                        onChange={(e) => handleInputChange(e, 'section1.tagline')}
                        placeholder="Enter tagline"
                    />

                    <div className="space-y-2">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <User className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                            <span className='text-sm sm:text-base'>Deceased's Name</span>
                        </label>
                        <InputWithLabel
                            type="text"
                            value={bookletData?.section1?.name || ''}
                            onChange={(e) => handleInputChange(e, 'section1.name')}
                            placeholder="Enter Deceased's Name"
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-blue-200 rounded-xl focus:outline-none transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                            <span className="text-sm sm:text-base">Date of Birth (DOB)</span>
                        </label>
                        <input
                            type="date"
                            value={parseDateForPicker(bookletData?.section1?.DOB || '')}
                            onChange={(e) => {
                                const selectedDate = e.target.value;
                                const formattedDate = formatDateForDisplay(selectedDate);
                                setDobDateValue(selectedDate);
                                handleInputChange({ target: { value: formattedDate } } as any, 'section1.DOB');

                                // If DOD is set and is before the new DOB, clear it
                                const dodDatePicker = parseDateForPicker(bookletData?.section1?.DOD || '');
                                if (dodDatePicker && selectedDate && dodDatePicker < selectedDate) {
                                    handleInputChange({ target: { value: '' } } as any, 'section1.DOD');
                                    setDodDateValue('');
                                    toast.warning('Date of Death has been cleared as it cannot be before Date of Birth');
                                }
                            }}
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
                            max={new Date().toISOString().split('T')[0]}
                        />
                        {bookletData?.section1?.DOB && (
                            <p className="text-xs text-gray-600 mt-1">Display format: {bookletData.section1.DOB}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                            <span className="text-sm sm:text-base">Date of Death (DOD)</span>
                        </label>
                        <input
                            type="date"
                            value={parseDateForPicker(bookletData?.section1?.DOD || '')}
                            onChange={(e) => {
                                const selectedDate = e.target.value;
                                const dobDate = parseDateForPicker(bookletData?.section1?.DOB || '');

                                // Check if DOD is after DOB
                                if (dobDate && selectedDate && selectedDate < dobDate) {
                                    toast.error('Date of Death must be after Date of Birth');
                                    return;
                                }

                                const formattedDate = formatDateForDisplay(selectedDate);
                                setDodDateValue(selectedDate);
                                handleInputChange({ target: { value: formattedDate } } as any, 'section1.DOD');
                            }}
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
                            min={parseDateForPicker(bookletData?.section1?.DOB || '') || undefined}
                            max={new Date().toISOString().split('T')[0]}
                        />
                        {bookletData?.section1?.DOD && (
                            <p className="text-xs text-gray-600 mt-1">Display format: {bookletData.section1.DOD}</p>
                        )}
                        {parseDateForPicker(bookletData?.section1?.DOB || '') && !bookletData?.section1?.DOD && (
                            <p className="text-xs text-blue-600 mt-1">Must be after {bookletData.section1.DOB}</p>
                        )}
                    </div>

                    <div className="space-y-2 col-span-full">
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <ImageIcon className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                            <span className="text-sm sm:text-base">Cover Image</span>
                        </label>
                        <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row gap-2">
                                <InputWithLabel
                                    type="text"
                                    value={bookletData?.section1?.image || ''}
                                    onChange={(e) => handleInputChange(e, 'section1.image')}
                                    placeholder="Enter image URL"
                                    className="flex-1"
                                />
                                {bookletData?.section1?.image && (
                                    <button
                                        onClick={() => clearImage('section1.image')}
                                        className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors self-start sm:self-auto"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                <span className="text-xs sm:text-sm text-gray-500">OR</span>
                                <label className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors cursor-pointer text-sm">
                                    <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
                                    <span className="text-xs sm:text-sm">Upload Image</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, 'section1.image')}
                                        className="hidden"
                                    />
                                </label>
                                {uploadingImages['section1.image'] && (
                                    <span className="text-xs sm:text-sm text-gray-500">Uploading...</span>
                                )}
                            </div>
                        </div>

                        {bookletData?.section1?.image && (
                            <div className="mt-3">
                                <p className="text-xs sm:text-sm text-gray-600 mb-2">Preview:</p>
                                <div className="w-full max-w-[250px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-gray-100 rounded-lg border border-gray-200 p-2 shadow-sm">
                                    <img
                                        src={bookletData?.section1?.image || ''}
                                        alt="Header"
                                        className="w-full h-full object-contain rounded"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = '/img/placeholder.png';
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Section 2 - Content Pages */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3 sm:gap-4">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <span className="w-6 h-6 sm:w-8 sm:h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold">2</span>
                        <span className="text-sm sm:text-base">Content Pages (Pages 2-{(bookletData.section2?.length || 0) + 1})</span>
                    </h2>
                    <button
                        onClick={addSection2Item}
                        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors text-sm sm:text-base self-start sm:self-auto"
                    >
                        <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">Add Page</span>
                        <span className="sm:hidden">Add</span>
                    </button>
                </div>

                {(() => {
                    // Safely render section2 items
                    if (!bookletData?.section2 || !Array.isArray(bookletData.section2) || bookletData.section2.length === 0) {
                        return null;
                    }

                    return bookletData.section2.map((item, index) => {
                        // Skip invalid items
                        if (!item || typeof item !== 'object') {
                            return null;
                        }

                        // Ensure item has all required properties
                        const safeItem = {
                            label: item.label || '',
                            description: item.description || '',
                            image: item.image || ''
                        };

                        return (
                            <div key={`section2-${index}`} className="mb-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-base sm:text-lg font-medium text-gray-700">
                                            Page {index + 2}: {safeItem.label || 'Untitled'}
                                        </h3>
                                        <label className="flex items-center gap-2 cursor-pointer bg-white px-2 py-1 rounded border border-gray-200 shadow-sm">
                                            <input
                                                type="checkbox"
                                                checked={bookletData.selectedPageIndices?.includes(index)}
                                                onChange={() => togglePageSelection(index)}
                                                className="w-3.5 h-3.5 text-blue-600 rounded"
                                            />
                                            <span className="text-xs font-medium text-gray-600">Include</span>
                                        </label>
                                    </div>
                                    {bookletData.section2 && bookletData.section2.length > 1 && (
                                        <button
                                            onClick={() => removeSection2Item(index)}
                                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors self-start sm:self-auto"
                                        >
                                            <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                                        </button>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Page Title</label>
                                        <input
                                            type="text"
                                            value={safeItem.label}
                                            onChange={(e) => handleSection2Change(index, 'label', e.target.value)}
                                            placeholder="Enter page title"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-gray-700">Content</label>
                                        <textarea
                                            value={safeItem.description}
                                            onChange={(e) => handleSection2Change(index, 'description', e.target.value)}
                                            placeholder="Enter page content"
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            <ImageIcon className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                                            <span className="text-sm sm:text-base">Page Image</span>
                                        </label>
                                        <div className="space-y-3">
                                            <div className="flex flex-col sm:flex-row gap-2">
                                                <input
                                                    type="text"
                                                    value={safeItem.image}
                                                    onChange={(e) => handleSection2ImageChange(index, e.target.value)}
                                                    placeholder="Enter image URL"
                                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                                />
                                                {safeItem.image && (
                                                    <button
                                                        onClick={() => handleSection2ImageChange(index, '')}
                                                        className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors self-start sm:self-auto"
                                                    >
                                                        <X className="w-3 h-3 sm:w-4 sm:h-4" />
                                                    </button>
                                                )}
                                            </div>

                                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                <span className="text-xs sm:text-sm text-gray-500">OR</span>
                                                <label className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors cursor-pointer text-sm">
                                                    <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
                                                    <span className="text-xs sm:text-sm">Upload Image</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => handleImageUpload(e, `section2.${index}.image`)}
                                                        className="hidden"
                                                    />
                                                </label>
                                                {uploadingImages[`section2.${index}.image`] && (
                                                    <span className="text-xs sm:text-sm text-gray-500">Uploading...</span>
                                                )}
                                            </div>
                                        </div>

                                        {safeItem.image && (
                                            <div className="mt-3">
                                                <p className="text-xs sm:text-sm text-gray-600 mb-2">Preview:</p>
                                                <div className="w-full max-w-[200px] sm:max-w-[250px] h-[120px] sm:h-[150px] bg-gray-100 rounded-lg border border-gray-200 p-2">
                                                    <img
                                                        src={safeItem.image}
                                                        alt={`Page ${index + 2}`}
                                                        className="w-full h-full object-contain rounded"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = '/img/placeholder.png';
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    });
                })()}
            </div>

            {/* Section 3 - Back Page */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 sm:mb-4 gap-3">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <span className="w-6 h-6 sm:w-8 sm:h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold">3</span>
                        <span className="text-sm sm:text-base">Back Page (Final Page)</span>
                    </h2>
                    <label className="flex items-center gap-2 cursor-pointer bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                        <input
                            type="checkbox"
                            checked={bookletData.showBack}
                            onChange={(e) => setBookletData(prev => ({ ...prev, showBack: e.target.checked }))}
                            className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-sm font-medium text-blue-700">Include in Booklet</span>
                    </label>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <InputWithLabel
                        label="Final Message Title"
                        type="text"
                        value={bookletData?.section3?.label || ''}
                        onChange={(e) => handleInputChange(e, 'section3.label')}
                        placeholder="Enter title"
                    />

                    <InputWithLabel
                        label="Final Message"
                        type="textarea"
                        value={bookletData?.section3?.description || ''}
                        onChange={(e) => handleInputChange(e, 'section3.description')}
                        placeholder="Enter final message"
                    />

                    {/* Church Name */}
                    <InputWithLabel
                        label="Church / Venue Name"
                        type="text"
                        value={bookletData?.section3?.service?.churchName || ''}
                        onChange={(e) => handleInputChange(e, 'section3.service.churchName')}
                        placeholder="Enter church or venue name"
                    />

                    {/* Service Date */}
                    <div>
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                            <span className="text-sm sm:text-base">Service Date</span>
                        </label>
                        <input
                            type="date"
                            value={bookletData?.section3?.service?.serviceDate || ''}
                            onChange={(e) => {
                                const selectedDate = e.target.value;
                                const today = new Date().toISOString().split('T')[0];

                                // Check if selected date is in the past
                                if (selectedDate && selectedDate < today) {
                                    toast.error('Service date cannot be in the past');
                                    return;
                                }

                                handleInputChange(e, 'section3.service.serviceDate');
                            }}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
                        />
                        {bookletData?.section3?.service?.serviceDate && (
                            <p className="text-xs text-gray-600 mt-1">Service date: {new Date(bookletData.section3.service.serviceDate).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}</p>
                        )}
                    </div>

                    {/* Service Time */}
                    <div>
                        <label className="text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-2">
                            {/* <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" /> */}
                            <span className="text-sm sm:text-base">Service Time</span>
                        </label>
                        <input
                            type="time"
                            value={bookletData?.section3?.service?.serviceTime || ''}
                            onChange={(e) =>
                                handleInputChange(e, 'section3.service.serviceTime')
                            }
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
                        />
                    </div>
                </div>
            </div>

            {/* QR Code Preview */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
                <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                    <QrCode className="w-5 h-5 sm:w-6 sm:h-6 text-[#425586]" />
                    <span className="text-sm sm:text-base">Memorial QR Code (Auto-generated)</span>
                </h2>
                <div className="flex flex-col lg:flex-row items-start gap-4 sm:gap-6">
                    <div className="bg-gray-50 p-3 sm:p-4 rounded-lg mx-auto lg:mx-0">
                        <QRCode
                            value={uniqueQrUrl}
                            size={120}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                            fgColor="#425586"
                            bgColor="#ffffff"
                        />
                    </div>
                    <div className="flex-1 w-full">
                        <p className="text-xs sm:text-sm text-gray-600 mb-2">
                            This QR code will appear on the back page of your booklet.
                        </p>
                        <div className="bg-gray-50 p-2 sm:p-3 rounded-md">
                            <p className="text-xs font-mono text-gray-700 break-all">{uniqueQrUrl}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 mb-4">
                <button
                    onClick={createObituary}
                    disabled={isSaving}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50 text-sm sm:text-base"
                >
                    {isSaving ? 'Saving...' : (obituaryId ? 'Update Booklet' : 'Save Booklet')}
                </button>
                <button
                    onClick={() => setShowPreview(true)}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition-colors text-sm sm:text-base"
                >
                    <span className="hidden sm:inline">Preview & Export PDF</span>
                    <span className="sm:hidden">Preview & Export</span>
                </button>
            </div>
        </div>
    );
};

export default BookletObituaryPage;