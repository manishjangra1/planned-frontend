'use client';

import { usePageAccess } from '@/app/hooks/usePageAccess';
import SimpleImageSelector from '@/app/components/obituary/SimpleImageSelector';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, Palette, Loader2, ArrowLeft, Check, X, User, Calendar, Save, Eye, GripVertical, Info, RotateCcw, AlertTriangle } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { toast } from 'sonner';
import { useSearchParams, useRouter } from 'next/navigation';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES, DEFAULT_TEMPLATE, TrifoldTemplateCategory, TrifoldTemplateConfig } from '@/app/components/obituary/templates/trifoldTemplates';
import { getPatternBackground } from '@/app/components/obituary/templates/TrifoldTemplateRenderer';
import type OriginalTrifoldRenderer from '@/app/components/obituary/templates/TrifoldTemplateRenderer';
import type { ImageFrameType } from '@/app/components/obituary/templates/FloatingToolbar';
import dynamic from 'next/dynamic';

const EditableTrifoldTemplate = dynamic(() => import('@/app/components/obituary/templates/EditableTrifoldTemplate'), { ssr: false });
const FloatingToolbar = dynamic(() => import('@/app/components/obituary/templates/FloatingToolbar'), { ssr: false });
const TrifoldTemplateRenderer = dynamic(() => import('@/app/components/obituary/templates/TrifoldTemplateRenderer'), { ssr: false });
const EditableCustomTemplate = dynamic(() => import('@/app/components/obituary/templates/EditableCustomTemplate'), { ssr: false });
const CustomTemplateRenderer = dynamic(() => import('@/app/components/obituary/templates/CustomTemplateRenderer'), { ssr: false });
import { FieldOrder, getDefaultFieldOrder, mergeFieldOrder, validateFieldOrder, createFieldId, parseFieldId } from '@/app/utils/trifoldFieldOrder';
import { isCustomTemplate } from '@/app/utils/templateConverter';
import { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';
import { GraphicAsset } from '@/app/components/obituary/assets/GraphicAssets';
import TrifoldSkeletonLoader from '@/app/components/obituary/TrifoldSkeletonLoader';

type TrifoldRendererProps = React.ComponentProps<typeof OriginalTrifoldRenderer>;

// Define the exact structure of your trifoldData matching the template
interface TrifoldData {
    template?: string; // Template selection (can be TrifoldTemplateType or custom template ID)
    backgroundColor?: string; // Optional background color override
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
    graphics?: Array<{
        id: string;
        name: string;
        url: string;
        position: { x: number; y: number };
        size: { width: number; height: number };
        page: 'page1' | 'page2';
        rotation?: number;
    }>;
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
    const [selectedTemplate, setSelectedTemplate] = useState<string>(DEFAULT_TEMPLATE);
    const [templateCategory, setTemplateCategory] = useState<TrifoldTemplateCategory>('design');
    const [customTemplateData, setCustomTemplateData] = useState<CustomTemplateData | null>(null);
    // Initialize with empty data for new users instead of demo data
    const [trifoldData, setTrifoldData] = useState<TrifoldData>({
        template: DEFAULT_TEMPLATE,
        backgroundColor: undefined, // No background override by default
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
    const [isLoading, setIsLoading] = useState(true);
    const [isTemplateSaving, setIsTemplateSaving] = useState(false);
    const [previewView, setPreviewView] = useState<'both' | 'outside' | 'inside'>('both');
    const [activePanel, setActivePanel] = useState<'editor' | 'preview'>('editor');
    const [showDragInstruction, setShowDragInstruction] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('trifold-drag-instruction-dismissed') !== 'true';
        }
        return true;
    });
    const [formatting, setFormatting] = useState<{
        [fieldPath: string]: {
            fontFamily?: string;
            fontSize?: string;
            fontColor?: string;
            backgroundColor?: string;
            lineHeight?: string;
            letterSpacing?: string;
        };
    }>({});
    const [activeField, setActiveField] = useState<string | null>(null);
    const [activeTool, setActiveTool] = useState<string>('text');
    const [imageFrame, setImageFrame] = useState<ImageFrameType>('rectangle');
    // Initialize fieldOrder with default value immediately to avoid timing issues
    const [fieldOrder, setFieldOrder] = useState<FieldOrder>(() => {
        const template = selectedTemplate || DEFAULT_TEMPLATE;
        // For custom templates, use default template for field order
        if (isCustomTemplate(template)) {
            return getDefaultFieldOrder(DEFAULT_TEMPLATE);
        }
        return getDefaultFieldOrder(template as TrifoldTemplateType);
    });
    const [hasUnsavedFieldOrder, setHasUnsavedFieldOrder] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);
    
    // History management
    const [history, setHistory] = useState<any[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const isInternalStateChange = useRef(false);
    const lastSyncedTemplateId = useRef<string | null>(null);
    const templateCache = useRef<Record<string, any>>({});

    // Save state to history
    const saveToHistory = useCallback((state: any) => {
        if (isInternalStateChange.current) return;
        
        // Use the current history and index directly
        const currentHistorySlice = history.slice(0, historyIndex + 1);
        const lastState = currentHistorySlice[currentHistorySlice.length - 1];

        // Don't save if it's the same as the last state
        if (lastState && JSON.stringify(lastState) === JSON.stringify(state)) {
            return;
        }

        // Create new history array
        let newHistory = [...currentHistorySlice, JSON.parse(JSON.stringify(state))];
        
        // Limit history size
        if (newHistory.length > 50) {
            newHistory = newHistory.slice(newHistory.length - 50);
        }

        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    }, [history, historyIndex]);

    // Undo action
    const undo = useCallback(() => {
        if (historyIndex > 0) {
            isInternalStateChange.current = true;
            const prevState = history[historyIndex - 1];
            setTrifoldData(prevState.trifoldData);
            setCustomTemplateData(prevState.customTemplateData);
            setFormatting(prevState.formatting);
            setFieldOrder(prevState.fieldOrder);
            setHistoryIndex(historyIndex - 1);
            setTimeout(() => { isInternalStateChange.current = false; }, 0);
            toast.success('Undo successful');
        }
    }, [history, historyIndex]);

    // Redo action
    const redo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            isInternalStateChange.current = true;
            const nextState = history[historyIndex + 1];
            setTrifoldData(nextState.trifoldData);
            setCustomTemplateData(nextState.customTemplateData);
            setFormatting(nextState.formatting);
            setFieldOrder(nextState.fieldOrder);
            setHistoryIndex(historyIndex + 1);
            setTimeout(() => { isInternalStateChange.current = false; }, 0);
            toast.success('Redo successful');
        }
    }, [history, historyIndex]);

    // Record history whenever important state changes
    useEffect(() => {
        if (!isInternalStateChange.current) {
            const currentState = {
                trifoldData,
                customTemplateData,
                formatting,
                fieldOrder
            };
            
            // Always save state if we don't have history yet, or if it changed
            if (trifoldData && trifoldData.page1) {
               saveToHistory(currentState);
            }
        }
    }, [trifoldData, customTemplateData, formatting, fieldOrder, historyIndex, saveToHistory]);

    // Update field order when template changes
    useEffect(() => {
        const template = selectedTemplate || DEFAULT_TEMPLATE;
        // For custom templates, use default template for field order
        const defaultOrder = isCustomTemplate(template)
            ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
            : getDefaultFieldOrder(template as TrifoldTemplateType);
        setFieldOrder(prev => {
            // Only update if the structure is different or if prev is empty
            if (!prev || Object.keys(prev).length === 0) {
                return defaultOrder;
            }
            return prev;
        });
    }, [selectedTemplate]);

    const previewTemplate = useMemo<string>(() => {
        return selectedTemplate || trifoldData.template || DEFAULT_TEMPLATE;
    }, [selectedTemplate, trifoldData.template]);

    // Sync customTemplateData to cache whenever it changes to preserve user edits across template switches
    useEffect(() => {
        if (customTemplateData) {
            const templateId = customTemplateData.id || customTemplateData._id;
            if (templateId && isCustomTemplate(templateId)) {
                templateCache.current[templateId] = customTemplateData;
                console.log('💾 [EDITOR] Cached current template state:', templateId);
            }
        }
    }, [customTemplateData]);

    // Fetch custom template if needed - use dedicated custom templates API
    // Store raw CustomTemplateData without conversion
    // Fetch when selectedTemplate changes (for editor) or previewTemplate changes (for preview)
    useEffect(() => {
        const fetchCustomTemplate = async () => {
            const templateId = selectedTemplate || previewTemplate;
            if (isCustomTemplate(templateId)) {
                // Restore from cache immediately if available to avoid flicker/null state
                const cached = templateCache.current[templateId];
                if (cached && !customTemplateData) {
                    console.log('🚀 [EDITOR] Restoring template from cache:', templateId);
                    setCustomTemplateData(cached);
                }

                // If we've already synced this template in this session AND we have data, we can skip API fetch
                if (lastSyncedTemplateId.current === templateId && (customTemplateData || cached)) {
                    console.log('🔵 [EDITOR] Template already synced this session:', templateId);
                    return;
                }
                
                try {
                    console.log('🔵 [EDITOR] Fetching custom template:', templateId);
                    // Use dedicated custom templates API
                    const response = await appServiceInstance.getCustomTemplateById(templateId);
                    if (response?.status === 200) {
                        // Custom templates API returns: { customTemplate: {...} }
                        const template = response?.data?.data?.customTemplate || response?.data?.customTemplate;
                        if (template) {
                            // Debug: Log full template structure
                            console.log('🔍 [EDITOR] Full template response:', template);
                            
                            // Store raw template data with merge logic
                            setCustomTemplateData((current: any) => {
                                // Mark as synced
                                lastSyncedTemplateId.current = templateId;

                                // Prefer cache if available, OR if we have loaded a snapshot from the obituary (current)
                                let prev = templateCache.current[templateId];
                                
                                // If no cache but we have current state for this template, use current as prev
                                if (!prev && current && (current.id === templateId || current._id === templateId)) {
                                    console.log('Using currently loaded snapshot as base for merge');
                                    prev = current;
                                }

                                if (!prev || (prev.id !== templateId && prev._id !== templateId)) {
                                    console.log('✅ [EDITOR] First load of template (no prev state):', template.name);
                                    // If we have no previous state, just return the API template
                                    return template;
                                }
                                
                                console.log('🔄 [EDITOR] Syncing existing template with latest definition...');
                                // Merge logic: prefer latest template definition as base
                                const merged = JSON.parse(JSON.stringify(template));
                                
                                // Preserve user's manually moved element positions if they match by ID
                                if (merged.panels && prev.panels) {
                                    Object.keys(merged.panels).forEach(panelKey => {
                                        const apiPanel = merged.panels[panelKey];
                                        const userPanel = prev.panels[panelKey];
                                        
                                        if (userPanel) {
                                            // 1. Preserve _deletedElementIds
                                            const allDeletedIds = [
                                                ...(userPanel._deletedElementIds || []),
                                                ...(userPanel.elements?.filter((el: any) => el._deleted).map((el: any) => el.id) || [])
                                            ];
                                            
                                            if (allDeletedIds.length > 0) {
                                                console.log(`🗑️ [MERGE] Panel ${panelKey}: Preserving deletions:`, allDeletedIds);
                                                apiPanel._deletedElementIds = Array.from(new Set(allDeletedIds));
                                            }

                                            // 2. Filter out elements that user explicitly deleted
                                            if (apiPanel.elements && apiPanel._deletedElementIds) {
                                                const initialCount = apiPanel.elements.length;
                                                apiPanel.elements = apiPanel.elements.filter((el: any) => !apiPanel._deletedElementIds.includes(el.id));
                                                if (apiPanel.elements.length < initialCount) {
                                                    console.log(`🗑️ [MERGE] Panel ${panelKey}: Filtered out ${initialCount - apiPanel.elements.length} deleted elements`);
                                                }
                                            }

                                            // 3. Preserve positions for remaining elements ONLY if user explicitly moved them
                                            if (userPanel.elements && apiPanel.elements) {
                                                apiPanel.elements = apiPanel.elements.map((apiEl: any) => {
                                                    const userEl = userPanel.elements.find((e: any) => e.id === apiEl.id);
                                                    
                                                    // Only preserve specific attributes if user modified them
                                                    if (userEl && (userEl.position || userEl._deleted)) {
                                                        const hasMoved = userEl._userMoved;
                                                        const hasResized = userEl._userResized;
                                                        const isDeleted = userEl._deleted;

                                                        if (hasMoved || hasResized || isDeleted) {
                                                            return {
                                                                ...apiEl,
                                                                _userMoved: hasMoved,
                                                                _userResized: hasResized,
                                                                _deleted: isDeleted,
                                                                position: userEl.position ? {
                                                                    ...apiEl.position, // Take latest from API as base
                                                                    // Override with user values if applicable
                                                                    x: hasMoved ? userEl.position.x : apiEl.position.x,
                                                                    y: hasMoved ? userEl.position.y : apiEl.position.y,
                                                                    width: hasResized ? userEl.position.width : apiEl.position.width,
                                                                    height: hasResized ? userEl.position.height : apiEl.position.height,
                                                                } : apiEl.position
                                                            };
                                                        }
                                                    }
                                                    return apiEl;
                                                });
                                                
                                                // Re-filter just in case _deleted flag was set in map
                                                apiPanel.elements = apiPanel.elements.filter((el: any) => !el._deleted);

                                                // 4. Preserve NEW user-added elements (e.g. Graphics) that aren't in the API template
                                                // These elements exist in userPanel but not in the original apiPanel list
                                                const currentIds = new Set(apiPanel.elements.map((e: any) => e.id));
                                                const userAddedElements = userPanel.elements.filter((e: any) => !currentIds.has(e.id));
                                                
                                                if (userAddedElements.length > 0) {
                                                    console.log(`➕ [MERGE] Panel ${panelKey}: Preserving ${userAddedElements.length} user-added elements`);
                                                    apiPanel.elements = [...apiPanel.elements, ...userAddedElements];
                                                }
                                            }
                                        }
                                    });
                                }
                                
                                // Update cache with merged result so future switches use this latest state
                                templateCache.current[templateId] = merged;
                                
                                return merged;
                            });
                            console.log('✅ [EDITOR] Loaded/Synced custom template data:', template.name);
                        } else {
                            console.warn('⚠️ [EDITOR] Template data not found in response');
                            setCustomTemplateData(null);
                        }
                    } else {
                        console.warn('⚠️ [EDITOR] Failed to fetch template, status:', response?.status);
                        setCustomTemplateData(null);
                    }
                } catch (error) {
                    console.error('❌ [EDITOR] Failed to fetch custom template:', error);
                    setCustomTemplateData(null);
                }
            } else {
                setCustomTemplateData(null);
            }
        };

        fetchCustomTemplate();
    }, [selectedTemplate, previewTemplate]);

    const previewContent = useMemo<TrifoldRendererProps['content']>(() => ({
        page1: {
            ...trifoldData.page1,
            section1: {
                ...trifoldData.page1?.section1,
                intermentTitle: trifoldData.page1?.section1?.intermentTitle || '',
                intermentLocationName: trifoldData.page1?.section1?.intermentLocationName || '',
                intermentAddress: trifoldData.page1?.section1?.intermentAddress || '',
                receptionDetails: trifoldData.page1?.section1?.receptionDetails || '',
                finalMessage: trifoldData.page1?.section1?.finalMessage || '',
            },
            section2: {
                ...trifoldData.page1?.section2,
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
                ...trifoldData.page1?.section3,
                name: trifoldData.page1?.section3?.name || '',
                bibleVerse: trifoldData.page1?.section3?.bibleVerse || '',
                bibleVerseReference: trifoldData.page1?.section3?.bibleVerseReference || '',
                bgImg: trifoldData.page1?.section3?.bgImg || '',
                DOB: trifoldData.page1?.section3?.DOB || '',
                DOD: trifoldData.page1?.section3?.DOD || '',
            },
        },
        page2: {
            ...trifoldData.page2,
            section1: {
                ...trifoldData.page2?.section1,
                heading: trifoldData.page2?.section1?.heading || '',
                description: trifoldData.page2?.section1?.description || '',
                bgImg1: trifoldData.page2?.section1?.bgImg1 || '',
                bgImg2: trifoldData.page2?.section1?.bgImg2 || '',
            },
            section2: {
                ...trifoldData.page2?.section2,
                heading: trifoldData.page2?.section2?.heading || '',
                description: trifoldData.page2?.section2?.description || '',
                bgImg: trifoldData.page2?.section2?.bgImg || '',
            },
            section3: {
                ...trifoldData.page2?.section3,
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

    // Handle element movement for custom templates
    const handleMoveElement = useCallback((
        panelKey: string,
        elementId: string,
        x: number,
        y: number
    ) => {
        setCustomTemplateData((prev: any) => {
            if (!prev) return prev;
            
            const newData = JSON.parse(JSON.stringify(prev)); // Deep clone
            const panel = newData.panels[panelKey];
            if (!panel || !panel.elements) return prev;

            const elementIndex = panel.elements.findIndex((e: any) => e.id === elementId);
            if (elementIndex === -1) return prev;

            // Update position
            panel.elements[elementIndex].position = {
                ...panel.elements[elementIndex].position,
                x,
                y
            };
            
            // Mark as user moved so we preserve this position on updates
            panel.elements[elementIndex]._userMoved = true;

            return newData;
        });
        setHasUnsavedFieldOrder(true);
    }, []);

    // Handle element resizing for custom templates
    const handleResizeElement = useCallback((
        panelKey: string,
        elementId: string,
        width: number,
        height: number,
        x?: number,
        y?: number
    ) => {
        // Debounce update to avoid excessive Re-renders?
        // For direct manipulation, we want 1:1 response. React state update might be fast enough.
        setCustomTemplateData((prev: any) => {
            if (!prev) return prev;
            
            const newData = JSON.parse(JSON.stringify(prev)); // Deep clone
            const panel = newData.panels[panelKey];
            if (!panel || !panel.elements) return prev;

            const elementIndex = panel.elements.findIndex((e: any) => e.id === elementId);
            if (elementIndex === -1) return prev;

            // Update dimensions
            const currentPos = panel.elements[elementIndex].position;
            
            panel.elements[elementIndex].position = {
                ...currentPos,
                width,
                height,
                x: x !== undefined ? x : currentPos.x,
                y: y !== undefined ? y : currentPos.y
            };
            
            // Mark as user resized so we preserve these dimensions on updates
            panel.elements[elementIndex]._userResized = true;
            
            // If position changed, mark as moved
            if (x !== undefined || y !== undefined) {
                panel.elements[elementIndex]._userMoved = true;
            }

            return newData;
        });
        setHasUnsavedFieldOrder(true);
    }, []);

    // Handle element deletion for custom templates
    const handleDeleteElement = useCallback((panelKey: string, elementId: string) => {
        setCustomTemplateData((prev: any) => {
            if (!prev) return prev;
            
            const newData = JSON.parse(JSON.stringify(prev));
            const panel = newData.panels[panelKey];
            if (!panel || !panel.elements) return prev;

            // 1. Add to _deletedElementIds for persistent tracking across merges
            if (!panel._deletedElementIds) {
                panel._deletedElementIds = [];
            }
            if (!panel._deletedElementIds.includes(elementId)) {
                panel._deletedElementIds.push(elementId);
            }

            // 2. Mark element as deleted instead of removing it
            // This preserves the deletion when merging with API template
            const elementIndex = panel.elements.findIndex((e: any) => e.id === elementId);
            if (elementIndex !== -1) {
                panel.elements[elementIndex]._deleted = true;
            }
            
            return newData;
        });
        setHasUnsavedFieldOrder(true);
        setActiveField(null);
        toast.success('Element deleted');
    }, []);

    // Handle field order changes from drag and drop
    const handleFieldOrderChange = useCallback((
        page: 'page1' | 'page2',
        section: 'section1' | 'section2' | 'section3',
        newOrder: string[]
    ) => {
        setFieldOrder(prev => {
            // Ensure prev exists, if not use default
            const template = selectedTemplate || DEFAULT_TEMPLATE;
            const defaultOrder = isCustomTemplate(template)
                ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
                : getDefaultFieldOrder(template as TrifoldTemplateType);
            const currentOrder = prev || defaultOrder;
            const updated = {
                ...currentOrder,
                [page]: {
                    ...currentOrder[page],
                    [section]: newOrder,
                },
            };
            return updated;
        });
        setHasUnsavedFieldOrder(true);
    }, [selectedTemplate]);
    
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
        
        // Validate required fields - Disabled for flexibility with custom templates
        // if (!trifoldData.page1?.section3?.name?.trim()) {
        //     toast.error('Please enter the person\'s name (Page 1 - Section 3)');
        //     return;
        // }
        
        setIsSaving(true);
            // Ensure template is included in the payload
            const payload = { 
                type: 'trifold', 
                content: {
                    ...trifoldData,
                    template: selectedTemplate,
                    backgroundColor: trifoldData.backgroundColor, // Include background color in the save payload
                    formatting: formatting, // Include formatting in the save payload
                    fieldOrder: fieldOrder || (isCustomTemplate(selectedTemplate) 
                        ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
                        : getDefaultFieldOrder(selectedTemplate as TrifoldTemplateType)), // Include field order in the save payload
                    imageFrame: imageFrame, // Include image frame shape in the save payload
                    customTemplateData: isCustomTemplate(selectedTemplate) ? customTemplateData : undefined // Include custom template definition if it's a custom template
                }
            };
        
        console.log('🔵 [EDITOR] Submitting obituary data:', payload);
        console.log('🔵 [EDITOR] Selected template:', selectedTemplate);
        console.log('🔵 [EDITOR] Template in payload:', payload.content.template);
        console.log('🔵 [EDITOR] Background color in payload:', payload.content.backgroundColor);
        console.log('🔵 [EDITOR] Auth token present:', !!token);
        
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
                setHasUnsavedFieldOrder(false); // Clear unsaved indicator after successful save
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
                // Don't refresh data after save - it will reset fieldOrder
                // The data is already updated in the state, no need to refetch
                // setTimeout(() => fetchData(), 500);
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
                    // fieldOrder might be at the root level or in content
                    const loadedData = trifold[0].content;
                    // Check if fieldOrder is at the root level of the obituary object
                    if (trifold[0].fieldOrder && !loadedData.fieldOrder) {
                        loadedData.fieldOrder = trifold[0].fieldOrder;
                    }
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
                    console.log('🔵 [EDITOR] Loading template from data:', loadedData.template);
                    if (loadedData.template) {
                        // Check if it's a predefined template or custom template
                        if (Object.keys(TRIFOLD_TEMPLATES).includes(loadedData.template)) {
                            console.log('🔵 [EDITOR] Valid predefined template found, setting to:', loadedData.template);
                            setSelectedTemplate(loadedData.template);
                        } else if (isCustomTemplate(loadedData.template)) {
                            console.log('🔵 [EDITOR] Custom template found, setting to:', loadedData.template);
                            setSelectedTemplate(loadedData.template);
                        } else {
                            console.log('🔵 [EDITOR] Invalid template found, using default:', DEFAULT_TEMPLATE);
                            loadedData.template = DEFAULT_TEMPLATE;
                            setSelectedTemplate(DEFAULT_TEMPLATE);
                        }
                    } else {
                        console.log('🔵 [EDITOR] No template found, using default:', DEFAULT_TEMPLATE);
                        loadedData.template = DEFAULT_TEMPLATE;
                        setSelectedTemplate(DEFAULT_TEMPLATE);
                    }
                    // Load formatting if it exists (must be before setTrifoldData)
                    if (loadedData.formatting) {
                        setFormatting(loadedData.formatting);
                    }
                    // Load custom template data snapshot
                    if (loadedData.customTemplateData) {
                        console.log('🔵 [EDITOR] Loading custom template snapshot from obituary');
                        setCustomTemplateData(loadedData.customTemplateData);
                        
                        // Mark as synced so we don't re-fetch and overwrite with the original template
                        if (loadedData.template) {
                            console.log('🔵 [EDITOR] Marking template as synced:', loadedData.template);
                            lastSyncedTemplateId.current = loadedData.template;
                        }
                    }
                    
                    // Load imageFrame if it exists
                    if (loadedData.imageFrame) {
                        console.log('🔵 [EDITOR] Loading imageFrame:', loadedData.imageFrame);
                        setImageFrame(loadedData.imageFrame);
                    }
                    // Load backgroundColor if it exists
                    if (loadedData.backgroundColor) {
                        console.log('🔵 [EDITOR] Loading backgroundColor:', loadedData.backgroundColor);
                    }
                    // Load fieldOrder if it exists
                    console.log('🔵 [EDITOR] Checking for fieldOrder in loadedData:', loadedData.fieldOrder);
                    if (loadedData.fieldOrder) {
                        const template = loadedData.template || DEFAULT_TEMPLATE;
                        const defaultOrder = isCustomTemplate(template)
                            ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
                            : getDefaultFieldOrder(template as TrifoldTemplateType);
                        const validatedOrder = validateFieldOrder(loadedData.fieldOrder, defaultOrder);
                        console.log('🔵 [EDITOR] Loaded fieldOrder:', validatedOrder);
                        setFieldOrder(validatedOrder);
                        setHasUnsavedFieldOrder(false);
                    } else {
                        // If no fieldOrder in saved data, preserve current fieldOrder if it exists
                        // This prevents resetting the order after a save if the server doesn't return it
                        const currentFieldOrder = fieldOrder;
                        if (currentFieldOrder && Object.keys(currentFieldOrder).length > 0) {
                            console.log('🔵 [EDITOR] No fieldOrder in loaded data, preserving current order:', currentFieldOrder);
                            // Keep the current fieldOrder, don't reset it
                        } else {
                            // Initialize with default order only if we don't have a current order
                            const template = loadedData.template || DEFAULT_TEMPLATE;
                            const defaultOrder = isCustomTemplate(template)
                                ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
                                : getDefaultFieldOrder(template as TrifoldTemplateType);
                            console.log('🔵 [EDITOR] Initializing with default order:', defaultOrder);
                            setFieldOrder(defaultOrder);
                        }
                        setHasUnsavedFieldOrder(false);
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
        if (templateParam) {
            // Check if it's a predefined template or custom template
            if (Object.keys(TRIFOLD_TEMPLATES).includes(templateParam)) {
                const template = templateParam as TrifoldTemplateType;
                setSelectedTemplate(template);
                setTrifoldData(prev => ({
                    ...prev,
                    template: template
                }));
            } else if (isCustomTemplate(templateParam)) {
                // Custom template
                setSelectedTemplate(templateParam);
                setTrifoldData(prev => ({
                    ...prev,
                    template: templateParam as string
                }));
            }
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

    const persistTemplateSelection = useCallback(async (updatedContent: TrifoldData, templateId: string) => {
        console.log('🔵 [EDITOR] persistTemplateSelection called with template:', templateId);
        setIsTemplateSaving(true);
        const payload = {
            type: 'trifold',
            content: {
                ...updatedContent,
                template: templateId,
            },
        };
        console.log('🔵 [EDITOR] Template save payload:', payload.content.template);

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

    const handleTemplateSelection = useCallback(async (templateId: string) => {
        console.log('🔵 [EDITOR] handleTemplateSelection called with:', templateId);
        console.log('🔵 [EDITOR] Current selectedTemplate:', selectedTemplate);
        if (isTemplateSaving) {
            console.log('🔵 [EDITOR] Template save already in progress, skipping');
            return;
        }

        const previousTemplateId = selectedTemplate;
        
        // Cache the current custom template state before switching
        if (isCustomTemplate(previousTemplateId) && customTemplateData) {
            console.log('Using cache for template:', previousTemplateId);
            templateCache.current[previousTemplateId] = JSON.parse(JSON.stringify(customTemplateData));
        }

        const updatedContent: TrifoldData = {
            ...trifoldData,
            template: templateId,
        };

        console.log('🔵 [EDITOR] Setting selectedTemplate to:', templateId);
        setSelectedTemplate(templateId);
        setTrifoldData(updatedContent);

        const success = await persistTemplateSelection(updatedContent, templateId);
        console.log('🔵 [EDITOR] Template save result:', success);

        // Reset sync flag so we re-fetch/re-sync the new template
        lastSyncedTemplateId.current = null;

        if (!success && obituaryId && previousTemplateId !== templateId) {
            setSelectedTemplate(previousTemplateId);
            setTrifoldData((prev) => ({
                ...prev,
                template: previousTemplateId,
            }));
        }
    }, [isTemplateSaving, selectedTemplate, trifoldData, persistTemplateSelection, obituaryId, customTemplateData]);

    const previewOptions = useMemo(() => ([
        { id: 'both' as const, label: 'All Panels' },
        { id: 'outside' as const, label: 'Outside' },
        { id: 'inside' as const, label: 'Inside' },
    ]), []);

    const activeTemplateDetails = useMemo(() => {
        if (customTemplateData) {
            // Return basic info for custom template
            return {
                id: customTemplateData.id || customTemplateData._id || '',
                name: customTemplateData.name,
                description: customTemplateData.description,
                category: customTemplateData.category,
            };
        }
        if (previewTemplate in TRIFOLD_TEMPLATES) {
            return TRIFOLD_TEMPLATES[previewTemplate as TrifoldTemplateType];
        }
        return TRIFOLD_TEMPLATES[DEFAULT_TEMPLATE];
    }, [previewTemplate, customTemplateData]);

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
                const newData = JSON.parse(JSON.stringify(prevData)); // Create deep clone for safety
                const pathParts = currentImageField.split('.');
                
                let currentLevel: any = newData;
                // Navigate to the target property
                for (let i = 0; i < pathParts.length - 1; i++) {
                    if (!currentLevel[pathParts[i]]) {
                        currentLevel[pathParts[i]] = {};
                    }
                    currentLevel = currentLevel[pathParts[i]];
                }
                
                // Set the value at the target path
                currentLevel[pathParts[pathParts.length - 1]] = imageUrl;
                
                console.log('🔵 [EDITOR] Updated trifold data for field', currentImageField);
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

    // Pass onAddGraphic to EditableCustomTemplate
    const handleAddGraphic = useCallback((graphic: GraphicAsset, location: { page: 'outside' | 'inside', section: 'left' | 'center' | 'right' }, position?: { x: number, y: number }) => {
        if (isCustomTemplate(selectedTemplate) && customTemplateData) {
            setCustomTemplateData((prevData) => {
                if (!prevData) return prevData;
                const newData = JSON.parse(JSON.stringify(prevData));
                
                // Determine target panel key
                // Must match the visual render order in EditableCustomTemplate
                let targetPanelKey = 'backCover'; // Default
                
                if (location.page === 'outside') {
                    // Visual Order: Back Cover | Order of Service | Front Cover
                    if (location.section === 'left') targetPanelKey = 'backCover';
                    else if (location.section === 'center') targetPanelKey = 'orderOfService';
                    else if (location.section === 'right') targetPanelKey = 'frontCover';
                } else {
                    // Visual Order: Obituary | Family Acknowledgments | Poem/Scripture
                    if (location.section === 'left') targetPanelKey = 'obituary';
                    else if (location.section === 'center') targetPanelKey = 'familyAcknowledgments';
                    else if (location.section === 'right') targetPanelKey = 'poemScripture';
                }

                // Verify panel exists (some custom templates might differ)
                if (!newData.panels[targetPanelKey]) {
                    // Fallback logic
                    if (location.page === 'outside') targetPanelKey = 'frontCover';
                    else targetPanelKey = 'obituary';
                    
                    if (!newData.panels[targetPanelKey]) {
                        targetPanelKey = Object.keys(newData.panels)[0];
                    }
                }

                const newElement = {
                    id: `graphic-${Date.now()}`,
                    type: 'image',
                    label: graphic.name,
                    content: graphic.path,
                    position: position ? { 
                        x: position.x, 
                        y: position.y, 
                        width: 100, 
                        height: 100 
                    } : { 
                        x: 50,  // Default x
                        y: 50,  // Default y
                        width: 100, 
                        height: 100 
                    },
                    styles: { 
                        borderRadius: '0px', 
                        backgroundColor: 'transparent',
                        opacity: 1,
                        zIndex: 10
                    },
                    _deleted: false
                };

                if (newData.panels[targetPanelKey]) {
                    newData.panels[targetPanelKey].elements = [
                        ...(newData.panels[targetPanelKey].elements || []),
                        newElement
                    ];
                }
                return newData;
            });
            toast.success(`${graphic.name} added`);
        } else {
            // Predefined Template Logic (Unchanged mostly, but ignore position because predefined are strict)
            
            // Calculate X position based on section (assuming 3 panels per page)
            let xPos = 50;
            if (location.section === 'left') xPos = 16.5;
            else if (location.section === 'right') xPos = 83.5;
            // center stays 50
            
            setTrifoldData((prev) => ({
                ...prev,
                graphics: [
                    ...(prev.graphics || []),
                    {
                        id: `g-${Date.now()}`,
                        name: graphic.name,
                        url: graphic.path,
                        position: { x: xPos, y: 50 },
                        size: { width: 100, height: 100 },
                        page: location.page === 'inside' ? 'page2' : 'page1'
                    }
                ]
            }));
            toast.success(`${graphic.name} added`);
        }
    }, [activeTemplateDetails, customTemplateData]);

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

    // Reset to default functionality
    const handleResetToDefault = () => {
        // Reset field order to default
        const template = selectedTemplate || DEFAULT_TEMPLATE;
        const defaultOrder = isCustomTemplate(template)
            ? getDefaultFieldOrder(DEFAULT_TEMPLATE)
            : getDefaultFieldOrder(template as TrifoldTemplateType);
        setFieldOrder(defaultOrder);
        setHasUnsavedFieldOrder(false);
        
        // Reset formatting
        setFormatting({});
        
        // Reset background color
        setTrifoldData(prev => ({
            ...prev,
            backgroundColor: undefined
        }));
        
        // Clear active field
        setActiveField(null);
        
        toast.success('Reset to default settings successfully!');
        setShowResetConfirm(false);
    };




    // Show skeleton loader while loading
    if (isLoading) {
        return <TrifoldSkeletonLoader />;
    }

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
        <>
            {activePanel === 'editor' && (
                <div className={`${isFullScreen ? 'fixed inset-0 z-[50] w-screen h-screen' : 'h-screen min-h-screen relative'} bg-gray-50 transition duration-300`}>

                    {/* Main Canvas Area */}
                    <div className="flex flex-col overflow-hidden h-full relative">
                        {/* Top Header Bar */}
                        {!isFullScreen && (
                            <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10 relative">
                                <div className="flex items-center gap-4">
                                
                                        <div>
                                        <h1 className="text-lg sm:text-xl md:text-[24px] font-semibold text-gray-800">
                                            TriFold Obituary Editor
                                        </h1>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Template: {activeTemplateDetails?.name || 'Template'}
                                            </p>
                                        </div>
                                    </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setShowResetConfirm(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors text-sm font-medium border border-orange-300"
                                        title="Reset field order, formatting, and background color to default"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                        Reset
                                    </button>
                                    <button
                                        onClick={createObituary}
                                        disabled={isSaving}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Save className="w-4 h-4" />
                                        {isSaving ? 'Saving...' : 'Save'}
                                        {hasUnsavedFieldOrder && !isSaving && (
                                            <span className="ml-2 w-2 h-2 bg-orange-500 rounded-full animate-pulse" title="Field order has unsaved changes" />
                                        )}
                                    </button>
                            <button
                                onClick={() => {
                                    window.open(`/my-preview/obituary?type=trifold`, '_blank');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                            >
                                <Eye className="w-4 h-4" />
                                Preview
                            </button>
                            </div>
                        </div>
                        )}
            
            {/* Floating Toolbar - Positioned just below header */}
            <div className={`relative w-full flex justify-center py-2 z-40 ${isFullScreen ? 'pt-6' : ''}`}>
                <FloatingToolbar
                    onSave={createObituary}
                    onPreview={() => {
                        window.open(`/my-preview/obituary?type=trifold`, '_blank');
                    }}
                    selectedTemplate={selectedTemplate}
                    onTemplateChange={handleTemplateSelection}
                    onImageSelect={(field) => handleOpenGallery(field)}
                    activeTool={activeTool}
                    onToolChange={setActiveTool}
                    isSaving={isSaving}
                    activeField={activeField}
                    currentFormatting={activeField ? formatting[activeField] : {}}
                    onFontFamilyChange={(fontFamily) => {
                        if (activeField) {
                            setFormatting(prev => ({
                                ...prev,
                                [activeField]: { ...prev[activeField], fontFamily },
                            }));
                        }
                    }}
                    onFontSizeChange={(fontSize) => {
                        if (activeField) {
                            setFormatting(prev => ({
                                ...prev,
                                [activeField]: { ...prev[activeField], fontSize },
                            }));
                        }
                    }}
                    onFontColorChange={(color) => {
                        if (activeField) {
                            setFormatting(prev => ({
                                ...prev,
                                [activeField]: { ...prev[activeField], fontColor: color },
                            }));
                        }
                    }}
                    onLineHeightChange={(lineHeight) => {
                        if (activeField) {
                            setFormatting(prev => ({
                                ...prev,
                                [activeField]: { ...prev[activeField], lineHeight },
                            }));
                        }
                    }}
                    onLetterSpacingChange={(letterSpacing) => {
                        if (activeField) {
                            setFormatting(prev => ({
                                ...prev,
                                [activeField]: { ...prev[activeField], letterSpacing },
                            }));
                        }
                    }}
                    onElementBackgroundColorChange={(color) => {
                        if (activeField) {
                            setFormatting(prev => ({
                                ...prev,
                                [activeField]: { ...prev[activeField], backgroundColor: color },
                            }));
                        }
                    }}
                    onCloseField={() => setActiveField(null)}
                    selectedBackgroundColor={trifoldData.backgroundColor}
                    onBackgroundColorChange={(color) => {
                        setTrifoldData(prev => ({
                            ...prev,
                            backgroundColor: color || undefined
                        }));
                    }}
                    customTemplateData={customTemplateData}
                    // History and Fullscreen props
                    onUndo={undo}
                    onRedo={redo}
                    canUndo={historyIndex > 0}
                    canRedo={historyIndex < history.length - 1}
                    isFullScreen={isFullScreen}
                    onToggleFullScreen={() => setIsFullScreen(!isFullScreen)}
                    selectedImageFrame={imageFrame}

                    onImageFrameChange={setImageFrame}
                    onAddGraphic={handleAddGraphic}
                />
            </div>

            {/* Drag and Drop Instruction Banner */}
            {showDragInstruction && !isFullScreen && (
                <div className="mx-4 mt-4 mb-2 bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-3 shadow-sm">
                    <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <p className="text-sm text-blue-900 font-medium mb-1">
                            Drag & Drop to Reorder Fields
                        </p>
                        <p className="text-xs text-blue-700">
                            Hover over any text field to see the drag handle icon (<GripVertical className="w-3 h-3 inline mx-1" />). 
                            Click and drag to reorder fields within each section.
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            setShowDragInstruction(false);
                            if (typeof window !== 'undefined') {
                                localStorage.setItem('trifold-drag-instruction-dismissed', 'true');
                            }
                        }}
                        className="text-blue-600 hover:text-blue-800 transition-colors flex-shrink-0"
                        aria-label="Dismiss instruction"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

                        {/* Canvas Area */}
                        <div className="flex-1 overflow-auto bg-gray-100 px-2 py-6">
                            <div className="bg-white rounded-lg shadow-lg p-2 mx-auto" data-editor-section style={{ maxWidth: '100%', width: '100%' }}>
                                {/* Editable Template */}
                                <div className="bg-gray-50 p-2 rounded-lg" style={{ minHeight: '600px', overflow: 'auto' }}>
                                    {isCustomTemplate(selectedTemplate) && customTemplateData ? (
                                        // Use EditableCustomTemplate for custom templates
                                        <div className="flex justify-center min-w-full">
                                            <EditableCustomTemplate
                                                template={customTemplateData}
                                                content={previewContent}
                                                backgroundColor={trifoldData.backgroundColor}
                                                imageFrame={imageFrame}
                                                onImageClick={(fieldPath) => handleOpenGallery(fieldPath)}
                                                onAddGraphic={handleAddGraphic}
                                                onContentChange={(path, value) => {
                                                    const pathParts = path.split('.');
                                                    setTrifoldData((prevData) => {
                                                        const newData = JSON.parse(JSON.stringify(prevData)); // Deep clone
                                                        let currentLevel: any = newData;
                                                        for (let i = 0; i < pathParts.length - 1; i++) {
                                                            if (!currentLevel[pathParts[i]]) {
                                                                currentLevel[pathParts[i]] = {};
                                                            }
                                                            currentLevel = currentLevel[pathParts[i]];
                                                        }
                                                        // Handle special cases
                                                        if (path === 'page1.section2.eventList' && Array.isArray(value)) {
                                                            currentLevel[pathParts[pathParts.length - 1]] = value;
                                                        } else if (path === 'page1.section2.pallbearers' && Array.isArray(value)) {
                                                            currentLevel[pathParts[pathParts.length - 1]] = value;
                                                        } else {
                                                            currentLevel[pathParts[pathParts.length - 1]] = value;
                                                        }
                                                        return newData;
                                                    });
                                                }}
                                                onFormattingChange={(path, format) => {
                                                    setFormatting(prev => ({
                                                        ...prev,
                                                        [path]: format,
                                                    }));
                                                }}
                                                onFieldFocus={(fieldPath) => {
                                                    setActiveField(fieldPath);
                                                }}
                                                formatting={formatting}
                                                showPage={previewView}
                                                activeField={activeField}
                                                fieldOrder={fieldOrder}
                                                onFieldOrderChange={handleFieldOrderChange}
                                                onMoveElement={handleMoveElement}
                                    onResizeElement={handleResizeElement}
                                    onDeleteElement={handleDeleteElement}
                                            />
                                        </div>
                                    ) : isCustomTemplate(selectedTemplate) && !customTemplateData ? (
                                        // Loading state for custom template
                                        <div className="flex items-center justify-center p-20">
                                            <div className="text-center">
                                                <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-4" />
                                                <p className="text-gray-600">Loading custom template...</p>
                                            </div>
                                        </div>
                                    ) : (
                                        // Use EditableTrifoldTemplate for predefined templates
                                        <EditableTrifoldTemplate
                                            template={selectedTemplate}
                                            content={previewContent}
                                            backgroundColor={trifoldData.backgroundColor}
                                            imageFrame={imageFrame}
                                            fieldOrder={fieldOrder}
                                            onFieldOrderChange={handleFieldOrderChange}
                                            onImageClick={(fieldPath) => handleOpenGallery(fieldPath)}
                                            onAddEvent={addEventListItem}
                                            onRemoveEvent={removeEventListItem}
                                            onAddPallbearer={addPallbearer}
                                            onRemovePallbearer={removePallbearer}
                                            onContentChange={(path, value) => {
                                                const pathParts = path.split('.');
                                                setTrifoldData((prevData) => {
                                                    const newData = JSON.parse(JSON.stringify(prevData)); // Deep clone
                                                    let currentLevel: any = newData;
                                                    for (let i = 0; i < pathParts.length - 1; i++) {
                                                        if (!currentLevel[pathParts[i]]) {
                                                            currentLevel[pathParts[i]] = {};
                                                        }
                                                        currentLevel = currentLevel[pathParts[i]];
                                                    }
                                                    // Handle special cases
                                                    if (path === 'page1.section2.eventList' && Array.isArray(value)) {
                                                        currentLevel[pathParts[pathParts.length - 1]] = value;
                                                    } else if (path === 'page1.section2.pallbearers' && Array.isArray(value)) {
                                                        currentLevel[pathParts[pathParts.length - 1]] = value;
                                                    } else {
                                                        currentLevel[pathParts[pathParts.length - 1]] = value;
                                                    }
                                                    return newData;
                                                });
                                            }}
                                            onFormattingChange={(path, format) => {
                                                setFormatting(prev => ({
                                                    ...prev,
                                                    [path]: format,
                                                }));
                                            }}
                                            onFieldFocus={(fieldPath) => {
                                                setActiveField(fieldPath);
                                            }}
                                            formatting={formatting}
                                            showPage={previewView}
                                        />
                                    )}
                    </div>
                    </div>
                </div>
            </div>

                    {/* Gallery Dialog */}
                    <SimpleImageSelector
                        open={openGalleryDialog}
                        onClose={() => setOpenGalleryDialog(false)}
                        onImageSelect={handleImageSelect}
                    />

                    {/* Reset Confirmation Dialog */}
                    {showResetConfirm && (
                        <div className="fixed inset-0 z-100 flex items-center justify-center  bg-opacity-30 backdrop-blur-sm">
                            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                                        <AlertTriangle className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                            Reset to Default?
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            This will reset the following to their default values:
                                        </p>
                                        <ul className="text-sm text-gray-600 mt-2 ml-4 list-disc space-y-1">
                                            <li>Field order (drag & drop positions)</li>
                                            <li>All text formatting (fonts, colors, sizes)</li>
                                            <li>Background color</li>
                                        </ul>
                                        <p className="text-sm text-gray-600 mt-3 font-medium">
                                            Your content and images will not be affected.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-end gap-3 mt-6">
                                    <button
                                        onClick={() => setShowResetConfirm(false)}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleResetToDefault}
                                        className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-lg hover:bg-orange-700 transition-colors flex items-center gap-2"
                                    >
                                        <RotateCcw className="w-4 h-4" />
                                        Reset to Default
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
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
                                <div className="flex items-center gap-2">
                            <button
                                        onClick={closePreview}
                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                            >
                                        <ArrowLeft className="w-4 h-4" />
                                        Back to Editor
                            </button>
                                    {obituaryId && trifoldData.page1.section3.name.trim() && (
                            <button
                                            onClick={() => window.open(`/my-preview/obituary?type=trifold`, '_blank')}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                            >
                                            <ExternalLink className="w-4 h-4" />
                                            Open in New Tab
                            </button>
                            )}
                        </div>
                    </div>
                            <div className="p-4 sm:p-6 lg:p-8 overflow-auto max-h-[calc(100vh-150px)]">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    {isCustomTemplate(previewTemplate) && customTemplateData ? (
                                        // Use CustomTemplateRenderer for custom templates
                                        <CustomTemplateRenderer
                                            template={customTemplateData}
                                            content={previewContent}
                                            showPage={previewView}
                                            backgroundColor={trifoldData.backgroundColor || undefined}
                                        />
                                    ) : (
                                        // Use TrifoldTemplateRenderer for predefined templates
                                        <TrifoldTemplateRenderer
                                            template={previewTemplate}
                                            content={previewContent}
                                            publicSlug={obituaryId || 'preview'}
                                            type="trifold"
                                            showPage={previewView}
                                            backgroundColor={trifoldData.backgroundColor || undefined}
                                        />
                                    )}
                    </div>
                    </div>
                </div>
                            </div>
                    </div>
            )}

        </>
    );
};

export default TrifoldObituaryPage;
