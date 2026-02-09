'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, User, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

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

const BookletObituaryPage = () => {
    const router = useRouter();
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
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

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
        
        const payload = { type: 'booklet', content: bookletData };
        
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
                        <label className="text-sm font-semibold text-gray-700">
                            Header Image URL
                        </label>
                        <InputWithLabel
                            type="text"
                            value={bookletData.section1.image}
                            onChange={(e) => handleInputChange(e, 'section1.image')}
                            placeholder="Enter image URL or path"
                        />
                        {bookletData.section1.image && (
                            <div className="mt-2">
                                <p className="text-sm text-gray-600 mb-2">Preview:</p>
                                <div className="w-full max-w-[350px] h-[200px] bg-gray-100 rounded-md border border-gray-200 p-2">
                                    <img
                                        src={bookletData.section1.image}
                                        alt="Header"
                                        className="w-full h-full object-contain"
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
                    <div key={index} className="mb-4 p-4 bg-gray-50 rounded-lg">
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
                        </div>
                    </div>
                ))}
            </div>

            {/* Section 3 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-[#425586] text-white rounded-lg flex items-center justify-center text-sm font-bold">3</span>
                    Footer Section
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