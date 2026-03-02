import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, X, Image, Play, FileText, Plus, Timer, Palette, Music, Edit2, Layout, Type } from 'lucide-react';
import dynamic from 'next/dynamic';
const AllMediaDialog = dynamic(() => import('../obituary/AllMediaDialog'), { ssr: false });
import { toast } from 'sonner'

import type { SlideshowMediaItem as MediaItem } from '@/app/types/slideshow.types';
import { FONT_OPTIONS, TEXT_STYLE_OPTIONS } from '@/app/utils/slideshow.utils';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

interface SortableSlideItemProps {
    slide: MediaItem;
    index: number;
    editingTextIndex: number | null;
    editTextValue: string;
    setEditTextValue: (v: string) => void;
    handleEditText: (index: number) => void;
    handleSaveText: () => void;
    handleCancelEditText: () => void;
    deleteSlide: (index: number) => void;
}

function SortableSlideItem({ slide, index, editingTextIndex, editTextValue, setEditTextValue, handleEditText, handleSaveText, handleCancelEditText, deleteSlide }: SortableSlideItemProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: slide._id });
    const style = { transform: CSS.Transform.toString(transform), transition };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`md:flex items-center gap-3 bg-gray-50 p-4 rounded-xl border hover:shadow-md transition ${isDragging ? 'border-blue-500 opacity-80' : 'border-gray-200'}`}
        >
            <div className="flex-shrink-0 relative md:w-20 md:h-16 h-32 bg-gradient-to-br from-blue-300 to-purple-400 rounded-lg flex items-center justify-center">
                <div className="absolute w-[25px] h-[25px] flex justify-center items-center top-1/2 left-0 transform -translate-x-1/2 -translate-y-1/2 bg-gray-300 rounded-full">
                    <span className="text-sm px-1">{index + 1}</span>
                </div>
                {slide.fileType === 'image' && slide.downloadUrl ? (
                    <img src={getAccessibleImageUrl(slide.downloadUrl) || ''} alt={slide.title || slide.fileName || 'Slide'} className="w-full h-full object-cover rounded-lg" />
                ) : slide.fileType === 'video' ? (
                    <Play className="w-16 h-16 text-white/80" />
                ) : slide.fileType === 'text' ? (
                    <FileText className="w-16 h-16 text-white/80" />
                ) : (
                    <Image className="w-16 h-16 text-white/80" />
                )}
            </div>
            <div className="flex gap-3 flex-wrap md:justify-between w-full items-center">
                <div className="flex-1 [overflow-wrap:anywhere]">
                    <h5 className="font-medium text-gray-800">{slide.title || slide.fileName || 'Untitled'}</h5>
                    <div className="flex items-center gap-2">
                        <p className="text-sm text-gray-500">{slide.fileType}</p>
                        {slide.templateId && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium" style={{ background: 'rgba(66, 85, 134, 0.1)', color: '#425586' }}>
                                <Layout className="w-3 h-3" />
                                {slide.templateId}
                            </span>
                        )}
                    </div>
                    {slide.fileType === 'image' && slide.slideText && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">Text: {slide.slideText}</p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {slide.fileType === 'image' && editingTextIndex !== index && (
                        <button onClick={() => handleEditText(index)} className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center hover:bg-blue-100 transition" aria-label="Edit text">
                            <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                    )}
                    <div {...attributes} {...listeners} className="flex flex-col space-y-1 cursor-grab">
                        <GripVertical className="w-4 h-4 text-gray-600" />
                    </div>
                    <button onClick={() => deleteSlide(index)} className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center hover:bg-red-100 transition" aria-label="Delete slide">
                        <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                </div>
                {slide.fileType === 'image' && editingTextIndex === index && (
                    <div className="w-full mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700">Slide Text (Optional)</label>
                            <span className={`text-xs ${editTextValue.length > 160 ? 'text-red-500' : 'text-gray-500'}`}>
                                {editTextValue.length}/160
                            </span>
                        </div>
                        <textarea
                            value={editTextValue}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val.length <= 160) {
                                    setEditTextValue(val);
                                }
                            }}
                            placeholder="Enter text to display with this image..."
                            rows={3}
                            maxLength={160}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none text-sm"
                        />
                        <div className="flex justify-end gap-2 mt-2">
                            <button onClick={handleCancelEditText} className="px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
                            <button onClick={handleSaveText} className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Save</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

interface EditSlideshowModalProps {
    isOpen: boolean;
    onClose: () => void;
    editSlides: MediaItem[];
    setEditSlides: React.Dispatch<React.SetStateAction<MediaItem[]>>;
    deleteSlide: (index: number) => void;
    setOpenGalleryDialog: React.Dispatch<React.SetStateAction<boolean>>;
    setShowDeleteDialog: React.Dispatch<React.SetStateAction<boolean>>;
    handleUpdate: () => Promise<void>;
    loading: boolean;
    allData: any;
    setAllData: React.Dispatch<React.SetStateAction<any>>;
}

const EditSlideshowModal: React.FC<EditSlideshowModalProps> = ({
    isOpen,
    onClose,
    editSlides,
    setEditSlides,
    deleteSlide,
    setOpenGalleryDialog,
    setShowDeleteDialog,
    handleUpdate,
    loading,
    allData,
    setAllData,
}) => {
    // All hooks must be called before any early returns
    const [open, setOpen] = useState(false);
    const [selectedBackground, setSelectedBackground] = useState<any>(null);
    const [editingTextIndex, setEditingTextIndex] = useState<number | null>(null);
    const [editTextValue, setEditTextValue] = useState('');

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const slideIds = useMemo(() => editSlides.map(s => s._id), [editSlides]);

    useEffect(() => {
        if (selectedBackground) {
            // Keep the full media object instead of just the ID
            setAllData((prev: any) => ({
                ...prev,
                slideShowMetaData: {
                    ...prev.slideShowMetaData,
                    backgroundMusic: [selectedBackground]
                },
            }));
        }
    }, [selectedBackground, setAllData]);

    if (!isOpen) return null;

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;
        const oldIndex = editSlides.findIndex(s => s._id === active.id);
        const newIndex = editSlides.findIndex(s => s._id === over.id);
        setEditSlides(arrayMove(editSlides, oldIndex, newIndex));
    };

    // Function to remove background music
    const removeBackgroundMusic = () => {
        setAllData((prev: any) => ({
            ...prev,
            slideShowMetaData: {
                ...prev.slideShowMetaData,
                backgroundMusic: []
            },
        }));
        setSelectedBackground('');
    };

    // Function to handle text editing for images
    const handleEditText = (index: number) => {
        const slide = editSlides[index];
        if (slide.fileType === 'image') {
            setEditingTextIndex(index);
            setEditTextValue(slide.slideText || '');
        }
    };

    const handleSaveText = () => {
        if (editingTextIndex !== null) {
            const updatedSlides = [...editSlides];
            updatedSlides[editingTextIndex] = {
                ...updatedSlides[editingTextIndex],
                slideText: editTextValue.trim() || undefined,
            };
            setEditSlides(updatedSlides);
            setEditingTextIndex(null);
            setEditTextValue('');
        }
    };

    const handleCancelEditText = () => {
        setEditingTextIndex(null);
        setEditTextValue('');
    };




    const modalContent = (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[500] flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white md:rounded-3xl rounded-[15px] shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[calc(100vh-32px)]">
                <div className="md:p-6 p-4 border-b border-gray-200 flex items-center justify-between shrink-0">
                    <h3 className="text-2xl font-bold text-gray-800">Edit Slideshow</h3>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                        aria-label="Close edit modal"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
                {/* main */}
                <div className="flex-1 overflow-y-auto md:p-6 p-4 overflow-x-hidden">
                    <div className="grid grid-cols-1 gap-6">
                        {/* Basic Information */}
                        <div className="w-full">
                            <h4 className="text-lg font-semibold text-gray-700 mb-4">Basic Information</h4>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Slideshow Title</label>
                                    <input
                                        type="text"
                                        value={allData?.title || ''}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                title: e.target.value,
                                            }))
                                        }
                                        placeholder="Enter slideshow title"
                                        className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                    <textarea
                                        value={allData?.description || ''}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                description: e.target.value,
                                            }))
                                        }
                                        placeholder="Enter slideshow description"
                                        rows={3}
                                        className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                                    />
                                </div>
                            </div>

                            {/* Font Family */}
                            <div className="mt-4">
                                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                    <Type className="w-4 h-4 mr-1 text-gray-500" />
                                    Text Font Style
                                </label>
                                <select
                                    value={allData?.slideShowMetaData?.fontFamily || FONT_OPTIONS[0].value}
                                    onChange={(e) =>
                                        setAllData((prev: any) => ({
                                            ...prev,
                                            slideShowMetaData: {
                                                ...prev.slideShowMetaData,
                                                fontFamily: e.target.value
                                            },
                                        }))
                                    }
                                    className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                >
                                    {FONT_OPTIONS.map((font) => (
                                        <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                                            {font.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {/* Text Color */}
                            <div className="mt-4">
                                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                    <Palette className="w-4 h-4 mr-1 text-gray-500" />
                                    Text Color
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={allData?.slideShowMetaData?.textColor || '#ffffff'}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    textColor: e.target.value
                                                },
                                            }))
                                        }
                                        className="w-16 h-12 rounded-lg border border-gray-300 cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={allData?.slideShowMetaData?.textColor || '#ffffff'}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    textColor: e.target.value
                                                },
                                            }))
                                        }
                                        placeholder="#ffffff"
                                        className="flex-1 px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    Color of the text displayed on slides.
                                </p>
                            </div>
                            {/* Text Style */}
                            <div className="mt-4">
                                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                    <Type className="w-4 h-4 mr-1 text-gray-500" />
                                    Text Style
                                </label>
                                <select
                                    value={TEXT_STYLE_OPTIONS.find(
                                        (o) =>
                                            o.fontWeight === (allData?.slideShowMetaData?.fontWeight || 'normal') &&
                                            o.fontStyle === (allData?.slideShowMetaData?.fontStyle || 'normal')
                                    )?.value ?? 'normal'}
                                    onChange={(e) => {
                                        const opt = TEXT_STYLE_OPTIONS.find((o) => o.value === e.target.value);
                                        if (opt) {
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    fontWeight: opt.fontWeight,
                                                    fontStyle: opt.fontStyle,
                                                },
                                            }));
                                        }
                                    }}
                                    className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                >
                                    {TEXT_STYLE_OPTIONS.map((style) => (
                                        <option key={style.value} value={style.value}>
                                            {style.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Metadata Section */}
                        <div className="w-full">
                            <h4 className="text-lg font-semibold text-gray-700 mb-4">MetaData</h4>

                            {/* Duration Control */}
                            <div className='grid md:grid-cols-2 gap-4'>
                                <div className="space-y-4">
                                    <div>
                                        <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                            <Timer className="w-4 h-4 mr-1 text-gray-500" />
                                            Slide Duration (seconds)
                                        </label>
                                        <input
                                            type="number"
                                            value={allData?.slideShowMetaData?.duration || '3'}
                                            onChange={(e) =>
                                                setAllData((prev: any) => ({
                                                    ...prev,
                                                    slideShowMetaData: {
                                                        ...prev.slideShowMetaData,
                                                        duration: e.target.value
                                                    },
                                                }))
                                            }
                                            min="1"
                                            max="30"
                                            className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        />
                                    </div>
                                </div>

                                {/* Transition Effect */}
                                <div className="space-y-4">
                                    <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                        <Palette className="w-4 h-4 mr-1 text-gray-500" />
                                        Transition Effect
                                    </label>
                                    <select
                                        value={allData?.slideShowMetaData?.transition || 'fade'}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    transition: e.target.value
                                                },
                                            }))
                                        }
                                        className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    >
                                        <option value="fade">Fade</option>
                                        <option value="slide">Slide</option>
                                        <option value="zoom">Zoom</option>
                                        <option value="flip">Flip</option>
                                    </select>
                                </div>
                            </div>
                            {/* Text Background Color */}
                            <div className="mt-4">
                                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                    <Palette className="w-4 h-4 mr-1 text-gray-500" />
                                    Text Background Color
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="color"
                                        value={allData?.slideShowMetaData?.textBackgroundColor || '#0d1324'}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    textBackgroundColor: e.target.value
                                                },
                                            }))
                                        }
                                        className="w-16 h-12 rounded-lg border border-gray-300 cursor-pointer"
                                    />
                                    <input
                                        type="text"
                                        value={allData?.slideShowMetaData?.textBackgroundColor || '#0d1324'}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    textBackgroundColor: e.target.value
                                                },
                                            }))
                                        }
                                        placeholder="#0d1324"
                                        className="flex-1 px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    Choose the background color for text panels when images have text added.
                                </p>
                            </div>
                            {/* Background Music */}
                            <div className="space-y-4 mt-4">
                                <label className="flex text-sm font-medium text-gray-700 mb-2 items-center">
                                    <Music className="w-4 h-4 mr-1 text-gray-500" />
                                    Background Music
                                </label>
                                <div className="space-y-2">
                                    {allData?.slideShowMetaData?.backgroundMusic?.length > 0 ? (
                                        <div className="bg-gray-50 p-3 rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center space-x-2">
                                                    <Music className="w-4 h-4 text-gray-500" />
                                                    <div className="flex-1">
                                                        <h5 className="font-medium text-gray-800 text-sm">
                                                            {allData.slideShowMetaData.backgroundMusic[0]?.title ||
                                                                allData.slideShowMetaData.backgroundMusic[0]?.fileName ||
                                                                'Background Music'}
                                                        </h5>
                                                        <p className="text-xs text-gray-500">
                                                            {allData.slideShowMetaData.backgroundMusic[0]?.fileType || 'audio'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={removeBackgroundMusic}
                                                    className="text-red-500 hover:text-red-700 p-1"
                                                    aria-label="Remove background music"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                            {allData.slideShowMetaData.backgroundMusic[0]?.downloadUrl && (
                                                <audio
                                                    key={allData.slideShowMetaData.backgroundMusic[0]._id}
                                                    src={getAccessibleImageUrl(allData.slideShowMetaData.backgroundMusic[0].downloadUrl) || ''}
                                                    controls
                                                    className="w-full h-8"
                                                    style={{ height: '32px' }}
                                                >
                                                    Your browser does not support the audio element.
                                                </audio>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 p-3 rounded-lg text-center">
                                            <Music className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                            <p className="text-sm text-gray-500 mb-2">No background music added</p>
                                        </div>
                                    )}
                                    <button
                                        className="w-full text-blue-600 border-2 border-dashed border-blue-300  font-medium hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition"
                                        onClick={() => setOpen(true)}
                                    >
                                        {allData?.slideShowMetaData?.backgroundMusic?.length > 0 ? 'Change Background Music' : 'Select Background Music'}
                                    </button>
                                </div>
                            </div>
                        </div>
                        {/* Slide List */}
                        <div className="w-full">
                            <h4 className="text-lg font-semibold text-gray-700 mb-4">Slide Order</h4>
                            <div className="space-y-3">
                                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                    <SortableContext items={slideIds} strategy={verticalListSortingStrategy}>
                                        <div className="space-y-4">
                                            {editSlides.map((slide, index) => (
                                                <SortableSlideItem
                                                    key={slide._id}
                                                    slide={slide}
                                                    index={index}
                                                    editingTextIndex={editingTextIndex}
                                                    editTextValue={editTextValue}
                                                    setEditTextValue={setEditTextValue}
                                                    handleEditText={handleEditText}
                                                    handleSaveText={handleSaveText}
                                                    handleCancelEditText={handleCancelEditText}
                                                    deleteSlide={deleteSlide}
                                                />
                                            ))}
                                        </div>
                                    </SortableContext>
                                </DndContext>
                            </div>
                            <button
                                className="mt-4 w-full py-3 border-2 border-dashed border-blue-300 rounded-xl text-blue-600 font-medium hover:border-blue-400 hover:bg-blue-50 transition"
                                onClick={() => {
                                    if (editSlides.length >= 20) {
                                        toast.error('You can only add up to 20 slides');
                                        return;
                                    }
                                    setOpenGalleryDialog(true);
                                }}
                                aria-label="Add more slides"
                            >
                                <Plus className="w-5 h-5 inline mr-2" />
                                Add More Slides ({editSlides.length}/20)
                            </button>
                        </div>


                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-200 flex flex-wrap gap-4 items-center justify-between shrink-0">
                    <button
                        onClick={() => setShowDeleteDialog(true)}
                        className="text-red-600 font-medium hover:text-red-700 transition-colors"
                        aria-label="Delete slideshow"
                    >
                        Delete Slideshow
                    </button>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={onClose}
                            className="px-6 py-2.5 text-gray-600 cursor-pointer bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                            aria-label="Cancel edit slideshow"
                        >
                            Cancel
                        </button>
                        <button
                            className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-medium shadow-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading}
                            onClick={handleUpdate}
                            aria-label="Save slideshow changes"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>

            {/* AllMediaDialog for selecting background music */}
            <AllMediaDialog
                open={open}
                setOpen={setOpen}
                setSelectedMediaId={setSelectedBackground}
                allowedTabs={['audio']}
                forSlideshow={true}
            />
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

export default EditSlideshowModal;
