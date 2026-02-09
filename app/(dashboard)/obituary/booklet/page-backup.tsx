'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, User, Plus, Trash2, QrCode, FileText, Upload, Image as ImageIcon, X } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import QRCode from 'react-qr-code';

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
        pageNumber?: number;
    }[];
    section3: {
        image: string;
        label: string;
        description: string;
    };
    qrCodeUrl?: string;
    showPageNumbers?: boolean;
}

const BookletObituaryPage = () => {
    const router = useRouter();
    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [showPageNumbers, setShowPageNumbers] = useState(true);
    
    // Generate unique QR code URL
    const uniqueQrUrl = useMemo(() => {
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const uniqueId = obituaryId || `temp-${Date.now()}`;
        return `${baseUrl}/memorial/${uniqueId}`;
    }, [obituaryId]);
    const [bookletData, setBookletData] = useState<BookletData>({
        section1: {
            heading: 'In Loving Memory',
            image: 'https://images.unsplash.com/photo-1542103749-8ef59b94f47e?w=800&q=80',
            name: 'Margaret Elizabeth Thompson',
            DOB: 'March 15, 1945',
            DOD: 'December 8, 2024'
        },
        section2: [
            { 
                label: 'A Life Well Lived', 
                image: 'https://images.unsplash.com/photo-1516733968668-dbdce39c4651?w=800&q=80', 
                description: 'Margaret was born in the spring of 1945 in a small town in Vermont, the eldest of three children. From her earliest days, she showed a remarkable spirit of kindness and determination that would define her entire life. Her childhood was filled with adventures in the countryside, where she developed a deep love for nature that never left her. She often spoke of summers spent by the lake, teaching her younger siblings to swim and catching fireflies in mason jars as the sun set behind the mountains.' 
            },
            { 
                label: 'Education and Career', 
                image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', 
                description: 'After graduating as valedictorian from her high school, Margaret pursued her passion for education at Boston University, where she earned her degree in Elementary Education. Her teaching career spanned four decades, touching the lives of thousands of students. She was known for her innovative teaching methods and her ability to make every child feel special and capable. Many of her former students stayed in touch throughout the years, a testament to the profound impact she had on their lives. She received numerous awards for excellence in teaching and was beloved by parents and colleagues alike.' 
            },
            { 
                label: 'Family and Love', 
                image: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80', 
                description: 'In 1968, Margaret married the love of her life, Robert Thompson, whom she met at a church social. Together they built a beautiful life, raising four children: Sarah, Michael, Jennifer, and David. Margaret was the heart of the family, organizing Sunday dinners, holiday celebrations, and creating traditions that will be carried on for generations. She was a devoted grandmother to eight grandchildren, never missing a recital, game, or graduation. Her home was always open, filled with the aroma of fresh-baked cookies and the sound of laughter.' 
            },
            { 
                label: 'Community Service', 
                image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80', 
                description: 'Margaret believed deeply in giving back to her community. She volunteered at the local food bank every Saturday morning for over 20 years, served on the library board, and organized annual charity drives for underprivileged children. Her church was central to her life, where she taught Sunday school and sang in the choir. She founded the "Books for All" program, which provided free books to children in low-income neighborhoods. Her compassion and generosity touched countless lives, and her legacy of service will continue through the many programs she helped establish.' 
            },
            { 
                label: 'Passions and Hobbies', 
                image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80', 
                description: 'Beyond her professional and volunteer work, Margaret had many passions that brought her joy. She was an avid gardener, and her backyard was a paradise of roses, tulips, and vegetables that she lovingly tended. She was also an accomplished pianist, often playing at community events and family gatherings. Her love for travel took her to over 30 countries, where she immersed herself in different cultures and made friends around the world. She kept detailed journals of her travels, filled with sketches, pressed flowers, and stories that she loved to share with anyone who would listen.' 
            }
        ],
        section3: {
            image: 'https://images.unsplash.com/photo-1516733725897-1aa73b87c8e8?w=800&q=80',
            label: 'Forever in Our Hearts',
            description: 'Margaret Elizabeth Thompson passed away peacefully on December 8, 2024, surrounded by her loving family. She faced her final illness with the same grace, courage, and dignity that characterized her entire life. Her legacy lives on through her children, grandchildren, and the countless lives she touched as a teacher, volunteer, and friend. In lieu of flowers, the family requests donations be made to the Margaret Thompson Memorial Scholarship Fund, which will support aspiring teachers in their educational journey. A celebration of life will be held on December 15, 2024, at 2:00 PM at Grace Community Church. All who knew and loved Margaret are welcome to attend and share their memories.'
        },
        showPageNumbers: true
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingImages, setUploadingImages] = useState<{ [key: string]: boolean }>({});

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
        
        // Add page numbers and QR code URL to the payload
        const enhancedBookletData = {
            ...bookletData,
            qrCodeUrl: uniqueQrUrl,
            showPageNumbers: showPageNumbers,
            section2: bookletData.section2.map((item, index) => ({
                ...item,
                pageNumber: index + 2
            }))
        };
        
        const payload = { type: 'booklet', content: enhancedBookletData };
        
        try {
            setIsSaving(true);
            let response;

            if (obituaryId) {
                response = await appServiceInstance.updateObituary(obituaryId, payload);
            } else {
                response = await appServiceInstance.createObituary(payload);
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
            const response = await appServiceInstance.getObituaryContent('booklet');
            
            if (response?.status === 200) {
                const booklet = response?.data?.data?.obituaries;
                if (booklet && booklet.length > 0 && booklet[0]?.content) {
                    const loadedData = booklet[0].content;
                    if (!Array.isArray(loadedData.section2)) {
                        loadedData.section2 = [{ label: '', image: '', description: '' }];
                    }
                    setBookletData(loadedData);
                    setObituaryId(booklet[0]._id);
                }
            }
        } catch (err) {
            console.error('Error fetching booklet data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, path: string) => {
        const { value } = e.target;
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

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB');
            return;
        }

        // Check file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please upload an image file');
            return;
        }

        setUploadingImages(prev => ({ ...prev, [path]: true }));

        try {
            // Convert to base64 for preview (in production, you'd upload to S3)
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                
                // Update the image URL in the appropriate section
                if (path.startsWith('section2.')) {
                    const match = path.match(/section2\.(\d+)\.image/);
                    if (match) {
                        const index = parseInt(match[1]);
                        setBookletData((prevData) => {
                            const newSection2 = [...prevData.section2];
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
            const newSection2 = [...prevData.section2];
            newSection2[index] = { ...newSection2[index], image: value };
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

            {/* Page Numbers Toggle & Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[#425586]" />
                        <span className="font-medium text-gray-700">Page Numbers</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={showPageNumbers}
                            onChange={(e) => setShowPageNumbers(e.target.checked)}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#425586]"></div>
                    </label>
                </div>
                {showPageNumbers && (
                    <div className="flex items-center gap-2 mt-3 p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Total Pages:</span>
                        <span className="px-2 py-0.5 bg-[#425586] text-white text-sm font-medium rounded">
                            {bookletData.section2.length + 2} pages
                        </span>
                        <span className="text-xs text-gray-500 ml-2">
                            (1 header + {bookletData.section2.length} content + 1 footer)
                        </span>
                    </div>
                )}
            </div>

            {/* Section 1 - Page 1 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-sm font-bold">1</span>
                    Header Section
                    {showPageNumbers && (
                        <span className="ml-auto px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                            Page 1
                        </span>
                    )}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputWithLabel
                        label="Heading"
                        type="text"
                        value={bookletData.section1.heading}
                        onChange={(e) => handleInputChange(e, 'section1.heading')}
                        placeholder="Enter heading"
                    />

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
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-blue-500" />
                            Header Image
                        </label>
                        <div className="space-y-3">
                            <div className="flex gap-2">
                                <InputWithLabel
                                    type="text"
                                    value={bookletData.section1.image}
                                    onChange={(e) => handleInputChange(e, 'section1.image')}
                                    placeholder="Enter image URL"
                                    className="flex-1"
                                />
                                {bookletData.section1.image && (
                                    <button
                                        onClick={() => clearImage('section1.image')}
                                        className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">OR</span>
                                <label className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors cursor-pointer">
                                    <Upload className="w-4 h-4" />
                                    <span className="text-sm">Upload Image</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, 'section1.image')}
                                        className="hidden"
                                    />
                                </label>
                                {uploadingImages['section1.image'] && (
                                    <span className="text-sm text-gray-500">Uploading...</span>
                                )}
                            </div>
                        </div>
                        
                        {bookletData.section1.image && (
                            <div className="mt-3">
                                <p className="text-sm text-gray-600 mb-2">Preview:</p>
                                <div className="w-full max-w-[350px] h-[200px] bg-gray-100 rounded-lg border border-gray-200 p-2 shadow-sm">
                                    <img
                                        src={bookletData.section1.image}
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
                {showPageNumbers && (
                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-center">
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-400" />
                            <span className="text-lg font-bold text-gray-600">Page 1</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Section 2 - Dynamic - Pages 2-5 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
                    <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <span className="w-8 h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-sm font-bold">2</span>
                        Dynamic Content
                        {showPageNumbers && (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                                Pages 2-{bookletData.section2.length + 1}
                            </span>
                        )}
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
                    <div key={index} className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-medium text-gray-700">
                                Item {index + 1}
                                {showPageNumbers && (
                                    <span className="ml-2 px-2 py-0.5 bg-gray-200 text-gray-700 text-xs font-medium rounded-full">
                                        Page {index + 2}
                                    </span>
                                )}
                            </h3>
                            {bookletData.section2.length > 1 && (
                                <button
                                    onClick={() => removeSection2Item(index)}
                                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        <div className="space-y-4">
                            <InputWithLabel
                                label="Label"
                                type="text"
                                value={item.label}
                                onChange={(e) => handleSection2Change(index, 'label', e.target.value)}
                                placeholder="Enter label"
                            />

                            <InputWithLabel
                                label="Description"
                                type="textarea"
                                value={item.description}
                                onChange={(e) => handleSection2Change(index, 'description', e.target.value)}
                                placeholder="Enter description"
                            />

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                    <ImageIcon className="w-4 h-4 text-blue-500" />
                                    Image
                                </label>
                                <div className="space-y-3">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={item.image || ''}
                                            onChange={(e) => handleSection2ImageChange(index, e.target.value)}
                                            placeholder="Enter image URL"
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                        {item.image && (
                                            <button
                                                onClick={() => handleSection2ImageChange(index, '')}
                                                className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500">OR</span>
                                        <label className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors cursor-pointer">
                                            <Upload className="w-4 h-4" />
                                            <span className="text-sm">Upload Image</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, `section2.${index}.image`)}
                                                className="hidden"
                                            />
                                        </label>
                                        {uploadingImages[`section2.${index}.image`] && (
                                            <span className="text-sm text-gray-500">Uploading...</span>
                                        )}
                                    </div>
                                </div>
                                
                                {item.image && (
                                    <div className="mt-3">
                                        <p className="text-sm text-gray-600 mb-2">Preview:</p>
                                        <div className="w-full max-w-[250px] h-[150px] bg-gray-100 rounded-lg border border-gray-200 p-2">
                                            <img
                                                src={item.image}
                                                alt={`Item ${index + 1}`}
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
                ))}
                {showPageNumbers && (
                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-center">
                        <div className="text-center">
                            <span className="text-sm text-gray-500">This section spans</span>
                            <div className="flex items-center gap-2 justify-center mt-1">
                                <FileText className="w-4 h-4 text-gray-400" />
                                <span className="text-lg font-bold text-gray-600">Pages 2-{bookletData.section2.length + 1}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Section 3 - Last Page */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-sm font-bold">3</span>
                    Footer Section
                    {showPageNumbers && (
                        <span className="ml-auto px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
                            Page {bookletData.section2.length + 2}
                        </span>
                    )}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputWithLabel
                        label="Label"
                        type="text"
                        value={bookletData.section3.label}
                        onChange={(e) => handleInputChange(e, 'section3.label')}
                        placeholder="Enter label"
                    />

                    <InputWithLabel
                        label="Description"
                        type="textarea"
                        value={bookletData.section3.description}
                        onChange={(e) => handleInputChange(e, 'section3.description')}
                        placeholder="Enter description"
                    />

                    <div className="space-y-2 col-span-full">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <ImageIcon className="w-4 h-4 text-blue-500" />
                            Footer Image
                        </label>
                        <div className="space-y-3">
                            <div className="flex gap-2">
                                <InputWithLabel
                                    type="text"
                                    value={bookletData.section3.image || ''}
                                    onChange={(e) => handleInputChange(e, 'section3.image')}
                                    placeholder="Enter image URL"
                                    className="flex-1"
                                />
                                {bookletData.section3.image && (
                                    <button
                                        onClick={() => clearImage('section3.image')}
                                        className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">OR</span>
                                <label className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors cursor-pointer">
                                    <Upload className="w-4 h-4" />
                                    <span className="text-sm">Upload Image</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleImageUpload(e, 'section3.image')}
                                        className="hidden"
                                    />
                                </label>
                                {uploadingImages['section3.image'] && (
                                    <span className="text-sm text-gray-500">Uploading...</span>
                                )}
                            </div>
                        </div>
                        
                        {bookletData.section3.image && (
                            <div className="mt-3">
                                <p className="text-sm text-gray-600 mb-2">Preview:</p>
                                <div className="w-full max-w-[350px] h-[200px] bg-gray-100 rounded-lg border border-gray-200 p-2 shadow-sm">
                                    <img
                                        src={bookletData.section3.image}
                                        alt="Footer"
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
                {showPageNumbers && (
                    <div className="mt-4 pt-4 border-t border-gray-200 flex justify-center">
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-400" />
                            <span className="text-lg font-bold text-gray-600">Page {bookletData.section2.length + 2}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* QR Code Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <QrCode className="w-6 h-6 text-[#425586]" />
                    <span>Memorial QR Code</span>
                </h2>
                <div className="flex flex-col md:flex-row items-start gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <QRCode 
                            value={uniqueQrUrl} 
                            size={200}
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                            fgColor="#425586"
                            bgColor="#ffffff"
                        />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm text-gray-600 mb-2">
                            This unique QR code will be included in the booklet. When scanned, it will direct visitors to the online memorial page.
                        </p>
                        <div className="bg-gray-50 p-3 rounded-md mt-3">
                            <p className="text-xs font-mono text-gray-700 break-all">{uniqueQrUrl}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            * The QR code will automatically appear on the back cover of the printed booklet
                        </p>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end mb-4">
                <button
                    onClick={createObituary}
                    disabled={isSaving}
                    className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                    {isSaving ? 'Saving...' : (obituaryId ? 'Update Booklet' : 'Save Booklet')}
                </button>
            </div>
        </div>
    );
};

export default BookletObituaryPage;