import React from 'react';
import { BookletTemplateData, BookletPage, BookletElement, ImageFrameType } from './EditableBookletTemplate';
import QRCode from 'react-qr-code';

interface BookletTemplateRendererProps {
    page: BookletPage;
    content: any; // The obituary content to populate
    pageSize?: 'A4' | 'A5';
    publicSlug?: string;
}

export const BookletTemplateRenderer: React.FC<BookletTemplateRendererProps> = ({
    page,
    content,
    pageSize = 'A4',
    publicSlug
}) => {
    // Helper to map content based on element type
    const getMappedContent = (element: BookletElement): string => {
        switch (element.type) {
            case 'name':
                return content?.section1?.name || element.content;
            case 'date':
                return `${content?.section1?.DOB || ''} - ${content?.section1?.DOD || ''}`;
            // Add more mappings as needed based on how content is structured
            case 'heading':
                return content?.section1?.heading || element.content;
            default:
                return element.content;
        }
    };

    const getFrameStyles = (frameShape?: ImageFrameType): React.CSSProperties => {
        switch (frameShape) {
            case 'square':
                return { borderRadius: '0', clipPath: 'none' };
            case 'rounded':
                return { borderRadius: '12px', clipPath: 'none' };
            case 'oval':
                return { borderRadius: '50%', clipPath: 'none' };
            case 'circle':
                return {
                    borderRadius: '50%',
                    clipPath: 'circle(50% at 50% 50%)',
                    WebkitClipPath: 'circle(50% at 50% 50%)'
                };
            case 'roundedRectangle':
                return { borderRadius: '24px', clipPath: 'none' };
            case 'vignette':
                return {
                    borderRadius: '8px',
                    maskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
                };
            case 'featheredEdge':
                return {
                    borderRadius: '16px',
                    maskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
                    boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)'
                };
            case 'cathedral':
                return {
                    clipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
                    WebkitClipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
                };
            case 'cross':
                return {
                    clipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
                    WebkitClipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
                };
            case 'halo':
                return {
                    borderRadius: '50%',
                    boxShadow: '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
                    border: '2px solid rgba(255, 255, 255, 0.8)'
                };
            case 'arched':
                return {
                    borderRadius: '50% 50% 8px 8px',
                    clipPath: 'none'
                };
            case 'none':
            default:
                return { borderRadius: '8px', clipPath: 'none' };
        }
    };

    return (
        <div className="relative w-full h-full overflow-hidden"
            style={{
                backgroundColor: page.backgroundColor || 'transparent'
            }}>
            {page.backgroundImage && (
                <img
                    src={page.backgroundImage}
                    alt="Background"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{ zIndex: 0 }}
                />
            )}

            {page.elements.map((element) => {
                const elementContent = getMappedContent(element);

                const elementStyle: React.CSSProperties = {
                    position: 'absolute',
                    left: `${element.position.x}px`,
                    top: `${element.position.y}px`,
                    width: `${element.size.width}px`,
                    height: `${element.size.height}px`,
                    zIndex: element.zIndex,
                    ...element.style,
                    // For images and graphics, force transparent background and no border
                    ...(element.type === 'image' || element.type === 'graphic' ? {
                        backgroundColor: 'transparent',
                        border: 'none',
                    } : {}),
                };

                return (
                    <div key={element.id} style={elementStyle}>
                        {element.type === 'text' || element.type === 'heading' || element.type === 'name' || element.type === 'date' ? (
                            <div style={{
                                width: '100%',
                                height: '100%',
                                wordWrap: 'break-word',
                                padding: element.style?.padding || '8px',
                                boxSizing: 'border-box',
                            }}>
                                {elementContent}
                            </div>
                        ) : element.type === 'image' || element.type === 'graphic' ? (
                            <div style={{
                                width: '100%',
                                height: '100%',
                                overflow: 'hidden',
                                ...getFrameStyles(element.frameShape),
                            }}>
                                <img
                                    src={element.content}
                                    alt="Element"
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: element.type === 'graphic' ? 'contain' : 'cover',
                                    }}
                                />
                            </div>
                        ) : element.type === 'qrcode' ? (
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <QRCode
                                    value={element.content || (publicSlug ? `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${publicSlug}` : 'https://myliifemystory.com')}
                                    size={Math.min(element.size.width, element.size.height) - 10}
                                    fgColor="#425586"
                                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                />
                            </div>
                        ) : null}
                    </div>
                );
            })}
        </div>
    );
};
