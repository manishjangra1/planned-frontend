"use client";

import React, { useRef, useState, useEffect } from 'react';
import Image from "next/image";
import PlatformBranding from '@/app/components/common/PlatformBranding';
import { Printer, ChevronLeft, ChevronRight } from 'lucide-react';
import QRCode from '@/app/components/shared/LazyQRCode';
import TrifoldPDFGenerator from './TrifoldPDFGenerator';
import TrackedPDFDownload from './TrackedPDFDownload';
import { urlService } from '@/app/utils/urlService';
import EditableTrifoldTemplate from '@/app/components/obituary/templates/EditableTrifoldTemplate';
import EditableCustomTemplate from '@/app/components/obituary/templates/EditableCustomTemplate';
import CustomTemplateRenderer from '@/app/components/obituary/templates/CustomTemplateRenderer';
import { TrifoldTemplateType, DEFAULT_TEMPLATE, TRIFOLD_TEMPLATES } from '@/app/components/obituary/templates/trifoldTemplates';
import { FieldOrder, getDefaultFieldOrder, validateFieldOrder } from '@/app/utils/trifoldFieldOrder';
import { isCustomTemplate } from '@/app/utils/templateConverter';
import appServiceInstance from '@/app/services/AppServices';
import { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';

export default function EnhancedTrifold({ data, loading }: any) {
    const printRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    
    // State for navigation
    const [currentPage, setCurrentPage] = useState(0); // 0 = outside, 1 = inside
    const [currentPanel, setCurrentPanel] = useState(0); // 0, 1, 2 for panels within a page
    const [isMobile, setIsMobile] = useState(false);
    const [isTablet, setIsTablet] = useState(false);
    const [customTemplateData, setCustomTemplateData] = useState<CustomTemplateData | null>(null);
    const [isLoadingCustomTemplate, setIsLoadingCustomTemplate] = useState(false);
    
    // Screen size detection
    useEffect(() => {
        const checkScreenSize = () => {
            const width = window.innerWidth;
            setIsMobile(width < 768);
            setIsTablet(width >= 768 && width < 1024);
        };
        
        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);
    
    // Navigation functions for pages
    const nextPage = () => {
        setCurrentPage((prev) => (prev + 1) % 2);
    };
    
    const prevPage = () => {
        setCurrentPage((prev) => (prev - 1 + 2) % 2);
    };
    
    // Navigation functions for panels (for tablet view)
    const nextPanel = () => {
        setCurrentPanel((prev) => (prev + 1) % 3);
    };
    
    const prevPanel = () => {
        setCurrentPanel((prev) => (prev - 1 + 3) % 3);
    };

    // Generate unique memorial URL based on public slug
    const generateMemorialUrl = () => {
        // Use the centralized URL service for consistent URL generation
        if (data?.publicSlug && data?.type) {
            return urlService.getObituaryUrl(data.publicSlug, data.type);
        }
        // Fallback for preview mode
        const publicSlug = data?.publicSlug || 'sample-slug';
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mylifemystory.com';
        return `${baseUrl}/public/obituary/${publicSlug}`;
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading)
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]" />
            </div>
        );

    // Get template from data or use default
    console.log('🟢 [PREVIEW] Raw data received:', data);
    console.log('🟢 [PREVIEW] Template from data.content.template:', data?.content?.template);
    
    const templateId = data?.content?.template || '';
    const isCustom = isCustomTemplate(templateId);
    console.log('🟢 [PREVIEW] Is custom template:', isCustom, 'Template ID:', templateId);
    
    // Fetch custom template if needed
    useEffect(() => {
        const fetchCustomTemplate = async () => {
            // We should always try to fetch the latest design for custom templates
            if (isCustom && templateId) {
                // Mark loading
                setIsLoadingCustomTemplate(true);
                try {
                    console.log('🟢 [PREVIEW] Fetching latest custom template definition:', templateId);
                    const response = await appServiceInstance.getCustomTemplateById(templateId);
                    if (response?.status === 200) {
                        const templateData = response?.data?.data?.customTemplate || response?.data?.customTemplate;
                        if (templateData) {
                            console.log('🟢 [PREVIEW] Custom template loaded from API:', templateData.name);
                            
                            // Merge with user's saved snapshot to preserve manual moves
                            const userSnapshot = data?.content?.customTemplateData;
                            if (userSnapshot && userSnapshot.panels) {
                                console.log('🟢 [PREVIEW] Merging API template with user snapshot positions');
                                const merged = JSON.parse(JSON.stringify(templateData));
                                
                                Object.keys(merged.panels).forEach(panelKey => {
                                    const apiPanel = merged.panels[panelKey];
                                    const userPanel = userSnapshot.panels[panelKey];
                                    
                                    if (userPanel && userPanel.elements && apiPanel.elements) {
                                        // Only keep elements that exist in user snapshot (respects deletions)
                                        // AND filter out elements marked as deleted
                                        apiPanel.elements = apiPanel.elements
                                            .filter((apiEl: any) => {
                                                // Check if this element exists in user's snapshot
                                                const userEl = userPanel.elements.find((e: any) => e.id === apiEl.id);
                                                
                                                // If element doesn't exist in user snapshot, it was deleted (old style)
                                                if (!userEl) {
                                                    return false;
                                                }
                                                
                                                // If element is marked as deleted (new style)
                                                if (userEl._deleted) {
                                                    return false;
                                                }
                                                
                                                return true;
                                            })
                                            .map((apiEl: any) => {
                                                const userEl = userPanel.elements.find((e: any) => e.id === apiEl.id);
                                                
                                                // Preserve user customizations
                                                if (userEl && userEl.position) {
                                                    const hasMoved = userEl._userMoved;
                                                    const hasResized = userEl._userResized;
                                                    
                                                    return {
                                                        ...apiEl,
                                                        _userMoved: hasMoved,
                                                        _userResized: hasResized,
                                                        position: {
                                                            ...apiEl.position,
                                                            // Override with user values if applicable
                                                            x: hasMoved ? userEl.position.x : apiEl.position.x,
                                                            y: hasMoved ? userEl.position.y : apiEl.position.y,
                                                            width: hasResized ? userEl.position.width : apiEl.position.width,
                                                            height: hasResized ? userEl.position.height : apiEl.position.height,
                                                        }
                                                    };
                                                }
                                                return apiEl;
                                            });
                                    }
                                });
                                setCustomTemplateData(merged);
                            } else {
                                setCustomTemplateData(templateData);
                            }
                        }
                    } else {
                        console.error('🟢 [PREVIEW] Failed to load custom template from API, falling back to snapshot if available');
                        // If API fails, fallback to snapshot
                        if (data?.content?.customTemplateData) {
                          setCustomTemplateData(data.content.customTemplateData);
                        }
                    }
                } catch (error) {
                    console.error('🟢 [PREVIEW] Error loading custom template:', error);
                } finally {
                    setIsLoadingCustomTemplate(false);
                }
            } else if (data?.content?.customTemplateData) {
              // Fallback to snapshot if isCustom check is weird but data is present
              setCustomTemplateData(data.content.customTemplateData);
            }
        };
        
        fetchCustomTemplate();
    }, [isCustom, templateId]); // Removed customTemplateData from dependencies to avoid loop
    
    const template: TrifoldTemplateType = (!isCustom && data?.content?.template && 
        Object.keys(TRIFOLD_TEMPLATES).includes(data.content.template)) 
        ? data.content.template 
        : DEFAULT_TEMPLATE;
    console.log('🟢 [PREVIEW] Final template selected:', template);
    console.log('🟢 [PREVIEW] Template config:', TRIFOLD_TEMPLATES[template]);

    // Extract formatting from saved data
    const formatting = data?.content?.formatting || {};
    console.log('🟢 [PREVIEW] Formatting loaded:', formatting);

    // Extract fieldOrder from saved data
    const savedFieldOrder = data?.content?.fieldOrder || data?.fieldOrder;
    const defaultFieldOrder = getDefaultFieldOrder(template);
    const fieldOrder: FieldOrder = savedFieldOrder 
        ? validateFieldOrder(savedFieldOrder, defaultFieldOrder)
        : defaultFieldOrder;
    console.log('🟢 [PREVIEW] FieldOrder loaded:', fieldOrder);
    console.log('🟢 [PREVIEW] Saved fieldOrder:', savedFieldOrder);

    // Extract backgroundColor from saved data
    const backgroundColor = data?.content?.backgroundColor;
    console.log('🟢 [PREVIEW] BackgroundColor loaded:', backgroundColor);

    // Use actual data without demo fallbacks for new users
    const defaultContent = {
        page1: {
            section1: {
                intermentTitle: data?.content?.page1?.section1?.intermentTitle || "",
                intermentLocationName: data?.content?.page1?.section1?.intermentLocationName || "",
                intermentAddress: data?.content?.page1?.section1?.intermentAddress || "",
                receptionDetails: data?.content?.page1?.section1?.receptionDetails || "",
                finalMessage: data?.content?.page1?.section1?.finalMessage || ""
            },
            section2: {
                heading: data?.content?.page1?.section2?.heading || "",
                date: data?.content?.page1?.section2?.date || "",
                visitation: data?.content?.page1?.section2?.visitation || "",
                service: data?.content?.page1?.section2?.service || "",
                location: data?.content?.page1?.section2?.location || "",
                eventList: (data?.content?.page1?.section2?.eventList && data.content.page1.section2.eventList.length > 0)
                    ? data.content.page1.section2.eventList
                    : [{ label: '', description: '' }],
                pallbearers: data?.content?.page1?.section2?.pallbearers || [],
                survivedBy: data?.content?.page1?.section2?.survivedBy || "",
                precededBy: data?.content?.page1?.section2?.precededBy || "",
                acknowledgement: data?.content?.page1?.section2?.acknowledgement || ""
            },
            section3: {
                name: data?.content?.page1?.section3?.name || "",
                bibleVerse: data?.content?.page1?.section3?.bibleVerse || "",
                bibleVerseReference: data?.content?.page1?.section3?.bibleVerseReference || "",
                bgImg: data?.content?.page1?.section3?.bgImg || "",
                DOB: data?.content?.page1?.section3?.DOB || "",
                DOD: data?.content?.page1?.section3?.DOD || ""
            }
        },
        page2: {
            section1: {
                bgImg1: data?.content?.page2?.section1?.bgImg1 || "",
                bgImg2: data?.content?.page2?.section1?.bgImg2 || "",
                heading: data?.content?.page2?.section1?.heading || "",
                description: data?.content?.page2?.section1?.description || ""
            },
            section2: {
                heading: data?.content?.page2?.section2?.heading || "",
                bgImg: data?.content?.page2?.section2?.bgImg || "",
                description: data?.content?.page2?.section2?.description || ""
            },
            section3: {
                title: data?.content?.page2?.section3?.title || "",
                content: data?.content?.page2?.section3?.content || "",
                author: data?.content?.page2?.section3?.author || ""
            }
        }
    };

    // Ensure we always have a complete content structure
    const content = {
        page1: {
            section1: data?.content?.page1?.section1 || defaultContent.page1.section1,
            section2: data?.content?.page1?.section2 || defaultContent.page1.section2,
            section3: data?.content?.page1?.section3 || defaultContent.page1.section3
        },
        page2: {
            section1: data?.content?.page2?.section1 || defaultContent.page2.section1,
            section2: data?.content?.page2?.section2 || defaultContent.page2.section2,
            section3: data?.content?.page2?.section3 || defaultContent.page2.section3
        }
    };
    
    console.log('🟢 [PREVIEW] Content structure prepared:', content);
    console.log('🟢 [PREVIEW] Passing to EditableTrifoldTemplate:', {
        template,
        content,
        formatting,
        fieldOrder,
        publicSlug: data?.publicSlug,
        type: data?.type || 'trifold',
        showPage: (isMobile || isTablet) ? (currentPage === 0 ? 'outside' : 'inside') : 'both',
        readOnly: true
    });

    return (
        <>
            {/* Print/Download Controls */}
            <div className="no-print bg-white shadow-lg rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                    <div className="text-center sm:text-left">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Trifold Memorial Program</h2>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">Ready for printing on 8.5" x 11" paper (US Letter)</p>
                    </div>
                    <div className="flex justify-center sm:justify-end items-center gap-3">
                        <TrackedPDFDownload data={data} type="trifold" />
                        {/* <button
                            onClick={handlePrint}
                            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
                        >
                            <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span className="hidden sm:inline">Print</span>
                        </button> */}
                    </div>
                </div>
            </div>

            {/* Navigation Controls - Moved to bottom */}

            {/* Trifold Container */}
            <div className="no-print text-center mb-4 text-gray-600">
                <p className="text-xs sm:text-sm">
                    {(isMobile || isTablet)
                        ? `Page ${currentPage + 1} of 2 - ${currentPage === 0 ? 'Outside (when folded)' : 'Inside (when opened)'} - Use arrows below to navigate`
                        : "Scroll down to see both sides of the trifold"
                    }
                </p>
            </div>

            {/* Content wrapper for PDF generation */}
            <div ref={contentRef}>
                {/* Show loading state while fetching custom template */}
                {isCustom && isLoadingCustomTemplate && (
                    <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]" />
                    </div>
                )}
                
                {/* Render custom template if available */}
                {isCustom && customTemplateData && !isLoadingCustomTemplate ? (
                    <EditableCustomTemplate
                        template={customTemplateData}
                        content={content}
                        formatting={formatting}
                        fieldOrder={fieldOrder}
                        backgroundColor={backgroundColor}
                        showPage={(isMobile || isTablet) ? (currentPage === 0 ? 'outside' : 'inside') : 'both'}
                        readOnly={true}
                    />
                ) : !isCustom ? (
                    /* Use Editable Template in read-only mode - handle page navigation for mobile/tablet */
                    (isMobile || isTablet) ? (
                        <>
                            {currentPage === 0 && (
                                <EditableTrifoldTemplate
                                    template={template}
                                    content={content}
                                    formatting={formatting}
                                    fieldOrder={fieldOrder}
                                    backgroundColor={backgroundColor}
                                    publicSlug={data?.publicSlug}
                                    type={data?.type || 'trifold'}
                                    showPage="outside"
                                    readOnly={true}
                                />
                            )}
                            {currentPage === 1 && (
                                <EditableTrifoldTemplate
                                    template={template}
                                    content={content}
                                    formatting={formatting}
                                    fieldOrder={fieldOrder}
                                    backgroundColor={backgroundColor}
                                    publicSlug={data?.publicSlug}
                                    type={data?.type || 'trifold'}
                                    showPage="inside"
                                    readOnly={true}
                                />
                            )}
                        </>
                    ) : (
                        <EditableTrifoldTemplate
                            template={template}
                            content={content}
                            formatting={formatting}
                            fieldOrder={fieldOrder}
                            backgroundColor={backgroundColor}
                            publicSlug={data?.publicSlug}
                            type={data?.type || 'trifold'}
                            showPage="both"
                            readOnly={true}
                        />
                    )
                ) : null}
                {/* Legacy rendering for reference - can be removed after testing */}
                {false && (
                <div 
                    ref={printRef}
                    className={`print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl ${(isMobile || isTablet) && currentPage !== 0 ? 'hidden' : ''}`}
                style={{
                    width: '11in',
                    height: '8.5in',
                    position: 'relative',
                    overflow: 'visible'
                }}
            >
                <div className="absolute top-2 left-2 text-xs text-gray-400 no-print">OUTSIDE (when folded)</div>
                
                {/* Three Panels Layout - OUTSIDE */}
                <div 
                    className="trifold-grid"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        height: '100%',
                        width: '100%'
                    }}
                >
                    {/* Panel 1 - Left (Back Cover) */}
                    <div 
                        className="trifold-panel"
                        style={{
                            padding: '0.5in 0.4in',
                            backgroundColor: '#f8f9fa',
                            display: 'flex',
                            flexDirection: 'column',
                            borderRight: '1px dashed #ddd',
                            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                        }}
                    >
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            {/* Acknowledgments */}
                            <div>
                                <h3 style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontSize: '16pt',
                                    color: '#425586',
                                    marginBottom: '0.15in',
                                    textAlign: 'center'
                                }}>
                                    Acknowledgments
                                </h3>
                                
                                <p style={{
                                    fontSize: '9pt',
                                    lineHeight: '1.4',
                                    color: '#333',
                                    textAlign: 'center',
                                    marginBottom: '0.15in'
                                }}>
                                    {content.page1.section2.acknowledgement}
                                </p>

                                {/* Tagline */}
                                {content.page1.section2.tagline && (
                                    <p style={{
                                        fontSize: '10pt',
                                        lineHeight: '1.3',
                                        color: '#425586',
                                        textAlign: 'center',
                                        fontStyle: 'italic',
                                        marginBottom: '0.15in',
                                        fontWeight: '500'
                                    }}>
                                        "{content.page1.section2.tagline}"
                                    </p>
                                )}

                                {/* Pallbearers */}
                                {(data?.content?.page1?.section2?.pallbearers?.length > 0 && 
                                  data.content.page1.section2.pallbearers.some((p: string) => p.trim())) && (
                                    <div style={{
                                        backgroundColor: 'white',
                                        padding: '0.15in',
                                        borderRadius: '8px',
                                        marginBottom: '0.15in',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                    }}>
                                        <h4 style={{
                                            fontSize: '11pt',
                                            color: '#425586',
                                            marginBottom: '0.1in',
                                            textAlign: 'center'
                                        }}>
                                            Pallbearers
                                        </h4>
                                        <p style={{
                                            fontSize: '9pt',
                                            color: '#666',
                                            textAlign: 'center',
                                            lineHeight: '1.3'
                                        }}>
                                            {data.content.page1.section2.pallbearers
                                                .filter((p: string) => p.trim())
                                                .map((pallbearer: string, index: number) => (
                                                    <React.Fragment key={index}>
                                                        {pallbearer}
                                                        {index < data.content.page1.section2.pallbearers.filter((p: string) => p.trim()).length - 1 && <br/>}
                                                    </React.Fragment>
                                                ))}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Memorial Donations */}
                            <div style={{
                                backgroundColor: 'white',
                                padding: '0.15in',
                                borderRadius: '8px',
                                marginBottom: '0.15in',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                            }}>
                                <p style={{
                                    fontSize: '8pt',
                                    color: '#666',
                                    textAlign: 'center',
                                    fontStyle: 'italic',
                                    lineHeight: '1.3'
                                }}>
                                    {content.page2.section3.description}
                                </p>
                            </div>

                            {/* QR Code Section */}
                            <div style={{
                                backgroundColor: 'white',
                                padding: '0.15in',
                                borderRadius: '8px',
                                marginBottom: '0.1in',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                textAlign: 'center'
                            }}>
                                <p style={{
                                    fontSize: '9pt',
                                    color: '#425586',
                                    fontWeight: 'bold',
                                    marginBottom: '0.05in'
                                }}>
                                    View Online Memorial
                                </p>
                                <div style={{
                                    width: '1.2in',
                                    height: '1.2in',
                                    margin: '0 auto',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: 'white',
                                    padding: '0.05in',
                                    borderRadius: '4px'
                                }}>
                                    <QRCode 
                                        value={generateMemorialUrl()}
                                        size={96} // Smaller size
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                        viewBox={`0 0 256 256`}
                                        fgColor="#425586"
                                        bgColor="#FFFFFF"
                                    />
                                </div>
                                <p style={{
                                    fontSize: '7pt',
                                    color: '#666',
                                    marginTop: '0.05in'
                                }}>
                                    Scan to view online
                                </p>
                            </div>

                            {/* Platform Branding */}
                            <div style={{
                                textAlign: 'center',
                                paddingTop: '0.1in',
                                borderTop: '1px solid #ddd'
                            }}>
                                <Image
                                    src="/img/logo-new.png"
                                    alt="My Life, My Story"
                                    width={50}
                                    height={25}
                                    style={{ objectFit: 'contain', margin: '0 auto' }}
                                />
                                <p style={{ fontSize: '6pt', color: '#999', marginTop: '2pt' }}>
                                    Created with My Life, My Story
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Panel 2 - Center (Will be folded inside) */}
                    <div 
                        className="trifold-panel"
                        style={{
                            padding: '0.75in 0.5in',
                            backgroundColor: '#fafafa',
                            borderRight: '1px dashed #ddd',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <div style={{ textAlign: 'center', opacity: 0.3 }}>
                            <p style={{ fontSize: '12pt', color: '#999' }}>
                                This panel folds inside
                            </p>
                        </div>
                    </div>

                    {/* Panel 3 - Right (Front Cover) */}
                    <div 
                        className="trifold-panel"
                        style={{
                            padding: '0.5in 0.4in',
                            background: 'linear-gradient(180deg, #425586 0%, #2a3654 100%)',
                            color: 'white',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Decorative Elements */}
                        <div style={{
                            position: 'absolute',
                            top: '0',
                            left: '0',
                            width: '100%',
                            height: '100%',
                            opacity: 0.1,
                            backgroundImage: 'url("/img/leaf.png")',
                            backgroundSize: '50px',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'top right'
                        }} />

                        {/* "In Loving Memory" text */}
                        <p style={{
                            fontSize: '10pt',
                            letterSpacing: '2px',
                            marginBottom: '0.15in',
                            opacity: 0.9
                        }}>
                            IN LOVING MEMORY OF
                        </p>

                        {/* Main Photo */}
                        <div style={{
                            width: '2.5in',
                            height: '2.5in',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            border: '3px solid rgba(255,255,255,0.3)',
                            marginBottom: '0.15in',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
                        }}>
                            <Image
                                src={content.page1.section3.bgImg || "https://placehold.co/250x250/png"}
                                alt={content.page1.section3.name}
                                width={250}
                                height={250}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        </div>

                        {/* Name */}
                        <h1 style={{
                            fontFamily: "'Playfair Display', serif",
                            fontSize: '22pt',
                            marginBottom: '0.1in',
                            textAlign: 'center',
                            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                        }}>
                            {content.page1.section3.name}
                        </h1>

                        {/* Dates */}
                        <div style={{
                            fontSize: '11pt',
                            marginBottom: '0.15in',
                            textAlign: 'center',
                            letterSpacing: '1px'
                        }}>
                            <p style={{ margin: 0 }}>{content.page1.section3.DOB}</p>
                            <p style={{ margin: '2pt 0', fontSize: '14pt' }}>✦</p>
                            <p style={{ margin: 0 }}>{content.page1.section3.DOD}</p>
                        </div>

                        {/* Quote */}
                        <div style={{
                            marginTop: '0.1in',
                            padding: '0.1in 0.2in',
                            borderTop: '1px solid rgba(255,255,255,0.3)',
                            maxWidth: '85%'
                        }}>
                            <p style={{
                                fontSize: '9pt',
                                fontStyle: 'italic',
                                textAlign: 'center',
                                opacity: 0.9,
                                lineHeight: '1.3'
                            }}>
                                "{content.page1.section1.tagQuote}"
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            )}

            {/* Instructions for Users */}
            <div className="no-print max-w-7xl mx-auto mt-4 sm:mt-6 bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm sm:text-base">Trifold Printing Instructions:</h3>
                <div className="text-xs sm:text-sm text-blue-800 space-y-2">
                    <div>
                        <strong>For PDF Download:</strong>
                        <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                            <li>Click "Download PDF" button above</li>
                            <li>In print dialog, select "Save as PDF"</li>
                            <li>Choose "More settings" → "Two-sided" → "Short edge (flip)"</li>
                            <li>Select "Actual Size" or "100%" scale (do not fit to page)</li>
                        </ul>
                    </div>
                    <div>
                        <strong>For Physical Printing:</strong>
                        <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                            <li>Print both pages on 8.5" x 11" (US Letter) paper in landscape orientation</li>
                            <li>For best results, print double-sided (flip on short edge)</li>
                            <li>Use heavier paper stock (32 lb or 80 gsm) for a professional feel</li>
                            <li>Fold into thirds along the panel divisions</li>
                            <li>The front cover will be on the right panel when properly folded</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Navigation Controls - Bottom */}
            {(isMobile || isTablet) && (
                <div className="no-print flex justify-center items-center gap-2 sm:gap-4 mt-4 sm:mt-6 mb-4 px-4">
                    <button
                        onClick={prevPage}
                        className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-gray-600 text-white rounded-md sm:rounded-lg hover:bg-gray-700 transition-colors text-xs sm:text-sm"
                    >
                        <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden xs:inline">Previous Page</span>
                        <span className="xs:hidden">Prev</span>
                    </button>
                    <div className="flex gap-1 sm:gap-2">
                        {[0, 1].map((index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentPage(index)}
                                className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-colors ${
                                    currentPage === index ? 'bg-blue-600' : 'bg-gray-300'
                                }`}
                            />
                        ))}
                    </div>
                    <button
                        onClick={nextPage}
                        className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-gray-600 text-white rounded-md sm:rounded-lg hover:bg-gray-700 transition-colors text-xs sm:text-sm"
                    >
                        <span className="hidden xs:inline">Next Page</span>
                        <span className="xs:hidden">Next</span>
                        <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                </div>
            )}
            </div>{/* End of contentRef wrapper */}
        </>
    );
}