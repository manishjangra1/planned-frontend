'use client';

import { usePageAccess } from '@/app/hooks/usePageAccess';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, User, Calendar, Palette, Loader2, X, ArrowRight, Check } from 'lucide-react';
import Image from 'next/image';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import DebugHelper from './debug-helper';
import { useSearchParams, useRouter } from 'next/navigation';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES, DEFAULT_TEMPLATE, TrifoldTemplateCategory } from '@/app/components/obituary/templates/trifoldTemplates';
import TrifoldTemplateRenderer, { getPatternBackground } from '@/app/components/obituary/templates/TrifoldTemplateRenderer';

type TrifoldRendererProps = React.ComponentProps<typeof TrifoldTemplateRenderer>;

// Define the exact structure of your trifoldData matching the template
interface TrifoldData {
    template?: TrifoldTemplateType; // Template selection
    page1: {
        section1: {
            // Back Cover (Outside Left Panel) - Final Resting Place & Reception Details
            intermentTitle: string;
            intermentLocationName: string;
            intermentAddress: string;
            receptionDetails: string;
            finalMessage: string;
        };
        section2: {
            // Order of Service (Inside Left Panel)
            heading: string;
            date: string;
            visitation: string;
            service: string;
            location: string;
            eventList: { label: string; description: string }[];
            // Family Acknowledgments (Inside Right Panel)
            survivedBy: string;
            precededBy: string;
            acknowledgement: string;
            pallbearers: string[];
        };
        section3: {
            // Front Cover (Outside Right Panel)
            name: string;
            bibleVerse: string;
            bibleVerseReference: string;
            bgImg: string;
            DOB: string;
            DOD: string;
        };
    };
    page2: {
        section1: {
            // Life Story / Obituary (Inside Center Panel)
            heading: string;
            description: string;
            bgImg1: string;
            bgImg2: string;
        };
        section2: {
            // Family Acknowledgments (Inside Right Panel)
            heading: string;
            description: string;
            bgImg: string;
        };
        section3: {
            // Poem / Scripture (Outside Center Panel - Back Middle)
            title: string;
            content: string;
            author: string;
        };
    };
}

// Define maximum character limits
const MAX_HEADING_LENGTH = 50;
const MAX_DESCRIPTION_LENGTH = 800;
const MAX_NAME_LENGTH = 50;
const MAX_BIBLE_VERSE_LENGTH = 300;
const MAX_BIBLE_REFERENCE_LENGTH = 50;
const MAX_INTERMENT_TITLE_LENGTH = 50;
const MAX_INTERMENT_LOCATION_LENGTH = 100;
const MAX_INTERMENT_ADDRESS_LENGTH = 200;
const MAX_RECEPTION_DETAILS_LENGTH = 200;
const MAX_FINAL_MESSAGE_LENGTH = 200;
const MAX_POEM_TITLE_LENGTH = 50;
const MAX_POEM_CONTENT_LENGTH = 1000;
const MAX_POEM_AUTHOR_LENGTH = 100;

// Determine counter color
const getCounterColor = (count: number, maxLength: number) => {
    if (count < maxLength * 0.5) return 'text-green-500';
    if (count < maxLength * 0.8) return 'text-yellow-500';
    if (count < maxLength) return 'text-orange-500';
    return 'text-red-600 font-bold animate-pulse';
};

const TrifoldObituaryPage = () => {
    usePageAccess(); // This will handle the access check and redirect
    const router = useRouter();
    const searchParams = useSearchParams();
    const editingUserId = searchParams.get('userId'); // Get userId from query params for trustee editing

    const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
    const [currentImageField, setCurrentImageField] = useState<string>('');
    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<TrifoldTemplateType>(DEFAULT_TEMPLATE);
    const [templateCategory, setTemplateCategory] = useState<TrifoldTemplateCategory>('design');
    // Initialize with empty data for new users instead of demo data
    const [trifoldData, setTrifoldData] = useState<TrifoldData>({
        template: DEFAULT_TEMPLATE,
        page1: {
            section1: { 
                intermentTitle: 'Final Resting Place',
                intermentLocationName: '',
                intermentAddress: '',
                receptionDetails: '',
                finalMessage: ''
            },
            section2: { 
                heading: 'Order of Service', 
                date: '', 
                visitation: '', 
                service: '', 
                location: '', 
                eventList: [
                    { label: '', description: '' }
                ], 
                pallbearers: [],
                survivedBy: '',
                precededBy: '',
                acknowledgement: ''
            },
            section3: { 
                name: '', 
                bibleVerse: '',
                bibleVerseReference: '',
                bgImg: '', 
                DOB: '', 
                DOD: '' 
            },
        },
        page2: {
            section1: { 
                heading: 'Obituary', 
                description: '',
                bgImg1: '', 
                bgImg2: ''
            },
            section2: { 
                heading: 'Acknowledgments',
                description: '',
                bgImg: ''
            },
            section3: { 
                title: 'A Life Well Lived',
                content: '',
                author: ''
            },
        },
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isTemplateSaving, setIsTemplateSaving] = useState(false);
    const [previewView, setPreviewView] = useState<'both' | 'outside' | 'inside'>('both');
    const [activePanel, setActivePanel] = useState<'editor' | 'preview'>('editor');

    const previewTemplate = useMemo<TrifoldTemplateType>(() => {
        return selectedTemplate || trifoldData.template || DEFAULT_TEMPLATE;
    }, [selectedTemplate, trifoldData.template]);

    const previewContent = useMemo<TrifoldRendererProps['content']>(() => ({
        page1: {
            section1: {
                intermentTitle: trifoldData.page1?.section1?.intermentTitle || '',
                intermentLocationName: trifoldData.page1?.section1?.intermentLocationName || '',
                intermentAddress: trifoldData.page1?.section1?.intermentAddress || '',
                receptionDetails: trifoldData.page1?.section1?.receptionDetails || '',
                finalMessage: trifoldData.page1?.section1?.finalMessage || '',
            },
            section2: {
                heading: trifoldData.page1?.section2?.heading || '',
                date: trifoldData.page1?.section2?.date || '',
                visitation: trifoldData.page1?.section2?.visitation || '',
                service: trifoldData.page1?.section2?.service || '',
                location: trifoldData.page1?.section2?.location || '',
                eventList: (trifoldData.page1?.section2?.eventList && trifoldData.page1.section2.eventList.length > 0)
                    ? trifoldData.page1.section2.eventList
                    : [{ label: '', description: '' }],
                pallbearers: trifoldData.page1?.section2?.pallbearers || [],
                survivedBy: trifoldData.page1?.section2?.survivedBy || '',
                precededBy: trifoldData.page1?.section2?.precededBy || '',
                acknowledgement: trifoldData.page1?.section2?.acknowledgement || '',
            },
            section3: {
                name: trifoldData.page1?.section3?.name || '',
                bibleVerse: trifoldData.page1?.section3?.bibleVerse || '',
                bibleVerseReference: trifoldData.page1?.section3?.bibleVerseReference || '',
                bgImg: trifoldData.page1?.section3?.bgImg || '',
                DOB: trifoldData.page1?.section3?.DOB || '',
                DOD: trifoldData.page1?.section3?.DOD || '',
            },
        },
        page2: {
            section1: {
                heading: trifoldData.page2?.section1?.heading || '',
                description: trifoldData.page2?.section1?.description || '',
                bgImg1: trifoldData.page2?.section1?.bgImg1 || '',
                bgImg2: trifoldData.page2?.section1?.bgImg2 || '',
            },
            section2: {
                heading: trifoldData.page2?.section2?.heading || '',
                description: trifoldData.page2?.section2?.description || '',
                bgImg: trifoldData.page2?.section2?.bgImg || '',
            },
            section3: {
                title: trifoldData.page2?.section3?.title || '',
                content: trifoldData.page2?.section3?.content || '',
                author: trifoldData.page2?.section3?.author || '',
            },
        },
    }), [trifoldData]);

    const getObituaryIdFromResponse = useCallback((response: any): string | null => {
        return response?.data?.data?.obituary?._id
            || response?.data?.obituary?._id
            || response?.data?.data?._id
            || response?.data?._id
            || null;
    }, []);
    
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
                trifoldData.page1.section3.bgImg,
                trifoldData.page2.section1.bgImg1,
                trifoldData.page2.section1.bgImg2,
                trifoldData.page2.section2.bgImg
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
                    const newId = getObituaryIdFromResponse(response);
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
                    // Ensure acknowledgement and precededBy fields exist when loading data
                    if (!loadedData.page1?.section2?.acknowledgement) {
                        loadedData.page1.section2.acknowledgement = '';
                    }
                    if (!loadedData.page1?.section2?.precededBy) {
                        loadedData.page1.section2.precededBy = '';
                    }
                    // Remove old tagline field
                    delete loadedData.page1.section2.tagline;
                    // Ensure Back Cover section fields exist when loading data
                    if (!loadedData.page1?.section1) {
                        loadedData.page1.section1 = {};
                    }
                    // Migrate old INTERMENT fields if they exist
                    if (!loadedData.page1.section1.intermentTitle) {
                        loadedData.page1.section1.intermentTitle = loadedData.page1.section1.intermentTitle || 'Final Resting Place';
                    }
                    if (!loadedData.page1.section1.intermentLocationName) {
                        loadedData.page1.section1.intermentLocationName = loadedData.page1.section1.intermentVenue || '';
                    }
                    if (!loadedData.page1.section1.intermentAddress) {
                        loadedData.page1.section1.intermentAddress = '';
                    }
                    if (!loadedData.page1.section1.receptionDetails) {
                        loadedData.page1.section1.receptionDetails = loadedData.page1.section1.intermentDate || '';
                    }
                    if (!loadedData.page1.section1.finalMessage) {
                        loadedData.page1.section1.finalMessage = '';
                    }
                    // Remove old fields
                    delete loadedData.page1.section1.bgImg;
                    delete loadedData.page1.section1.tagQuote;
                    delete loadedData.page1.section1.intermentTribute;
                    delete loadedData.page1.section1.intermentQuote;
                    delete loadedData.page1.section1.intermentQuoteAuthor;
                    delete loadedData.page1.section1.intermentVenue;
                    delete loadedData.page1.section1.intermentDate;
                    // Ensure page2.section2 has proper structure (Family Acknowledgments)
                    if (!loadedData.page2?.section2) {
                        loadedData.page2.section2 = {};
                    }
                    if (!loadedData.page2.section2.heading) {
                        loadedData.page2.section2.heading = 'Acknowledgments';
                    }
                    if (!loadedData.page2.section2.description) {
                        loadedData.page2.section2.description = '';
                    }
                    if (!loadedData.page2.section2.bgImg) {
                        loadedData.page2.section2.bgImg = '';
                    }
                    // Ensure page2.section3 has proper structure (Poem/Scripture)
                    if (!loadedData.page2?.section3) {
                        loadedData.page2.section3 = {};
                    }
                    if (!loadedData.page2.section3.title) {
                        loadedData.page2.section3.title = 'A Life Well Lived';
                    }
                    if (!loadedData.page2.section3.content) {
                        loadedData.page2.section3.content = '';
                    }
                    if (!loadedData.page2.section3.author) {
                        loadedData.page2.section3.author = '';
                    }
                    // Remove old description field from section3
                    delete loadedData.page2.section3.description;
                    // Ensure page1.section3 has proper structure (Front Cover)
                    if (!loadedData.page1?.section3) {
                        loadedData.page1.section3 = {};
                    }
                    if (!loadedData.page1.section3.name) {
                        loadedData.page1.section3.name = '';
                    }
                    if (!loadedData.page1.section3.bibleVerse) {
                        loadedData.page1.section3.bibleVerse = '';
                    }
                    if (!loadedData.page1.section3.bibleVerseReference) {
                        loadedData.page1.section3.bibleVerseReference = '';
                    }
                    if (!loadedData.page1.section3.bgImg) {
                        loadedData.page1.section3.bgImg = '';
                    }
                    if (!loadedData.page1.section3.DOB) {
                        loadedData.page1.section3.DOB = '';
                    }
                    if (!loadedData.page1.section3.DOD) {
                        loadedData.page1.section3.DOD = '';
                    }
                    // Remove old description field
                    delete loadedData.page1.section3.description;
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

    // Handle template from URL params (from selection page or edit page)
    useEffect(() => {
        const templateParam = searchParams.get('template');
        if (templateParam && Object.keys(TRIFOLD_TEMPLATES).includes(templateParam)) {
            const template = templateParam as TrifoldTemplateType;
            setSelectedTemplate(template);
            setTrifoldData(prev => ({
                ...prev,
                template: template
            }));
        } else if (!templateParam && !obituaryId) {
            // If no template in URL and no existing obituary, use default template
            // Don't redirect to template selection - allow direct access to trifold page
            setSelectedTemplate(DEFAULT_TEMPLATE);
            setTrifoldData(prev => ({
                ...prev,
                template: DEFAULT_TEMPLATE
            }));
        }
    }, [searchParams, obituaryId]);

    useEffect(() => {
        fetchData();
    }, []);

    const persistTemplateSelection = useCallback(async (updatedContent: TrifoldData, templateId: TrifoldTemplateType) => {
        setIsTemplateSaving(true);
        const payload = {
            type: 'trifold',
            content: {
                ...updatedContent,
                template: templateId,
            },
        };

        try {
            let response;

            if (editingUserId) {
                response = obituaryId
                    ? await appServiceInstance.updateObituaryByTrustee(editingUserId, obituaryId, payload)
                    : await appServiceInstance.createObituaryByTrustee(editingUserId, payload);
            } else {
                response = obituaryId
                    ? await appServiceInstance.updateObituary(obituaryId, payload)
                    : await appServiceInstance.createObituary(payload);
            }

            if (response?.status === 200 || response?.status === 201) {
                if (!obituaryId) {
                    const newId = getObituaryIdFromResponse(response);
                    if (newId) {
                        setObituaryId(newId);
                    }
                }
                toast.success('Template updated automatically', { id: 'template-update' });
                return true;
            }

            toast.error(response?.data?.message || 'Failed to update template', { id: 'template-update' });
            return false;
        } catch (err: any) {
            if (err?.response?.status === 401) {
                toast.error('Session expired. Please login again.', { id: 'template-update' });
            } else if (err?.response?.status === 403) {
                toast.error('You do not have permission to perform this action.', { id: 'template-update' });
            } else {
                toast.error(err?.response?.data?.message || err?.message || 'Failed to update template', { id: 'template-update' });
            }
            return false;
        } finally {
            setIsTemplateSaving(false);
        }
    }, [editingUserId, obituaryId, getObituaryIdFromResponse]);

    const handleTemplateSelection = useCallback(async (templateId: TrifoldTemplateType) => {
        if (isTemplateSaving) {
            return;
        }

        const previousTemplateId = selectedTemplate;
        const updatedContent: TrifoldData = {
            ...trifoldData,
            template: templateId,
        };

        setSelectedTemplate(templateId);
        setTrifoldData(updatedContent);

        const success = await persistTemplateSelection(updatedContent, templateId);

        if (!success && obituaryId && previousTemplateId !== templateId) {
            setSelectedTemplate(previousTemplateId);
            setTrifoldData((prev) => ({
                ...prev,
                template: previousTemplateId,
            }));
        }
    }, [isTemplateSaving, selectedTemplate, trifoldData, persistTemplateSelection, obituaryId]);

    const previewOptions = useMemo(() => ([
        { id: 'both' as const, label: 'All Panels' },
        { id: 'outside' as const, label: 'Outside' },
        { id: 'inside' as const, label: 'Inside' },
    ]), []);

    const activeTemplateDetails = useMemo(() => TRIFOLD_TEMPLATES[previewTemplate], [previewTemplate]);

    const PREVIEW_BASE_WIDTH = 1100;
    const [viewportWidth, setViewportWidth] = useState<number>(
        typeof window !== 'undefined' ? window.innerWidth : PREVIEW_BASE_WIDTH
    );

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleResize = () => {
            setViewportWidth(window.innerWidth);
        };

        handleResize();
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const previewScale = useMemo(() => {
        // Account for modal padding (px-4 = 16px each side = 32px), modal content padding (p-3 sm:p-4 = 12-16px each side = 24-32px), and some margin
        const modalPadding = 32; // outer padding
        const contentPadding = 32; // inner padding
        const extraMargin = 48; // extra space for safety
        const totalGutter = modalPadding + contentPadding + extraMargin;
        const availableWidth = Math.max(viewportWidth - totalGutter, 320);
        const ratio = availableWidth / PREVIEW_BASE_WIDTH;
        const minScale = 0.7;
        const maxScale = 0.8;
        // Ensure the scaled width fits within available space
        const calculatedScale = Math.max(minScale, Math.min(maxScale, ratio));
        // Double-check: if scaled width still exceeds available width, scale down further
        const scaledWidth = PREVIEW_BASE_WIDTH * calculatedScale;
        if (scaledWidth > availableWidth) {
            return Math.max(minScale, availableWidth / PREVIEW_BASE_WIDTH);
        }
        return calculatedScale;
    }, [viewportWidth, PREVIEW_BASE_WIDTH]);

    const previewScaleStyle = useMemo<React.CSSProperties>(() => {
        const scaledWidth = PREVIEW_BASE_WIDTH * previewScale;
        const style: React.CSSProperties = {
            width: `${scaledWidth}px`,
            maxWidth: '100%',
        };

        return style;
    }, [PREVIEW_BASE_WIDTH, previewScale]);

    const closePreview = useCallback(() => {
        setActivePanel('editor');
    }, []);

    useEffect(() => {
        if (activePanel !== 'preview') {
            if (typeof document !== 'undefined') {
                document.body.style.overflow = '';
            }
            return;
        }

        if (typeof document !== 'undefined') {
            document.body.style.overflow = 'hidden';
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closePreview();
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            if (typeof window !== 'undefined') {
                window.removeEventListener('keydown', handleKeyDown);
            }
            if (typeof document !== 'undefined') {
                document.body.style.overflow = '';
            }
        };
    }, [activePanel, closePreview]);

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
        if (path.includes('name') && value.length > MAX_NAME_LENGTH) return;
        if (path.includes('bibleVerse') && value.length > MAX_BIBLE_VERSE_LENGTH) return;
        if (path.includes('bibleVerseReference') && value.length > MAX_BIBLE_REFERENCE_LENGTH) return;
        if (path.includes('intermentTitle') && value.length > MAX_INTERMENT_TITLE_LENGTH) return;
        if (path.includes('intermentLocationName') && value.length > MAX_INTERMENT_LOCATION_LENGTH) return;
        if (path.includes('intermentAddress') && value.length > MAX_INTERMENT_ADDRESS_LENGTH) return;
        if (path.includes('receptionDetails') && value.length > MAX_RECEPTION_DETAILS_LENGTH) return;
        if (path.includes('finalMessage') && value.length > MAX_FINAL_MESSAGE_LENGTH) return;
        if (path.includes('poemTitle') && value.length > MAX_POEM_TITLE_LENGTH) return;
        if (path.includes('poemContent') && value.length > MAX_POEM_CONTENT_LENGTH) return;
        if (path.includes('poemAuthor') && value.length > MAX_POEM_AUTHOR_LENGTH) return;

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
        <div className="flex flex-col gap-6">
            <div className="bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl md:rounded-3xl p-3 sm:p-4 md:p-6 border border-blue-100">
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

                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 sm:p-6 rounded-lg shadow-md border border-purple-100">
                    <div className="flex items-center gap-2 mb-4">
                        <Palette className="w-5 h-5 text-purple-600" />
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Choose Template</h2>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">Select a template for your trifold obituary. The content will remain the same, only the visual design will change.</p>
                    
                    {/* Template Category Tabs */}
                    <div className="mb-4 flex justify-center">
                        <div className="inline-flex bg-white/80 border border-purple-200 rounded-full p-1 shadow-sm">
                            <button
                                type="button"
                                onClick={() => setTemplateCategory('design')}
                                className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                                    templateCategory === 'design'
                                        ? 'bg-purple-600 text-white shadow-md'
                                        : 'text-gray-600 hover:text-purple-700 hover:bg-purple-50'
                                }`}
                            >
                                Design Templates
                            </button>
                            <button
                                type="button"
                                onClick={() => setTemplateCategory('graphics')}
                                className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                                    templateCategory === 'graphics'
                                        ? 'bg-purple-600 text-white shadow-md'
                                        : 'text-gray-600 hover:text-purple-700 hover:bg-purple-50'
                                }`}
                            >
                                Graphics Templates
                            </button>
                        </div>
                    </div>

                    {/* Template Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                        {Object.values(TRIFOLD_TEMPLATES)
                            .filter((template) => template.category === templateCategory)
                            .map((template) => (
                                <button
                                    key={template.id}
                                    type="button"
                                    onClick={() => handleTemplateSelection(template.id)}
                                    disabled={isTemplateSaving}
                                    className={`relative p-3 sm:p-4 rounded-lg border-2 transition-all duration-200 ${
                                        selectedTemplate === template.id
                                            ? 'border-purple-600 bg-white shadow-lg scale-105'
                                            : 'border-gray-200 bg-white hover:border-purple-300 hover:shadow-md'
                                    }`}
                                >
                                    {isTemplateSaving && selectedTemplate === template.id && (
                                        <span className="absolute top-2 right-2 text-purple-600">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        </span>
                                    )}
                                    <div
                                        className="w-full h-16 sm:h-20 rounded mb-2 flex items-center justify-center text-white font-semibold text-xs sm:text-sm relative overflow-hidden"
                                        style={{
                                            background: `linear-gradient(135deg, ${template.colorScheme.primary} 0%, ${template.colorScheme.secondary} 100%)`,
                                        }}
                                    >
                                        {template.pattern && (
                                            <div 
                                                className="absolute inset-0 opacity-20"
                                                style={{
                                                    backgroundImage: getPatternBackground(template.pattern.type, template.pattern.style),
                                                    backgroundSize: 'cover',
                                                    backgroundPosition: 'center',
                                                    backgroundRepeat: 'repeat',
                                                }}
                                            />
                                        )}
                                        <span className="relative z-10">{template.name}</span>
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

                    {/* Continue Editing Button - Appears after template selection */}
                    {selectedTemplate && (
                        <div className="mt-6 p-4 sm:p-6 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg sm:rounded-xl shadow-lg border border-blue-700">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-3 text-white">
                                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                        <Check className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-base sm:text-lg">
                                            Template Selected: {TRIFOLD_TEMPLATES[selectedTemplate]?.name || 'Template'}
                                        </p>
                                        <p className="text-sm text-blue-100">
                                            Ready to start editing your obituary sections
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const params = new URLSearchParams();
                                        if (editingUserId) {
                                            params.set('userId', editingUserId);
                                        }
                                        params.set('template', selectedTemplate);
                                        router.push(`/obituary/trifold/edit?${params.toString()}`);
                                    }}
                                    className="flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-lg font-bold hover:bg-blue-50 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105 whitespace-nowrap w-full sm:w-auto justify-center"
                                >
                                    Continue Editing
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                <div className="mt-4 flex justify-center">
                    <div className="inline-flex bg-blue-50/60 border border-blue-100 rounded-full p-1">
                        <button
                            type="button"
                            onClick={closePreview}
                            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
                                activePanel === 'editor'
                                    ? 'bg-white shadow-md text-blue-700'
                                    : 'text-gray-600 hover:text-blue-700'
                            }`}
                        >
                            Editor
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setActivePanel('preview');
                            }}
                            className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
                                activePanel === 'preview'
                                    ? 'bg-white shadow-md text-blue-700'
                                    : 'text-gray-600 hover:text-blue-700'
                            }`}
                        >
                            Preview
                        </button>
                    </div>
                </div>
            </div>

            {activePanel === 'editor' && (
                <div className="bg-white/90 backdrop-blur-sm rounded-lg sm:rounded-xl md:rounded-3xl p-3 sm:p-4 md:p-6 border border-blue-100 transition-all duration-200" data-editor-section>
                    <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 1 - Section 1: Back Cover - Final Resting Place & Reception</h2>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                            <div className="space-y-2">
                                <InputWithLabel
                                    label="Title"
                                    type="text"
                                    value={trifoldData.page1?.section1?.intermentTitle || ''}
                                    onChange={(e) => handleInputChange(e, 'page1.section1.intermentTitle')}
                                    placeholder="Final Resting Place"
                                />
                                <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section1?.intermentTitle || '').length, MAX_INTERMENT_TITLE_LENGTH)}`}>
                                    {(trifoldData.page1?.section1?.intermentTitle || '').length}/{MAX_INTERMENT_TITLE_LENGTH} characters
                                </p>
                            </div>
                            <div className="space-y-2">
                                <InputWithLabel
                                    label="Location Name"
                                    type="text"
                                    value={trifoldData.page1?.section1?.intermentLocationName || ''}
                                    onChange={(e) => handleInputChange(e, 'page1.section1.intermentLocationName')}
                                    placeholder="e.g., Greenwood Memorial Park"
                                />
                                <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section1?.intermentLocationName || '').length, MAX_INTERMENT_LOCATION_LENGTH)}`}>
                                    {(trifoldData.page1?.section1?.intermentLocationName || '').length}/{MAX_INTERMENT_LOCATION_LENGTH} characters
                                </p>
                            </div>
                            <div className="space-y-2 col-span-full">
                                <InputWithLabel
                                    label="Full Address"
                                    type="text"
                                    value={trifoldData.page1?.section1?.intermentAddress || ''}
                                    onChange={(e) => handleInputChange(e, 'page1.section1.intermentAddress')}
                                    placeholder="e.g., Dallas, Texas"
                                />
                                <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section1?.intermentAddress || '').length, MAX_INTERMENT_ADDRESS_LENGTH)}`}>
                                    {(trifoldData.page1?.section1?.intermentAddress || '').length}/{MAX_INTERMENT_ADDRESS_LENGTH} characters
                                </p>
                            </div>
                            <div className="space-y-2 col-span-full">
                                <label className="text-sm font-semibold text-gray-700">Reception Details</label>
                                <textarea
                                    value={trifoldData.page1?.section1?.receptionDetails || ''}
                                    onChange={(e) => handleInputChange(e, 'page1.section1.receptionDetails')}
                                    placeholder="e.g., Repast: Immediately following the service at Grace Fellowship Hall"
                                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                    rows={3}
                                />
                                <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section1?.receptionDetails || '').length, MAX_RECEPTION_DETAILS_LENGTH)}`}>
                                    {(trifoldData.page1?.section1?.receptionDetails || '').length}/{MAX_RECEPTION_DETAILS_LENGTH} characters
                                </p>
                            </div>
                            <div className="space-y-2 col-span-full">
                                <label className="text-sm font-semibold text-gray-700">Final Message or Prayer</label>
                                <textarea
                                    value={trifoldData.page1?.section1?.finalMessage || ''}
                                    onChange={(e) => handleInputChange(e, 'page1.section1.finalMessage')}
                                    placeholder='e.g., "Well done, good and faithful servant." — Matthew 25:23'
                                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                    rows={3}
                                />
                                <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section1?.finalMessage || '').length, MAX_FINAL_MESSAGE_LENGTH)}`}>
                                    {(trifoldData.page1?.section1?.finalMessage || '').length}/{MAX_FINAL_MESSAGE_LENGTH} characters
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 1 - Section 2: Order of Service (Inside Left Panel)</h2>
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

                <div className="mt-4 sm:mt-6">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-3">Family Information (for Inside Right Panel)</h3>
                    <div className="space-y-3 sm:space-y-4">
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Survived By</label>
                            <textarea
                                value={trifoldData.page1.section2.survivedBy || ''}
                                onChange={(e) => handleInputChange(e, 'page1.section2.survivedBy')}
                                placeholder="e.g., Her husband James Johnson, children Rebecca, David, and Paul, and six beloved grandchildren."
                                className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                rows={3}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Preceded in Death By</label>
                            <textarea
                                value={trifoldData.page1.section2.precededBy || ''}
                                onChange={(e) => handleInputChange(e, 'page1.section2.precededBy')}
                                placeholder="Enter names of those who preceded in death"
                                className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                rows={2}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 block">Acknowledgments</label>
                            <textarea
                                value={trifoldData.page1?.section2?.acknowledgement || ''}
                                onChange={(e) => handleInputChange(e, 'page1.section2.acknowledgement')}
                                placeholder="e.g., The family of Mary Elizabeth Johnson wishes to express our sincere appreciation for your prayers, comforting words, and presence during this time."
                                className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                rows={3}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 1 - Section 3: Front Cover</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                            <User className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            <span className='text-sm sm:text-base'>Deceased&apos;s Name</span>
                        </label>
                        <div className='w-full'>
                            <InputWithLabel
                                type="text"
                                value={trifoldData.page1?.section3?.name || ''}
                                onChange={(e) => handleInputChange(e, 'page1.section3.name')}
                                placeholder="Enter Deceased's Name"
                                className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-blue-200 rounded-lg sm:rounded-xl focus:outline-none transition-all duration-200 placeholder-gray-400 text-sm sm:text-base"
                            />
                            <p className={`text-right text-xs ${getCounterColor(trifoldData.page1.section3.name.length, MAX_NAME_LENGTH)}`}>
                                {trifoldData.page1.section3.name.length}/{MAX_NAME_LENGTH} characters
                            </p>
                        </div>
                    </div>
                    <div className='w-full space-y-2'>
                        <label className="text-sm font-semibold text-gray-700">Bible Verse or Quote</label>
                        <textarea
                            value={trifoldData.page1?.section3?.bibleVerse || ''}
                            onChange={(e) => handleInputChange(e, 'page1.section3.bibleVerse')}
                            placeholder='e.g., "I am the resurrection and the life. He who believes in Me, though he may die, he shall live."'
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                            rows={3}
                        />
                        <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section3?.bibleVerse || '').length, MAX_BIBLE_VERSE_LENGTH)}`}>
                            {(trifoldData.page1?.section3?.bibleVerse || '').length}/{MAX_BIBLE_VERSE_LENGTH} characters
                        </p>
                    </div>
                    <div className='w-full space-y-2'>
                        <InputWithLabel
                            label="Bible Verse Reference"
                            type="text"
                            value={trifoldData.page1?.section3?.bibleVerseReference || ''}
                            onChange={(e) => handleInputChange(e, 'page1.section3.bibleVerseReference')}
                            placeholder="e.g., John 11:25"
                        />
                        <p className={`text-right text-xs ${getCounterColor((trifoldData.page1?.section3?.bibleVerseReference || '').length, MAX_BIBLE_REFERENCE_LENGTH)}`}>
                            {(trifoldData.page1?.section3?.bibleVerseReference || '').length}/{MAX_BIBLE_REFERENCE_LENGTH} characters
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

            {/* Page 2 Sections - Inside Panels */}
            <div className="bg-blue-50/40 p-3 sm:p-4 rounded-lg shadow-md mb-3 sm:mb-4 md:mb-6 border border-blue-100">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 2 - Section 1: Obituary / Life Story (Inside Center Panel)</h2>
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
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 2 - Section 2: Family Acknowledgments (Inside Right Panel)</h2>
                <div className='!space-y-3'>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Heading"
                            type="text"
                            value={trifoldData.page2?.section2?.heading || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section2.heading')}
                            placeholder="Celebrating a Beautiful Life"
                        />
                        <p className={`text-right text-xs ${getCounterColor(trifoldData.page2.section2.heading.length, MAX_HEADING_LENGTH)}`}>
                            {trifoldData.page2.section2.heading.length}/{MAX_HEADING_LENGTH} characters
                        </p>
                    </div>
                    <div className='w-full'>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">Description</label>
                        <textarea
                            value={trifoldData.page2?.section2?.description || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section2.description')}
                            placeholder="Enter a beautiful description about the deceased's life"
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                            rows={4}
                        />
                        <p className={`text-right text-xs mt-1 ${getCounterColor((trifoldData.page2?.section2?.description || '').length, MAX_DESCRIPTION_LENGTH)}`}>
                            {(trifoldData.page2?.section2?.description || '').length}/{MAX_DESCRIPTION_LENGTH} characters
                        </p>
                    </div>
                </div>
                <div className="space-y-2 col-span-full mb-4 mt-3">
                    <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                        <span className='text-sm sm:text-base'>Photo (Page 2 - Section 2)</span>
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
                                <Image
                                    src={trifoldData.page2.section2.bgImg}
                                    alt="Selected Photo"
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
                <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3 sm:mb-4">Page 2 - Section 3: Poem / Scripture (Outside Center Panel - Back Middle)</h2>
                <div className='space-y-3 sm:space-y-4'>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Title"
                            type="text"
                            value={trifoldData.page2?.section3?.title || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section3.title')}
                            placeholder="e.g., A Life Well Lived"
                        />
                        <p className={`text-right text-xs ${getCounterColor((trifoldData.page2?.section3?.title || '').length, MAX_POEM_TITLE_LENGTH)}`}>
                            {(trifoldData.page2?.section3?.title || '').length}/{MAX_POEM_TITLE_LENGTH} characters
                        </p>
                    </div>
                    <div className='w-full'>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">Poem or Scripture Content</label>
                        <textarea
                            value={trifoldData.page2?.section3?.content || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section3.content')}
                            placeholder="Enter the full poem, scripture passage, or hymn lyrics"
                            className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-blue-50/40 border border-gray-300 rounded-lg sm:rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                            rows={8}
                        />
                        <p className={`text-right text-xs mt-1 ${getCounterColor((trifoldData.page2?.section3?.content || '').length, MAX_POEM_CONTENT_LENGTH)}`}>
                            {(trifoldData.page2?.section3?.content || '').length}/{MAX_POEM_CONTENT_LENGTH} characters
                        </p>
                    </div>
                    <div className='w-full'>
                        <InputWithLabel
                            label="Author (Optional)"
                            type="text"
                            value={trifoldData.page2?.section3?.author || ''}
                            onChange={(e) => handleInputChange(e, 'page2.section3.author')}
                            placeholder="e.g., Author name or Bible reference"
                        />
                        <p className={`text-right text-xs ${getCounterColor((trifoldData.page2?.section3?.author || '').length, MAX_POEM_AUTHOR_LENGTH)}`}>
                            {(trifoldData.page2?.section3?.author || '').length}/{MAX_POEM_AUTHOR_LENGTH} characters
                        </p>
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
            )}

            {activePanel === 'preview' && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-6">
                    <div
                        className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm"
                        onClick={closePreview}
                    />
                    <div className="relative w-full max-w-7xl">
                        <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 overflow-hidden">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 border-b border-blue-100">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Live Preview</h3>
                                    <p className="text-sm text-gray-500">Template: {activeTemplateDetails?.name}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex flex-wrap items-center gap-2 bg-blue-50/80 p-1 rounded-full">
                                        {previewOptions.map((option) => (
                                            <button
                                                key={option.id}
                                                type="button"
                                                onClick={() => setPreviewView(option.id)}
                                                className={`px-3 py-1 text-xs sm:text-sm rounded-full transition-all duration-200 ${
                                                    previewView === option.id
                                                        ? 'bg-white shadow-md border border-purple-200 text-purple-700'
                                                        : 'text-gray-600 hover:text-purple-600'
                                                }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={closePreview}
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-white text-gray-600 hover:text-blue-700 hover:border-blue-200 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            {isTemplateSaving && (
                                <div className="px-4 py-2 text-xs font-medium text-purple-600 bg-purple-50/60 border-b border-purple-100 flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>Saving template...</span>
                                </div>
                            )}
                            <div className="bg-blue-50/60 p-3 sm:p-4 max-h-[70vh] overflow-y-auto overflow-x-auto">
                                {isLoading ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-blue-600">
                                        <Loader2 className="w-8 h-8 animate-spin" />
                                        <p className="mt-3 text-sm font-medium">Loading preview...</p>
                                    </div>
                                ) : (
                                    <div className="flex justify-center items-start w-full">
                                        <div style={previewScaleStyle} className="flex-shrink-0 scale-95 -ml-[150px]">
                                            <TrifoldTemplateRenderer
                                                template={previewTemplate}
                                                content={previewContent}
                                                type="trifold"
                                                showPage={previewView}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end gap-2 p-4 border-t border-blue-100 bg-white">
                                <button
                                    type="button"
                                    onClick={closePreview}
                                    className="inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                                >
                                    Back to Editor
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrifoldObituaryPage;
