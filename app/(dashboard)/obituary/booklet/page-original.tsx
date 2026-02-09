'use client';

import { usePageAccess } from '@/app/hooks/usePageAccess';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, User, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

// Define the exact structure of booklet data
interface BookletData {
    section1: {
        heading: string;
        image: string;
        name: string;
        DOB: string;
        DOD: string;
    };
    section2: {
        label: string;
        image: string;
        description: string;
    }[];
    section3: {
        image: string;
        label: string;
        description: string;
    };
}

// Define maximum character limits
const MAX_HEADING_LENGTH = 50;
const MAX_DESCRIPTION_LENGTH = 600;
const MAX_LABEL_LENGTH = 30;
const MAX_NAME_LENGTH = 30;

// Determine counter color
const getCounterColor = (count: number, maxLength: number) => {
    if (count < maxLength * 0.5) return 'text-green-500';
    if (count < maxLength * 0.8) return 'text-yellow-500';
    if (count < maxLength) return 'text-orange-500';
    return 'text-red-600 font-bold animate-pulse';
};

const BookletObituaryPage = () => {
    usePageAccess();

    const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
    const [currentImageField, setCurrentImageField] = useState<{ path: string; index?: number } | null>(null);
    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [bookletData, setBookletData] = useState<BookletData>({
        section1: {
            heading: '',
            image: '',
            name: '',
            DOB: '',
            DOD: ''
        },
        section2: [
            { label: '', image: '', description: '' }
        ],
        section3: {
            image: '',
            label: '',
            description: ''
        }
    });
    const [isLoading, setIsLoading] = useState(true);

    const createObituary = async () => {
        // Check if user is authenticated first
        const token = document.cookie.split('; ').find(row => row.startsWith('token='));
        if (!token) {
            toast.error('You are not logged in. Please login and try again.');
            return;
        }
        
        // Validate required fields
        if (!bookletData.section1?.name?.trim()) {
            toast.error('Please enter the person\'s name in Section 1');
            return;
        }
        
        const payload = { type: 'booklet', content: bookletData };
        
        console.log('Submitting booklet data:', payload);
        console.log('Auth token present:', !!token);
        
        try {
            setIsLoading(true);
            let response;

            if (obituaryId) {
                console.log('Updating booklet with ID:', obituaryId);
                response = await appServiceInstance.updateObituary(obituaryId, payload);
            } else {
                console.log('Creating new booklet');
                response = await appServiceInstance.createObituary(payload);
            }

            console.log('Response received:', response);
            
            if (response?.status === 200 || response?.status === 201) {
                toast.success(obituaryId ? 'Booklet updated successfully!' : 'Booklet created successfully!');
                // Set obituaryId if it was a create operation
                if (!obituaryId) {
                    const newId = response?.data?.data?.obituary?._id || 
                                 response?.data?.obituary?._id || 
                                 response?.data?.data?._id ||
                                 response?.data?._id;
                    if (newId) {
                        console.log('Setting obituary ID to:', newId);
                        setObituaryId(newId);
                    }
                }
                // Refresh the data after save
                setTimeout(() => fetchData(), 500);
            } else {
                console.error('Failed response:', response);
                toast.error(response?.data?.message || `Failed to ${obituaryId ? 'update' : 'create'} booklet`);
            }
        } catch (err: any) {
            console.error(`Error ${obituaryId ? 'updating' : 'creating'} booklet:`, err);
            console.error('Full error details:', {
                message: err?.message,
                response: err?.response,
                data: err?.response?.data,
                status: err?.response?.status
            });
            
            // Check if it's an auth error
            if (err?.response?.status === 401) {
                toast.error('Session expired. Please login again.');
            } else if (err?.response?.status === 403) {
                toast.error('You do not have permission to perform this action.');
            } else {
                toast.error(err?.response?.data?.message || err?.message || `Failed to ${obituaryId ? 'update' : 'create'} booklet`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const fetchData = async () => {
        try {
            setIsLoading(true);
            const response = await appServiceInstance.getObituaryContent('booklet');
            console.log('Fetched booklet data:', response?.data);
            
            if (response?.status === 200) {
                const booklet = response?.data?.data?.obituaries;
                if (booklet && booklet.length > 0 && booklet[0]?.content) {
                    console.log('Loading existing booklet:', booklet[0]);
                    // Ensure section2 is always an array
                    const loadedData = booklet[0].content;
                    if (!Array.isArray(loadedData.section2)) {
                        loadedData.section2 = [{ label: '', image: '', description: '' }];
                    }
                    setBookletData(loadedData);
                    setObituaryId(booklet[0]._id);
                } else {
                    console.log('No existing booklet obituary found');
                }
            } else if (response?.status === 404) {
                // No obituary found is okay, user will create new one
                console.log('No obituary found, ready to create new one');
            } else {
                console.error('Failed to fetch obituary:', response);
                toast.error(response?.data?.message || 'Failed to fetch obituary data');
            }
        } catch (err: any) {
            console.error('Error fetching booklet obituary data:', err);
            // Don't show error toast for 404 (no obituary found)
            if (err?.response?.status !== 404) {
                toast.error(err?.response?.data?.message || 'Failed to fetch obituary data');
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleImageSelect = (imageUrl: string) => {
        try {
            if (!currentImageField) {
                console.warn('No current image field set');
                return;
            }

            const { path, index } = currentImageField;
            setBookletData((prevData) => {
                const newData = { ...prevData };
                if (path === 'section1.image') {
                    newData.section1.image = imageUrl;
                } else if (path === 'section2.image' && index !== undefined) {
                    newData.section2[index].image = imageUrl;
                } else if (path === 'section3.image') {
                    newData.section3.image = imageUrl;
                }
                return newData;
            });
            
            toast.success('Image selected successfully!');
            setCurrentImageField(null);
            setOpenGalleryDialog(false);
        } catch (error) {
            console.error('Error in handleImageSelect:', error);
            toast.error('Failed to select image. Please try again.');
            setOpenGalleryDialog(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, path: string) => {
        const { value } = e.target;

        // Apply character limits based on field type
        if (path.includes('heading') && value.length > MAX_HEADING_LENGTH) return;
        if (path.includes('description') && value.length > MAX_DESCRIPTION_LENGTH) return;
        if (path.includes('label') && value.length > MAX_LABEL_LENGTH) return;
        if (path.includes('name') && value.length > MAX_NAME_LENGTH) return;

        setBookletData((prevData) => {
            const newData = { ...prevData };
            const pathParts = path.split('.');
            let currentLevel: any = newData;
            for (let i = 0; i < pathParts.length - 1; i++) {
                currentLevel = currentLevel[pathParts[i]];
            }
            currentLevel[pathParts[pathParts.length - 1]] = value;
            return newData;
        });
    };

    const handleSection2Change = (index: number, field: 'label' | 'description', value: string) => {
        // Apply character limits
        if (field === 'label' && value.length > MAX_LABEL_LENGTH) return;
        if (field === 'description' && value.length > MAX_DESCRIPTION_LENGTH) return;

        setBookletData((prevData) => {
            const newSection2 = [...prevData.section2];
            newSection2[index] = { ...newSection2[index], [field]: value };
            return { ...prevData, section2: newSection2 };
        });
    };

    const addSection2Item = () => {
        setBookletData((prevData) => ({
            ...prevData,
            section2: [...prevData.section2, { label: '', image: '', description: '' }]
        }));
    };

    const removeSection2Item = (index: number) => {
        if (bookletData.section2.length > 1) {
            setBookletData((prevData) => ({
                ...prevData,
                section2: prevData.section2.filter((_, i) => i !== index)
            }));
        }
    };

    const handleOpenGallery = (path: string, index?: number) => {
        setCurrentImageField({ path, index });
        setOpenGalleryDialog(true);
    };

    if (isLoading) {
        return (
            <div className="w-full flex justify-center items-center mt-20">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#00AFE5]"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className='flex w-full justify-between flex-wrap gap-4 items-center'>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Booklet Obituary</h1>
                        <p className="text-sm text-gray-600 mt-1">Create a beautiful booklet-style memorial</p>
                    </div>
                    <button 
                        className='flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300' 
                        onClick={() => window.open(`/my-preview/obituary?type=booklet`, '_blank')}
                    >
                        <ExternalLink className="w-4 h-4" />
                        Preview
                    </button>
                </div>
            </div>

            {/* Section 1 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-sm font-bold">1</span>
                    Header Section
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <InputWithLabel
                            label="Heading"
                            type="text"
                            value={bookletData.section1.heading}
                            onChange={(e) => handleInputChange(e, 'section1.heading')}
                            placeholder="Enter heading"
                        />
                        <p className={`text-right text-xs ${getCounterColor(bookletData.section1.heading.length, MAX_HEADING_LENGTH)}`}>
                            {bookletData.section1.heading.length}/{MAX_HEADING_LENGTH} characters
                        </p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <User className="w-4 h-4 text-blue-500" />
                            <span className='text-base'>Deceased&apos;s Name</span>
                        </label>
                        <InputWithLabel
                            type="text"
                            value={bookletData.section1.name}
                            onChange={(e) => handleInputChange(e, 'section1.name')}
                            placeholder="Enter Deceased's Name"
                            className="w-full px-4 py-3 bg-blue-50/40 border border-blue-200 rounded-xl focus:outline-none transition-all duration-200 placeholder-gray-400"
                        />
                        <p className={`text-right text-xs ${getCounterColor(bookletData.section1.name.length, MAX_NAME_LENGTH)}`}>
                            {bookletData.section1.name.length}/{MAX_NAME_LENGTH} characters
                        </p>
                    </div>

                    <InputWithLabel
                        label="Date of Birth (DOB)"
                        type="text"
                        value={bookletData.section1.DOB}
                        onChange={(e) => handleInputChange(e, 'section1.DOB')}
                        placeholder="e.g., October 14, 1965"
                    />

                    <InputWithLabel
                        label="Date of Death (DOD)"
                        type="text"
                        value={bookletData.section1.DOD}
                        onChange={(e) => handleInputChange(e, 'section1.DOD')}
                        placeholder="e.g., May 07, 2023"
                    />

                    <div className="space-y-2 col-span-full">
                        <label className="text-sm font-semibold text-gray-700">
                            Header Image
                        </label>
                        <div className="flex flex-col items-start gap-4">
                            <button
                                onClick={() => handleOpenGallery('section1.image')}
                                className="px-4 py-2 bg-[#425586] text-white rounded-lg font-medium hover:bg-[#4A90E2] transition-colors"
                            >
                                Select Image
                            </button>
                            {bookletData.section1.image && (
                                <div className="w-full max-w-[350px] h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {bookletData.section1.image.substring(0, 30)}... */}
                                    <Image
                                        src={bookletData.section1.image}
                                        alt="Selected Header Image"
                                        width={50}
                                        height={50}
                                        className="inline-block w-full h-full object-contain rounded"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 2 - Dynamic */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                    <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <span className="w-8 h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-sm font-bold">2</span>
                        Dynamic Content
                    </h2>
                    <button
                        onClick={addSection2Item}
                        className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add Item
                    </button>
                </div>

                {bookletData.section2.map((item, index) => (
                    <div key={index} className="mb-4 bg-w-hite">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-medium text-gray-700">Item {index + 1}</h3>
                            {bookletData.section2.length > 1 && (
                                <button
                                    onClick={() => removeSection2Item(index)}
                                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        <div className="space-y-2">
                            <InputWithLabel
                                label="Label"
                                type="text"
                                value={item.label}
                                onChange={(e) => handleSection2Change(index, 'label', e.target.value)}
                                placeholder="Enter label"
                            />
                            <p className={`text-right text-xs ${getCounterColor(item.label.length, MAX_LABEL_LENGTH)}`}>
                                {item.label.length}/{MAX_LABEL_LENGTH} characters
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700">Image</label>
                                <div className="flex flex-col items-start gap-4">
                                    <button
                                        onClick={() => handleOpenGallery('section2.image', index)}
                                        className="px-4 py-2 bg-[#425586] text-white rounded-lg font-medium hover:bg-[#4A90E2] transition-colors"
                                    >
                                        Select Image
                                    </button>
                                    {item.image && (
                                        <div className="w-full max-w-[350px] h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                            {/* Selected */}
                                            <Image
                                                src={item.image}
                                                alt="Selected Image"
                                                width={40}
                                                height={40}
                                                className="inline-block w-full h-full object-contain rounded"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <InputWithLabel
                                    label="Description"
                                    type="textarea"
                                    value={item.description}
                                    onChange={(e) => handleSection2Change(index, 'description', e.target.value)}
                                    placeholder="Enter description"
                                />
                                <p className={`text-right text-xs ${getCounterColor(item.description.length, MAX_DESCRIPTION_LENGTH)}`}>
                                    {item.description.length}/{MAX_DESCRIPTION_LENGTH} characters
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Section 3 */}
            <div className="bg-blue-50/40 p-4 rounded-lg shadow-md mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-xl font-semibold text-gray-700 mb-4">Section 3 - Footer</h2>
                <div className="space-y-2">
                    <InputWithLabel
                        label="Label"
                        type="text"
                        value={bookletData.section3.label}
                        onChange={(e) => handleInputChange(e, 'section3.label')}
                        placeholder="Enter label"
                    />
                    <p className={`text-right text-xs ${getCounterColor(bookletData.section3.label.length, MAX_LABEL_LENGTH)}`}>
                        {bookletData.section3.label.length}/{MAX_LABEL_LENGTH} characters
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">Image</label>
                        <div className="flex flex-col items-start gap-4">
                            <button
                                onClick={() => handleOpenGallery('section3.image')}
                                className="px-4 py-2 bg-[#425586] text-white rounded-lg font-medium hover:bg-[#4A90E2] transition-colors"
                            >
                                Select Image
                            </button>
                            {bookletData.section3.image && (
                                <div className="w-full max-w-[350px] h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {bookletData.section3.image.substring(0, 30)}... */}
                                    <Image
                                        src={bookletData.section3.image}
                                        alt="Selected Footer Image"
                                        width={50}
                                        height={50}
                                        className="inline-block w-full h-full object-contain rounded"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="">
                        <InputWithLabel
                            label="Description"
                            type="textarea"
                            value={bookletData.section3.description}
                            onChange={(e) => handleInputChange(e, 'section3.description')}
                            placeholder="Enter description"
                        />
                        <p className={`text-right text-xs ${getCounterColor(bookletData.section3.description.length, MAX_DESCRIPTION_LENGTH)}`}>
                            {bookletData.section3.description.length}/{MAX_DESCRIPTION_LENGTH} characters
                        </p>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end mb-4">
                <button
                    onClick={createObituary}
                    disabled={isLoading}
                    className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                    {isLoading ? (obituaryId ? 'Updating...' : 'Creating...') : (obituaryId ? 'Update Booklet Data' : 'Save Booklet Data')}
                </button>
            </div>

            {/* Gallery Dialog */}
            <SimpleImageSelector
                open={openGalleryDialog}
                onClose={() => setOpenGalleryDialog(false)}
                onImageSelect={handleImageSelect}
            />
        </div>
    );
};

export default BookletObituaryPage;
