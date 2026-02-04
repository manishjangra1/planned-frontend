import { BookletTemplateData, BookletPage, BookletElement, PAGE_SIZES } from '../components/obituary/templates/booklet/EditableBookletTemplate';

// Old booklet data structure (form-based)
interface OldBookletData {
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
    showCover?: boolean;
    showBack?: boolean;
    selectedPageIndices?: number[];
}

/**
 * Migrate old form-based booklet data to new template-based structure
 */
export function migrateBookletData(oldData: OldBookletData): BookletTemplateData {
    const pages: BookletPage[] = [];
    let elementIdCounter = 0;

    const generateElementId = () => `element-${Date.now()}-${elementIdCounter++}`;

    // 1. Create Cover Page
    const coverElements: BookletElement[] = [];
    const pageSize = PAGE_SIZES.A4;

    // Cover heading
    if (oldData.section1?.heading) {
        coverElements.push({
            id: generateElementId(),
            type: 'heading',
            content: oldData.section1.heading,
            position: { x: 50, y: 50 },
            size: { width: pageSize.pixelWidth - 100, height: 80 },
            style: {
                fontSize: 36,
                fontWeight: 'bold',
                textAlign: 'center',
                color: '#1a1a1a',
            },
            pageIndex: 0,
            zIndex: 1,
        });
    }

    // Cover tagline
    if (oldData.section1?.tagline) {
        coverElements.push({
            id: generateElementId(),
            type: 'text',
            content: oldData.section1.tagline,
            position: { x: 50, y: 140 },
            size: { width: pageSize.pixelWidth - 100, height: 50 },
            style: {
                fontSize: 18,
                fontStyle: 'italic',
                textAlign: 'center',
                color: '#666666',
            },
            pageIndex: 0,
            zIndex: 2,
        });
    }

    // Cover image
    if (oldData.section1?.image) {
        coverElements.push({
            id: generateElementId(),
            type: 'image',
            content: oldData.section1.image,
            position: { x: pageSize.pixelWidth / 2 - 150, y: 220 },
            size: { width: 300, height: 350 },
            style: {
                border: '2px solid #ddd',
                borderRadius: '8px',
            },
            pageIndex: 0,
            zIndex: 3,
        });
    }

    // Name
    if (oldData.section1?.name) {
        coverElements.push({
            id: generateElementId(),
            type: 'name',
            content: oldData.section1.name,
            position: { x: 50, y: 600 },
            size: { width: pageSize.pixelWidth - 100, height: 60 },
            style: {
                fontSize: 32,
                fontWeight: 'bold',
                textAlign: 'center',
                color: '#1a1a1a',
            },
            pageIndex: 0,
            zIndex: 4,
        });
    }

    // Dates
    if (oldData.section1?.DOB || oldData.section1?.DOD) {
        const dateText = `${oldData.section1.DOB || ''} - ${oldData.section1.DOD || ''}`;
        coverElements.push({
            id: generateElementId(),
            type: 'date',
            content: dateText,
            position: { x: 50, y: 670 },
            size: { width: pageSize.pixelWidth - 100, height: 40 },
            style: {
                fontSize: 20,
                textAlign: 'center',
                color: '#666666',
            },
            pageIndex: 0,
            zIndex: 5,
        });
    }

    pages.push({
        id: 'page-cover',
        type: 'cover',
        elements: coverElements,
        backgroundColor: '#FFFFFF',
    });

    // 2. Create Content Pages
    if (oldData.section2 && Array.isArray(oldData.section2)) {
        oldData.section2.forEach((section, index) => {
            const contentElements: BookletElement[] = [];

            // Page title
            if (section.label) {
                contentElements.push({
                    id: generateElementId(),
                    type: 'heading',
                    content: section.label,
                    position: { x: 50, y: 50 },
                    size: { width: pageSize.pixelWidth - 100, height: 60 },
                    style: {
                        fontSize: 28,
                        fontWeight: 'bold',
                        textAlign: 'center',
                        color: '#1a1a1a',
                    },
                    pageIndex: index + 1,
                    zIndex: 1,
                });
            }

            // Page image
            if (section.image) {
                contentElements.push({
                    id: generateElementId(),
                    type: 'image',
                    content: section.image,
                    position: { x: 50, y: 130 },
                    size: { width: pageSize.pixelWidth - 100, height: 300 },
                    style: {
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                    },
                    pageIndex: index + 1,
                    zIndex: 2,
                });
            }

            // Page description
            if (section.description) {
                contentElements.push({
                    id: generateElementId(),
                    type: 'text',
                    content: section.description,
                    position: { x: 50, y: section.image ? 450 : 130 },
                    size: { width: pageSize.pixelWidth - 100, height: section.image ? 600 : 900 },
                    style: {
                        fontSize: 16,
                        textAlign: 'left',
                        color: '#333333',
                        padding: '20px',
                    },
                    pageIndex: index + 1,
                    zIndex: 3,
                });
            }

            pages.push({
                id: `page-content-${index}`,
                type: 'content',
                elements: contentElements,
                backgroundColor: '#FFFFFF',
                pageNumber: index + 2,
            });
        });
    }

    // 3. Create Back Page
    const backElements: BookletElement[] = [];

    // Final message title
    if (oldData.section3?.label) {
        backElements.push({
            id: generateElementId(),
            type: 'heading',
            content: oldData.section3.label,
            position: { x: 50, y: 50 },
            size: { width: pageSize.pixelWidth - 100, height: 60 },
            style: {
                fontSize: 28,
                fontWeight: 'bold',
                textAlign: 'center',
                color: '#1a1a1a',
            },
            pageIndex: pages.length,
            zIndex: 1,
        });
    }

    // Final message
    if (oldData.section3?.description) {
        backElements.push({
            id: generateElementId(),
            type: 'text',
            content: oldData.section3.description,
            position: { x: 50, y: 130 },
            size: { width: pageSize.pixelWidth - 100, height: 300 },
            style: {
                fontSize: 16,
                textAlign: 'center',
                color: '#333333',
                padding: '20px',
            },
            pageIndex: pages.length,
            zIndex: 2,
        });
    }

    // Service information
    if (oldData.section3?.service) {
        const { churchName, serviceDate, serviceTime } = oldData.section3.service;
        let serviceText = '';

        if (churchName) serviceText += `${churchName}\n`;
        if (serviceDate) serviceText += `${serviceDate}\n`;
        if (serviceTime) serviceText += `${serviceTime}`;

        if (serviceText) {
            backElements.push({
                id: generateElementId(),
                type: 'text',
                content: serviceText,
                position: { x: 50, y: 450 },
                size: { width: pageSize.pixelWidth - 100, height: 150 },
                style: {
                    fontSize: 18,
                    textAlign: 'center',
                    color: '#1a1a1a',
                    fontWeight: '500',
                },
                pageIndex: pages.length,
                zIndex: 3,
            });
        }
    }

    // QR Code
    if (oldData.qrCodeUrl) {
        backElements.push({
            id: generateElementId(),
            type: 'qrcode',
            content: oldData.qrCodeUrl,
            position: { x: pageSize.pixelWidth / 2 - 100, y: 650 },
            size: { width: 200, height: 200 },
            style: {},
            pageIndex: pages.length,
            zIndex: 4,
        });
    }

    pages.push({
        id: 'page-back',
        type: 'back',
        elements: backElements,
        backgroundColor: '#FFFFFF',
    });

    return {
        pages,
        pageSize: 'A4',
        showPageNumbers: oldData.showPageNumbers ?? true,
        qrCodeUrl: oldData.qrCodeUrl,
        publicSlug: oldData.publicSlug,
        type: oldData.type || 'booklet',
    };
}

/**
 * Convert template data back to old format (for backward compatibility if needed)
 */
export function convertToLegacyFormat(templateData: BookletTemplateData): OldBookletData {
    const coverPage = templateData.pages.find(p => p.type === 'cover');
    const contentPages = templateData.pages.filter(p => p.type === 'content');
    const backPage = templateData.pages.find(p => p.type === 'back');

    // Extract cover data
    const section1 = {
        heading: coverPage?.elements.find(el => el.type === 'heading')?.content || '',
        tagline: coverPage?.elements.find(el => el.type === 'text')?.content || '',
        image: coverPage?.elements.find(el => el.type === 'image')?.content || '',
        name: coverPage?.elements.find(el => el.type === 'name')?.content || '',
        DOB: '',
        DOD: '',
    };

    // Extract dates from date element
    const dateElement = coverPage?.elements.find(el => el.type === 'date');
    if (dateElement?.content) {
        const dates = dateElement.content.split('-').map(d => d.trim());
        section1.DOB = dates[0] || '';
        section1.DOD = dates[1] || '';
    }

    // Extract content pages
    const section2 = contentPages.map((page, index) => ({
        label: page.elements.find(el => el.type === 'heading')?.content || '',
        image: page.elements.find(el => el.type === 'image')?.content || '',
        description: page.elements.find(el => el.type === 'text')?.content || '',
        pageNumber: index + 2,
    }));

    // Extract back page data
    const section3 = {
        image: backPage?.elements.find(el => el.type === 'image')?.content || '',
        label: backPage?.elements.find(el => el.type === 'heading')?.content || '',
        description: backPage?.elements.find(el => el.type === 'text')?.content || '',
        service: {
            churchName: '',
            serviceDate: '',
            serviceTime: '',
        },
    };

    return {
        section1,
        section2,
        section3,
        qrCodeUrl: templateData.qrCodeUrl,
        showPageNumbers: templateData.showPageNumbers,
        publicSlug: templateData.publicSlug,
        type: templateData.type,
    };
}

/**
 * Check if data is in old format
 */
export function isOldFormat(data: any): boolean {
    return data && 'section1' in data && 'section2' in data && 'section3' in data;
}

/**
 * Check if data is in new template format
 */
export function isTemplateFormat(data: any): boolean {
    return data && 'pages' in data && Array.isArray(data.pages);
}
