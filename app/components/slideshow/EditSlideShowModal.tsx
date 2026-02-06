import React, { useEffect, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd';
import { GripVertical, Trash2, X, Image, Play, FileText, Plus, Timer, Palette, Music, Edit2 } from 'lucide-react';
import AllMediaDialog from '../obituary/AllMediaDialog';
import { toast } from 'sonner'

interface MediaItem {
    _id: string;
    downloadUrl: string;
    title: string;
    fileType: 'image' | 'audio' | 'video' | 'text';
    fileName?: string;
    slideText?: string; // Optional text for image slides
}

interface DragEndResult {
    destination: { index: number } | null;
    source: { index: number };
    draggableId: string;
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

    useEffect(() => {
        if (!isOpen) {
            setEditingTextIndex(null);
            setEditTextValue('');
            setSelectedBackground(null);
        }
    }, [isOpen]);

    useEffect(() => {
        if (selectedBackground && typeof selectedBackground === 'object' && selectedBackground._id) {
            // AllMediaDialog passes a full media object when forSlideshow=true
            setAllData((prev: any) => ({
                ...prev,
                slideShowMetaData: {
                    ...prev.slideShowMetaData,
                    backgroundMusic: [selectedBackground]
                },
            }));
        }
    }, [selectedBackground, setAllData]);

    // Now it's safe to return early
    if (!isOpen) return null;


    const handleDragEnd = (result: DragEndResult) => {
        if (!result.destination) return;
        const items = Array.from(editSlides);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        setEditSlides(items);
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
        setSelectedBackground(null);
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
        if (editingTextIndex !== null && editingTextIndex < editSlides.length) {
            const updatedSlides = [...editSlides];
            updatedSlides[editingTextIndex] = {
                ...updatedSlides[editingTextIndex],
                slideText: editTextValue.trim() || undefined,
            };
            setEditSlides(updatedSlides);
        }
        setEditingTextIndex(null);
        setEditTextValue('');
    };

    const handleCancelEditText = () => {
        setEditingTextIndex(null);
        setEditTextValue('');
    };


    

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4">
            <div className="bg-white md:rounded-3xl rounded-[15px] shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col" role="dialog" aria-modal="true" aria-labelledby="edit-slideshow-title">
                <div className="md:p-6 p-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 id="edit-slideshow-title" className="text-2xl font-bold text-gray-800">Edit Slideshow</h3>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                        aria-label="Close edit modal"
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
                {/* main */}
                <div className="flex-1 overflow-y-auto md:p-6 p-4 overflow-x-hidden md:max-h-[calc(100vh-250px)] max-h-[calc(100vh-350px)]">
                    <div className="grid grid-cols-1 gap-6">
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
                                            className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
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
                                        value={allData?.slideShowMetaData?.transition || 'flip'}
                                        onChange={(e) =>
                                            setAllData((prev: any) => ({
                                                ...prev,
                                                slideShowMetaData: {
                                                    ...prev.slideShowMetaData,
                                                    transition: e.target.value
                                                },
                                            }))
                                        }
                                        className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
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
                                        className="flex-1 px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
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
                                                    controls
                                                    className="w-full h-8"
                                                    style={{ height: '32px' }}
                                                >
                                                    <source
                                                        src={allData.slideShowMetaData.backgroundMusic[0].downloadUrl}
                                                        type="audio/mpeg"
                                                    />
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
                                        className="w-full text-blue-600 border-2 border-dashed border-blue-300  font-medium hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-all"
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
                                <DragDropContext onDragEnd={handleDragEnd}>
                                    <Droppable droppableId="image-slides">
                                        {(provided) => (
                                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                                                {editSlides.map((slide, index) => (
                                                    <Draggable draggableId={slide._id} index={index} key={slide._id}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className={`md:flex items-center gap-3 bg-gray-50 p-4 rounded-xl border hover:shadow-md transition-all ${snapshot.isDragging ? 'border-blue-500' : 'border-gray-200'
                                                                    }`}
                                                            >
                                                                <div className="flex-shrink-0 relative md:w-20 md:h-16 h-32 bg-gradient-to-br from-blue-300 to-purple-400 rounded-lg flex items-center justify-center">
                                                                    <div className="absolute w-[25px] h-[25px] flex justify-center items-center top-1/2 left-0 transform -translate-x-1/2 -translate-y-1/2 bg-gray-300 rounded-full">
                                                                        <span className="text-sm px-1">{index + 1}</span>
                                                                    </div>
                                                                    {slide.fileType === 'image' && slide.downloadUrl ? (
                                                                        <img
                                                                            src={slide.downloadUrl}
                                                                            alt={slide.fileName || 'Slide'}
                                                                            className="w-full h-full object-cover rounded-lg"
                                                                        />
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
                                                                        <h5 className="font-medium text-gray-800">{slide.fileName || slide.title}</h5>
                                                                        <p className="text-sm text-gray-500">{slide.fileType}</p>
                                                                        {slide.fileType === 'image' && slide.slideText && (
                                                                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                                                                Text: {slide.slideText}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        {slide.fileType === 'image' && editingTextIndex !== index && (
                                                                            <button
                                                                                onClick={() => handleEditText(index)}
                                                                                className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center hover:bg-blue-100 transition-all"
                                                                                aria-label="Edit text"
                                                                            >
                                                                                <Edit2 className="w-4 h-4 text-blue-600" />
                                                                            </button>
                                                                        )}
                                                                        <div className="flex flex-col space-y-1">
                                                                            <GripVertical className="w-4 h-4 text-gray-600 cursor-pointer" />
                                                                        </div>
                                                                        <button
                                                                            onClick={() => {
                                                                                if (editingTextIndex !== null) {
                                                                                    if (editingTextIndex === index) {
                                                                                        setEditingTextIndex(null);
                                                                                        setEditTextValue('');
                                                                                    } else if (editingTextIndex > index) {
                                                                                        setEditingTextIndex(editingTextIndex - 1);
                                                                                    }
                                                                                }
                                                                                deleteSlide(index);
                                                                            }}
                                                                            className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center hover:bg-red-100 transition-all"
                                                                            aria-label="Delete slide"
                                                                        >
                                                                            <Trash2 className="w-4 h-4 text-red-600" />
                                                                        </button>
                                                                    </div>
                                                                    {slide.fileType === 'image' && editingTextIndex === index && (
                                                                        <div className="w-full mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                                Slide Text (Optional)
                                                                            </label>
                                                                            <textarea
                                                                                value={editTextValue}
                                                                                onChange={(e) => setEditTextValue(e.target.value)}
                                                                                maxLength={200}
                                                                                placeholder="Enter text to display with this image..."
                                                                                rows={3}
                                                                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none text-sm"
                                                                            />
                                                                            <p className="text-xs text-gray-400 text-right mt-1">{editTextValue.length}/200</p>
                                                                            <div className="flex justify-end gap-2 mt-2">
                                                                                <button
                                                                                    onClick={handleCancelEditText}
                                                                                    className="px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                                                                >
                                                                                    Cancel
                                                                                </button>
                                                                                <button
                                                                                    onClick={handleSaveText}
                                                                                    className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                                                                                >
                                                                                    Save
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            </div>
                            <button
                                className="mt-4 w-full py-3 border-2 border-dashed border-blue-300 rounded-xl text-blue-600 font-medium hover:border-blue-400 hover:bg-blue-50 transition-all"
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
                <div className="p-6 border-t border-gray-200 flex flex-wrap gap-4 items-center justify-between">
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
                            className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-medium shadow-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
};

export default EditSlideshowModal;
