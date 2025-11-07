'use client';

import { usePageAccess } from '@/app/hooks/usePageAccess';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, Tag, User, Calendar, Palette } from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import DebugHelper from './debug-helper';
import { useSearchParams } from 'next/navigation';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES, DEFAULT_TEMPLATE } from '@/app/components/obituary/templates/trifoldTemplates';

// Define the exact structure of your trifoldData for better type safety
interface TrifoldData {
    template?: TrifoldTemplateType; // Template selection
    page1: {
        section1: {
            bgImg: string;
            tagQuote: string;
        };
        section2: {
            heading: string;
            date: string;
            visitation: string;
            service: string;
            location: string;
            eventList: { label: string; description: string }[];
            pallbearers: string[];  // Added pallbearers
            survivedBy?: string;
            acknowledgement: string;
            tagline: string;
        };
        section3: {
            name: string;
            description: string;
            bgImg: string;
            DOB: string;
            DOD: string;
        };
    };
    page2: {
        section1: {
            bgImg1: string;
            bgImg2: string;
            heading: string;
            description: string;
        };
        section2: {
            heading: string;
            bgImg: string;
            description: string;
        };
        section3: {
            heading: string;
            description: string;
            bgImg1: string;
            bgImg2: string;
        };
    };
}

// Define maximum character limits
const MAX_HEADING_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 600;
const MAX_TAG_QUOTE_LENGTH = 50;
const MAX_NAME_LENGTH = 30;

// Determine counter color
const getCounterColor = (count: number, maxLength: number) => {
    if (count < maxLength * 0.5) return 'text-green-500';
    if (count < maxLength * 0.8) return 'text-yellow-500';
    if (count < maxLength) return 'text-orange-500';
    return 'text-red-600 font-bold animate-pulse';
};

const TrifoldObituaryPage = () => {
    usePageAccess(); // This will handle the access check and redirect
    const searchParams = useSearchParams();
    const editingUserId = searchParams.get('userId'); // Get userId from query params for trustee editing

    const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
    const [currentImageField, setCurrentImageField] = useState<string>('');
    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<TrifoldTemplateType>(DEFAULT_TEMPLATE);
    // Initialize with empty data for new users instead of demo data
    const [trifoldData, setTrifoldData] = useState<TrifoldData>({
        template: DEFAULT_TEMPLATE,
        page1: {
            section1: { 
                bgImg: '', 
                tagQuote: '' 
            },
            section2: { 
                heading: '', 
                date: '', 
                visitation: '', 
                service: '', 
                location: '', 
                eventList: [
                    { label: '', description: '' }
                ], 
                pallbearers: [] ,
                survivedBy: '',
                acknowledgement: '',
                tagline: ''
            },
            section3: { 
                name: '', 
                description: '', 
                bgImg: '', 
                DOB: '', 
                DOD: '' 
            },
        },
        page2: {
            section1: { 
                bgImg1: '', 
                bgImg2: '', 
                heading: '', 
                description: '' 
            },
            section2: { 
                heading: '', 
                bgImg: '', 
                description: '' 
            },
            section3: { 
                heading: '', 
                description: '', 
                bgImg1: '', 
                bgImg2: '' 
            },
        },
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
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

    // Ensure trifoldData is always properly structured
    useEffect(() => {
        // Data is already initialized in useState, so just verify it exists
        if (!trifoldData.page1 || !trifoldData.page2) {
            console.error('TrifoldData initialization issue detected');
        }
        // Remove the setIsLoading(false) since we start with false
    }, []);

    const createObituary = async () => {
        // Check if user is authenticated first
        const token = document.cookie.split('; ').find(row => row.startsWith('token='));
        if (!token) {
            toast.error('You are not logged in. Please login and try again.');
            return;
        }
        
        // Validate required fields
        if (!trifoldData.page1?.section3?.name?.trim()) {
            toast.error('Please enter the person\'s name (Page 1 - Section 3)');
            return;
        }
        
        setIsSaving(true);
        // Ensure template is included in the payload
        const payload = { 
            type: 'trifold', 
            content: {
                ...trifoldData,
                template: selectedTemplate
            }
        };
        
        console.log('Submitting obituary data:', payload);
        console.log('Auth token present:', !!token);
        
        // Log image URLs to check their length
        const images = [
            trifoldData.page1.section1.bgImg,
            trifoldData.page1.section3.bgImg,
            trifoldData.page2.section1.bgImg1,
            trifoldData.page2.section1.bgImg2,
            trifoldData.page2.section2.bgImg,
            trifoldData.page2.section3.bgImg1,
            trifoldData.page2.section3.bgImg2
        ];
        
        // Validate image URLs
        images.forEach((img, index) => {
            if (img && img.length > 500) {
                // Image URL is very long, might be base64
            }
        });
        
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

            // Response received
            
            if (response?.status === 200 || response?.status === 201) {
                setIsSaving(false);
                toast.success(obituaryId ? 'Obituary updated successfully!' : 'Obituary created successfully!');
                // Set obituaryId if it was a create operation
                if (!obituaryId) {
                    // Check different possible response structures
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
                setIsSaving(false);
                // Failed response
                toast.error(response?.data?.message || `Failed to ${obituaryId ? 'update' : 'create'} obituary`);
            }
        } catch (err: any) {
            setIsSaving(false);
            // Error creating/updating obituary
            
            // Check if it's an auth error
            if (err?.response?.status === 401) {
                toast.error('Session expired. Please login again.');
            } else if (err?.response?.status === 403) {
                toast.error('You do not have permission to perform this action.');
            } else {
                toast.error(err?.response?.data?.message || err?.message || `Failed to ${obituaryId ? 'update' : 'create'} obituary`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const fetchData = async () => {
        try {
            setIsLoading(true);
            console.log('Starting to fetch obituary data...');
            
            if (!appServiceInstance || !appServiceInstance.getObituaryContent) {
                console.error('AppService instance not properly initialized');
                return;
            }
            
            let response;
            // Check if editing as trustee
            if (editingUserId) {
                response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
            } else {
                response = await appServiceInstance.getObituaryContent('trifold');
            }
            console.log('Fetched obituary data:', response?.data);
            
            if (response?.status === 200) {
                const obituaries = response?.data?.data?.obituaries;
                // Filter for trifold type if editing as trustee (since trustee API returns all types)
                const trifold = editingUserId 
                    ? obituaries?.filter((obit: any) => obit.type === 'trifold')
                    : obituaries;
                if (trifold && trifold.length > 0 && trifold[0]?.content) {
                    console.log('Loading existing obituary:', trifold[0]);
                    // Ensure pallbearers array exists when loading data
                    const loadedData = trifold[0].content;
                    if (!loadedData.page1?.section2?.pallbearers) {
                        loadedData.page1 = loadedData.page1 || {};
                        loadedData.page1.section2 = loadedData.page1.section2 || {};
                        loadedData.page1.section2.pallbearers = [''];
                    }
                    // Ensure acknowledgement and tagline fields exist when loading data
                    if (!loadedData.page1?.section2?.acknowledgement) {
                        loadedData.page1.section2.acknowledgement = '';
                    }
                    if (!loadedData.page1?.section2?.tagline) {
                        loadedData.page1.section2.tagline = '';
                    }
                    // Set template if it exists, otherwise use default
                    if (loadedData.template && Object.keys(TRIFOLD_TEMPLATES).includes(loadedData.template)) {
                        setSelectedTemplate(loadedData.template);
                    } else {
                        loadedData.template = DEFAULT_TEMPLATE;
                        setSelectedTemplate(DEFAULT_TEMPLATE);
                    }
                    setTrifoldData(loadedData);
                    setObituaryId(trifold[0]._id); // Set the obituary ID for updates
                } else {
                    console.log('No existing trifold obituary found');
                    // Keep the default empty state
                }
            } else if (response?.status === 404) {
                // No obituary found is okay, user will create new one
                // No obituary found, ready to create new one
            } else {
                // Failed to fetch obituary
                toast.error(response?.data?.message || 'Failed to fetch obituary data');
            }
        } catch (err: any) {
            // Handle error silently for 404 (no obituary found - expected case)
            if (err?.response?.status === 404) {
                // No existing obituary found - ready to create new one
            } else if (err?.response) {
                // Error fetching obituary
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
                // No current image field set
                return;
            }
            
            if (!imageUrl || typeof imageUrl !== 'string') {
                // Invalid image URL
                toast.error('Invalid image selected');
                return;
            }
            
            // Update the trifold data with the selected image URL
            setTrifoldData((prevData) => {
                const newData = { ...prevData };
                
                // Update the specific image field based on the path
                switch(currentImageField) {
                    case 'page1.section1.bgImg':
                        newData.page1.section1.bgImg = imageUrl;
                        break;
                    case 'page1.section3.bgImg':
                        newData.page1.section3.bgImg = imageUrl;
                        break;
                    case 'page2.section1.bgImg1':
                        newData.page2.section1.bgImg1 = imageUrl;
                        break;
                    case 'page2.section1.bgImg2':
                        newData.page2.section1.bgImg2 = imageUrl;
                        break;
                    case 'page2.section2.bgImg':
                        newData.page2.section2.bgImg = imageUrl;
                        break;
                    case 'page2.section3.bgImg1':
                        newData.page2.section3.bgImg1 = imageUrl;
                        break;
                    case 'page2.section3.bgImg2':
                        newData.page2.section3.bgImg2 = imageUrl;
                        break;
                    default:
                        console.warn('Unknown image field:', currentImageField);
                }
                
                console.log('Updated trifold data for field', currentImageField);
                return newData;
            });
            
            // Show success message
            toast.success('Image selected successfully!');
            
            // Clear the selection
            setCurrentImageField('');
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
        if (path.includes('tagQuote') && value.length > MAX_TAG_QUOTE_LENGTH) return;
        if (path.includes('name') && value.length > MAX_NAME_LENGTH) return;

        setTrifoldData((prevData) => {
            const newData = { ...prevData };
            const pathParts = path.split('.');
            let currentLevel: any = newData;
            for (let i = 0; i < pathParts.length - 1; i++) {
                currentLevel[pathParts[i]] = currentLevel[pathParts[i]] || {};
                currentLevel = currentLevel[pathParts[i]];
            }
            currentLevel[pathParts[pathParts.length - 1]] = value;
            return newData;
        });
    };

    const handleEventListItemChange = (index: number, field: 'label' | 'description', value: string) => {
        setTrifoldData((prevData) => {
            const newEventList = [...prevData.page1.section2.eventList];
            newEventList[index] = { ...newEventList[index], [field]: value };
            return {
                ...prevData,
                page1: {
                    ...prevData.page1,
                    section2: {
                        ...prevData.page1.section2,
                        eventList: newEventList,
                    },
                },
            };
        });
    };

    const addEventListItem = () => {
        setTrifoldData((prevData) => ({
            ...prevData,
            page1: {
                ...prevData.page1,
                section2: {
                    ...prevData.page1.section2,
                    eventList: [...prevData.page1.section2.eventList, { label: '', description: '' }],
                },
            },
        }));
    };

    const removeEventListItem = (index: number) => {
        setTrifoldData((prevData) => ({
            ...prevData,
            page1: {
                ...prevData.page1,
                section2: {
                    ...prevData.page1.section2,
                    eventList: prevData.page1.section2.eventList.filter((_, i) => i !== index),
                },
            },
        }));
    };

    const handlePallbearerChange = (index: number, value: string) => {
        setTrifoldData((prevData) => {
            const newPallbearers = [...prevData.page1.section2.pallbearers];
            newPallbearers[index] = value;
            return {
                ...prevData,
                page1: {
                    ...prevData.page1,
                    section2: {
                        ...prevData.page1.section2,
                        pallbearers: newPallbearers,
                    },
                },
            };
        });
    };

    const addPallbearer = () => {
        setTrifoldData((prevData) => ({
            ...prevData,
            page1: {
                ...prevData.page1,
                section2: {
                    ...prevData.page1.section2,
                    pallbearers: [...prevData.page1.section2.pallbearers, ''],
                },
            },
        }));
    };

    const removePallbearer = (index: number) => {
        setTrifoldData((prevData) => ({
            ...prevData,
            page1: {
                ...prevData.page1,
                section2: {
                    ...prevData.page1.section2,
                    pallbearers: prevData.page1.section2.pallbearers.filter((_, i) => i !== index),
                },
            },
        }));
    };

    const handleOpenGallery = (path: string) => {
        console.log('Opening gallery for field:', path);
        setCurrentImageField(path);
        setOpenGalleryDialog(true);
    };




    // Only show loading if data is somehow not initialized (shouldn't happen with default values)
    if (!trifoldData || !trifoldData.page1 || !trifoldData.page2) {
        console.error('Trifold data not properly initialized');
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="text-center">
                    <p className="text-red-600">Error: Unable to initialize trifold editor. Please refresh the page.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl md:rounded-3xl p-3 sm:p-4 md:p-6 border border-blue-100">
            {/* <DebugHelper /> */}
            {/* <div className='flex w-full justify-between flex-wrap gap-4 mb-6'>
                <h1 className="text-[24px] md:text-[28px] font-semibold text-gray-800">TriFold Obituary Editor</h1>
                <div className='flex sticky items-center  gap-2 cursor-pointer bg-blue-200 rounded-2xl text-blue-900 h-10 px-4' onClick={() => window.open(`/my-preview/obituary?type=trifold`, '_blank')} >Preview This Page <ExternalLink /> </div>
            </div> */}

            <div className='flex flex-col sm:flex-row w-full justify-between gap-3 sm:gap-4 mb-4 sm:mb-6'>
                <h1 className="text-lg sm:text-xl md:text-[24px] lg:text-[28px] font-semibold text-gray-800">
                    TriFold Obituary Editor
                </h1>

                {/* Only show preview if obituaryId exists AND details are filled */}
                {obituaryId && trifoldData.page1.section3.name.trim() && (
                    <div
                        className='flex items-center gap-2 cursor-pointer bg-blue-200 rounded-lg sm:rounded-xl md:rounded-2xl text-blue-900 h-8 sm:h-10 px-3 sm:px-4 text-sm sm:text-base'
                        onClick={() =>
                            window.open(`/my-preview/obituary?type=trifold`, '_blank')
                        }
                    >
                        <span className="hidden sm:inline">Preview This Page</span>
                        <span className="sm:hidden">Preview</span>
                        <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                    </div>
                )}
            </div>

            {/* Template Selection Section */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 sm:p-6 rounded-lg shadow-md mb-4 sm:mb-6 border border-purple-100">
                <div className="flex items-center gap-2 mb-4">
                    <Palette className="w-5 h-5 text-purple-600" />
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Choose Design Template</h2>
                </div>
                <p className="text-sm text-gray-600 mb-4">Select a design template for your trifold obituary. The content will remain the same, only the visual design will change.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                    {Object.values(TRIFOLD_TEMPLATES).map((template) => (
                        <button
                            key={template.id}
                            onClick={() => {
                                setSelectedTemplate(template.id);
                                setTrifoldData(prev => ({ ...prev, template: template.id }));
                            }}
                            className={`p-3 sm:p-4 rounded-lg border-2 transition-all duration-200 ${
                                selectedTemplate === template.id
                                    ? 'border-purple-600 bg-white shadow-lg scale-105'
                                    : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow-md'
                            }`}
                        >
                            <div
                                className="w-full h-16 sm:h-20 rounded mb-2 flex items-center justify-center text-white font-semibold text-xs sm:text-sm"
                                style={{
                                    background: `linear-gradient(135deg, ${template.colorScheme.primary} 0%, ${template.colorScheme.secondary} 100%)`,
                                }}
                            >
                                {template.name}
                            </div>
                            <p className="text-xs font-medium text-gray-800 mb-1">{template.name}</p>
                            <p className="text-[10px] text-gray-500 line-clamp-2">{template.description}</p>
                            {selectedTemplate === template.id && (
                                <div className="mt-2 flex items-center justify-center">
                                    <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center">
                                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </div>


            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 1 - Section 1</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <User className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            <span className='text-sm sm:text-base'>Deceased&apos;s Main Name</span>
                        </label>
                        <div className='w-full'>
                            <InputWithLabel
                                type="text"
                                value={trifoldData.page1?.section3?.name || ''} // Using section3.name for the main name
                                onChange={(e) => handleInputChange(e, 'page1.section3.name')}
                                placeholder="Enter Deceased's Name"
                                className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-blue-200 rounded-lg sm:rounded-xl focus:outline-none transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                            />
                            <p className={`text-right text-xs ${getCounterColor(trifoldData.page1.section3.name.length, MAX_NAME_LENGTH)}`}>
                                {trifoldData.page1.section3.name.length}/{MAX_NAME_LENGTH} characters
                            </p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <Tag className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            <span className='text-sm sm:text-base'>Tag Quote</span>
                        </label>
                        <div className="relative w-full">
                            <InputWithLabel
                                type="text"
                                value={trifoldData.page1?.section1?.tagQuote || ''}
                                onChange={(e) => handleInputChange(e, 'page1.section1.tagQuote')}
                                placeholder="Enter a Tag quote"
                                className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-blue-200 rounded-lg sm:rounded-xl focus:outline-none transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                            />
                            <p className={`text-right text-xs ${getCounterColor(trifoldData.page1.section1.tagQuote.length, MAX_TAG_QUOTE_LENGTH)}`}>
                                {trifoldData.page1.section1.tagQuote.length}/{MAX_TAG_QUOTE_LENGTH} characters
                            </p>
                        </div>
                    </div>
                    <div className="space-y-2 col-span-full">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <span className='text-sm sm:text-base'>Background Image (Page 1 - Section 1)</span>
                        </label>
                        <div className="flex flex-col items-start gap-3 sm:gap-4">
                            <button
                                onClick={() => handleOpenGallery('page1.section1.bgImg')}
                                className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                            >
                                Select Image
                            </button>
                            {trifoldData.page1.section1.bgImg && (
                                <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {trifoldData.page1.section1.bgImg.substring(0, 30)}... */}
                                    <Image
                                        src={trifoldData.page1.section1.bgImg}
                                        alt="Selected Background"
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

            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 1 - Section 2 (Order of Service)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                        <InputWithLabel
                            label="Heading"
                            type="text"
                            value={trifoldData.page1?.section2?.heading || ''}
                            onChange={(e) => handleInputChange(e, 'page1.section2.heading')}
                            placeholder="Order of Service Heading"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page1.section2.heading.length, MAX_HEADING_LENGTH)}`}>
                            {trifoldData.page1.section2.heading.length}/{MAX_HEADING_LENGTH} characters
                        </p>
                    </div>
                    <InputWithLabel
                        label="Date"
                        type="date"
                        value={trifoldData.page1?.section2?.date || ''}
                        onChange={(e) => handleInputChange(e, 'page1.section2.date')}
                        placeholder="Date of Service"
                    />
                    <InputWithLabel
                        label="Visitation Time"
                        type="time"
                        value={trifoldData.page1?.section2?.visitation || ''}
                        onChange={(e) => handleInputChange(e, 'page1.section2.visitation')}
                        placeholder="Visitation Time"
                    />
                    <InputWithLabel
                        label="Service Time"
                        type="time"
                        value={trifoldData.page1?.section2?.service || ''}
                        onChange={(e) => handleInputChange(e, 'page1.section2.service')}
                        placeholder="Service Time"
                    />
                    <InputWithLabel
                        label="Location"
                        type="text"
                        value={trifoldData.page1?.section2?.location || ''}
                        onChange={(e) => handleInputChange(e, 'page1.section2.location')}
                        placeholder="Service Location"
                        className="col-span-full"
                    />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mt-4 sm:mt-6 mb-3">Event List</h3>
                {(trifoldData.page1?.section2?.eventList || []).map((event, index) => (
                    <div key={index} className="space-y-3 sm:space-y-4 md:space-y-0 mb-3 sm:mb-4">
                        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 sm:gap-4 items-end">
                            <div className="space-y-2">
                                <InputWithLabel
                                    label={`Event ${index + 1} Label`}
                                    type="text"
                                    value={event.label}
                                    onChange={(e) => handleEventListItemChange(index, 'label', e.target.value)}
                                    placeholder="Event Label"
                                />
                            </div>
                            <div className="space-y-2">
                                <InputWithLabel
                                    label={`Event ${index + 1} Description`}
                                    type="text"
                                    value={event.description}
                                    onChange={(e) => handleEventListItemChange(index, 'description', e.target.value)}
                                    placeholder="Event Description"
                                />
                            </div>
                            <button
                                onClick={() => removeEventListItem(index)}
                                className="w-[35px] h-[35px] sm:w-[40px] sm:h-[40px] rounded-full overflow-hidden flex justify-center items-center bg-red-500 text-white hover:bg-red-600 transition-colors flex-shrink-0"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                            </button>
                        </div>
                    </div>
                ))}
                <button
                    onClick={addEventListItem}
                    className="px-3 sm:px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors mt-3 sm:mt-4 text-sm sm:text-base"
                >
                    Add Event
                </button>

                {/* Pallbearers Section */}
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mt-4 sm:mt-6 mb-3">Pallbearers</h3>
                {(trifoldData.page1?.section2?.pallbearers || ['']).map((pallbearer, index) => (
                    <div key={index} className="flex gap-3 sm:gap-4 mb-3">
                        <InputWithLabel
                            label={`Pallbearer ${index + 1}`}
                            type="text"
                            value={pallbearer}
                            onChange={(e) => handlePallbearerChange(index, e.target.value)}
                            placeholder="Enter pallbearer name"
                            className="flex-1"
                        />
                        {(trifoldData.page1?.section2?.pallbearers?.length || 0) > 1 && (
                            <button
                                onClick={() => removePallbearer(index)}
                                className="self-end w-[35px] h-[35px] sm:w-[40px] sm:h-[40px] rounded-full overflow-hidden flex justify-center items-center mb-1 bg-red-500 text-white hover:bg-red-600 transition-colors flex-shrink-0"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                            </button>
                        )}
                    </div>
                ))}
                <button
                    onClick={addPallbearer}
                    className="px-3 sm:px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors mt-2 text-sm sm:text-base"
                >
                    Add Pallbearer
                </button>

                <div>
                    <h2 className="text-base sm:text-lg font-semibold text-gray-700 mt-4 sm:mt-6 mb-2">Survived By</h2>
                    <textarea
                        value={trifoldData.page1.section2.survivedBy || ''}
                        onChange={(e) => handleInputChange(e, 'page1.section2.survivedBy')}
                        placeholder="Enter surviving family details"
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                        rows={4}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4 sm:mt-6">
                    <div>
                        <InputWithLabel
                            label="Acknowledgement"
                            type="text"
                            value={trifoldData.page1?.section2?.acknowledgement || ''}
                            onChange={(e) => handleInputChange(e, 'page1.section2.acknowledgement')}
                            placeholder="Enter acknowledgement message"
                        />
                    </div>
                    <div>
                        <InputWithLabel
                            label="Tagline"
                            type="text"
                            value={trifoldData.page1?.section2?.tagline || ''}
                            onChange={(e) => handleInputChange(e, 'page1.section2.tagline')}
                            placeholder="Enter tagline"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 1 - Section 3 (Deceased&apos;s Profile)</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                    <div className='w-full lg:col-span-2'>
                        <InputWithLabel
                            label="Deceased's Full Description"
                            type="textarea"
                            value={trifoldData.page1?.section3?.description || ''}
                            onChange={(e) => handleInputChange(e, 'page1.section3.description')}
                            placeholder="Description of Deceased"
                            className="lg:col-span-2"
                        />
                        <p className={`text-right text-xs lg:col-span-2 ${getCounterColor(trifoldData.page1.section3.description.length, MAX_DESCRIPTION_LENGTH)}`}>
                            {trifoldData.page1.section3.description.length}/{MAX_DESCRIPTION_LENGTH} characters
                        </p>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            Date of Birth (DOB)
                        </label>
                        <input
                            type="date"
                            value={parseDateForPicker(trifoldData.page1?.section3?.DOB || '')}
                            onChange={(e) => {
                                const selectedDate = e.target.value;
                                const formattedDate = formatDateForDisplay(selectedDate);
                                handleInputChange({ target: { value: formattedDate } } as any, 'page1.section3.DOB');
                                
                                // If DOD is set and is before the new DOB, clear it
                                const dodDatePicker = parseDateForPicker(trifoldData.page1?.section3?.DOD || '');
                                if (dodDatePicker && selectedDate && dodDatePicker < selectedDate) {
                                    handleInputChange({ target: { value: '' } } as any, 'page1.section3.DOD');
                                    toast.warning('Date of Death has been cleared as it cannot be before Date of Birth');
                                }
                            }}
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
                            max={new Date().toISOString().split('T')[0]}
                        />
                        {trifoldData.page1?.section3?.DOB && (
                            <p className="text-xs text-gray-600 mt-1">Display format: {trifoldData.page1.section3.DOB}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            Date of Death (DOD)
                        </label>
                        <input
                            type="date"
                            value={parseDateForPicker(trifoldData.page1?.section3?.DOD || '')}
                            onChange={(e) => {
                                const selectedDate = e.target.value;
                                const dobDate = parseDateForPicker(trifoldData.page1?.section3?.DOB || '');
                                
                                // Check if DOD is after DOB
                                if (dobDate && selectedDate && selectedDate < dobDate) {
                                    toast.error('Date of Death must be after Date of Birth');
                                    return;
                                }
                                
                                const formattedDate = formatDateForDisplay(selectedDate);
                                handleInputChange({ target: { value: formattedDate } } as any, 'page1.section3.DOD');
                            }}
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm sm:text-base"
                            min={parseDateForPicker(trifoldData.page1?.section3?.DOB || '') || undefined}
                            max={new Date().toISOString().split('T')[0]}
                        />
                        {trifoldData.page1?.section3?.DOD && (
                            <p className="text-xs text-gray-600 mt-1">Display format: {trifoldData.page1.section3.DOD}</p>
                        )}
                        {parseDateForPicker(trifoldData.page1?.section3?.DOB || '') && !trifoldData.page1?.section3?.DOD && (
                            <p className="text-xs text-blue-600 mt-1">Must be after {trifoldData.page1.section3.DOB}</p>
                        )}
                    </div>
                    <div className="space-y-2 col-span-full">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <span className='text-sm sm:text-base'>Deceased&apos;s Profile Image (Page 1 - Section 3)</span>
                        </label>
                        <div className="flex items-start gap-3 sm:gap-4 flex-col">
                            <button
                                onClick={() => handleOpenGallery('page1.section3.bgImg')}
                                className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                            >
                                Select Image
                            </button>
                            {trifoldData.page1.section3.bgImg && (
                                <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {trifoldData.page1.section3.bgImg.substring(0, 30)}... */}
                                    <Image
                                        src={trifoldData.page1.section3.bgImg}
                                        alt="Selected Profile"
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

            {/* Page 2 Sections - Follow the same pattern */}
            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 2 - Section 1</h2>
                <div className='!space-y-3'>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Heading"
                            type="text"
                            value={trifoldData.page2?.section1?.heading || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section1.heading')}
                            placeholder="Heading for Section 1"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section1.heading.length, MAX_HEADING_LENGTH)}`}>
                            {trifoldData.page2.section1.heading.length}/{MAX_HEADING_LENGTH} characters
                        </p>
                    </div>

                    <div className='w-full'>
                        <InputWithLabel
                            label="Description"
                            type="textarea"
                            value={trifoldData.page2?.section1?.description || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section1.description')}
                            placeholder="Description for Section 1"
                            className="col-span-full"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section1.description.length, MAX_DESCRIPTION_LENGTH)}`}>
                            {trifoldData.page2.section1.description.length}/{MAX_DESCRIPTION_LENGTH} characters
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-4 mt-3">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <span className='text-sm sm:text-base'>Background Image 1 (Page 2 - Section 1)</span>
                        </label>
                        <div className="flex flex-col items-start gap-3 sm:gap-4">
                            <button
                                onClick={() => handleOpenGallery('page2.section1.bgImg1')}
                                className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                            >
                                Select Image 1
                            </button>
                            {trifoldData.page2.section1.bgImg1 && (
                                <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {trifoldData.page2.section1.bgImg1.substring(0, 30)}... */}
                                    <Image
                                        src={trifoldData.page2.section1.bgImg1}
                                        alt="Selected Background 1"
                                        width={50}
                                        height={50}
                                        className="inline-block w-full h-full object-contain rounded"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <span className='text-sm sm:text-base'>Background Image 2 (Page 2 - Section 1)</span>
                        </label>
                        <div className="flex flex-col items-start gap-3 sm:gap-4 mt-2">
                            <button
                                onClick={() => handleOpenGallery('page2.section1.bgImg2')}
                                className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                            >
                                Select Image 2
                            </button>
                            {trifoldData.page2.section1.bgImg2 && (
                                <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {trifoldData.page2.section1.bgImg2.substring(0, 30)}... */}
                                    <Image
                                        src={trifoldData.page2.section1.bgImg2}
                                        alt="Selected Background 2"
                                        width={50}
                                        height={50}
                                        className="inline-block object-contain w-full h-full rounded"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 2 - Section 2</h2>
                <div className='!space-y-3'>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Heading"
                            type="text"
                            value={trifoldData.page2?.section2?.heading || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section2.heading')}
                            placeholder="Heading for Section 2"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section2.heading.length, MAX_HEADING_LENGTH)}`}>
                            {trifoldData.page2.section2.heading.length}/{MAX_HEADING_LENGTH} characters
                        </p>

                    </div>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Description"
                            type="textarea"
                            value={trifoldData.page2?.section2?.description || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section2.description')}
                            placeholder="Description for Section 2"
                            className="col-span-full"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section2.description.length, MAX_DESCRIPTION_LENGTH)}`}>
                            {trifoldData.page2.section2.description.length}/{MAX_DESCRIPTION_LENGTH} characters
                        </p>
                    </div>
                </div>
                <div className="space-y-2 col-span-full mb-4 mt-3">
                    <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                        <span className='text-sm sm:text-base'>Background Image (Page 2 - Section 2)</span>
                    </label>
                    <div className="flex flex-col items-start gap-3 sm:gap-4">
                        <button
                            onClick={() => handleOpenGallery('page2.section2.bgImg')}
                            className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                        >
                            Select Image
                        </button>
                        {trifoldData.page2.section2.bgImg && (
                            <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                {/* Selected: {trifoldData.page2.section2.bgImg.substring(0, 30)}... */}
                                <Image
                                    src={trifoldData.page2.section2.bgImg}
                                    alt="Selected Background"
                                    width={50}
                                    height={50}
                                    className="inline-block w-full h-full object-contain rounded"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 2 - Section 3</h2>
                <div className='!space-y-3'>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Heading"
                            type="text"
                            value={trifoldData.page2?.section3?.heading || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section3.heading')}
                            placeholder="Heading for Section 3"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section3.heading.length, MAX_HEADING_LENGTH)}`}>
                            {trifoldData.page2.section3.heading.length}/{MAX_HEADING_LENGTH} characters
                        </p>
                    </div>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Description"
                            type="textarea"
                            value={trifoldData.page2?.section3?.description || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section3.description')}
                            placeholder="Description for Section 3"
                            className="col-span-full"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section3.description.length, MAX_DESCRIPTION_LENGTH)}`}>
                            {trifoldData.page2.section3.description.length}/{MAX_DESCRIPTION_LENGTH} characters
                        </p>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mt-3 mb-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <span className='text-sm sm:text-base'>Background Image 1 (Page 2 - Section 3)</span>
                        </label>
                        <div className="flex flex-col items-start gap-3 sm:gap-4">
                            <button
                                onClick={() => handleOpenGallery('page2.section3.bgImg1')}
                                className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                            >
                                Select Image 1
                            </button>
                            {trifoldData.page2.section3.bgImg1 && (
                                <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {trifoldData.page2.section3.bgImg1.substring(0, 30)}... */}
                                    <Image
                                        src={trifoldData.page2.section3.bgImg1}
                                        alt="Selected Background 1"
                                        width={50}
                                        height={50}
                                        className="inline-block w-full h-full object-contain rounded"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <span className='text-sm sm:text-base'>Background Image 2 (Page 2 - Section 3)</span>
                        </label>
                        <div className="flex flex-col items-start gap-3 sm:gap-4">
                            <button
                                onClick={() => handleOpenGallery('page2.section3.bgImg2')}
                                className="px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base"
                            >
                                Select Image 2
                            </button>
                            {trifoldData.page2.section3.bgImg2 && (
                                <div className="w-full max-w-[280px] sm:max-w-[350px] h-[150px] sm:h-[200px] bg-blue-50 rounded-md border border-blue-100">
                                    {/* Selected: {trifoldData.page2.section3.bgImg2.substring(0, 30)}... */}
                                    <Image
                                        src={trifoldData.page2.section3.bgImg2}
                                        alt="Selected Background 2"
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


            {/* Save Button */}
            <div className="flex flex-col sm:flex-row justify-end mb-4 gap-3 sm:gap-4">
                {/* Test Button - Temporary for debugging */}
                {/* <button
                    onClick={async () => {
                        console.log('Testing API connection...');
                        try {
                            const res = await appServiceInstance.getObituaryContent('trifold');
                            console.log('API Test Success:', res);
                            toast.success('API connection working!');
                        } catch (err: any) {
                            console.error('API Test Failed:', err);
                            toast.error('API connection failed!');
                        }
                    }}
                    className="px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 text-sm sm:text-base order-2 sm:order-1"
                >
                    Test API
                </button> */}
                
                <button
                    onClick={createObituary}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors text-sm sm:text-base order-1 sm:order-2"
                    disabled={isSaving}
                >       {
                        isSaving ? (obituaryId ? 'Updating...' : 'Creating...') : (
                            obituaryId ? 'Update Trifold Data' : 'Save Trifold Data'
                        )}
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

export default TrifoldObituaryPage;
