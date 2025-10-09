'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import appServiceInstance from '@/app/services/AppServices';
import { 
    ExternalLink, User, Plus, Trash2, QrCode, FileText, 
    Upload, Image as ImageIcon, X, Facebook, Twitter, 
    Instagram, Mail, Phone, MapPin, Heart, Calendar,
    Clock, Book
} from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import QRCode from 'react-qr-code';

interface BookletData {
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
}

const ProfessionalBookletPage = () => {
    const router = useRouter();
    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    
    // Generate unique QR code URL
    const uniqueQrUrl = useMemo(() => {
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const uniqueId = obituaryId || `temp-${Date.now()}`;
        return `${baseUrl}/memorial/${uniqueId}`;
    }, [obituaryId]);

    const [bookletData, setBookletData] = useState<BookletData>({
        section1: {
            heading: 'In Loving Memory',
            tagline: 'A life that touches others goes on forever',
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
                description: 'After graduating as valedictorian from her high school, Margaret pursued her passion for education at Boston University, where she earned her degree in Elementary Education. Her teaching career spanned four decades, touching the lives of thousands of students. She was known for her innovative teaching methods and her ability to make every child feel special and capable. Many of her former students stayed in touch throughout the years, a testament to the profound impact she had on their lives.' 
            },
            { 
                label: 'Family and Love', 
                image: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80', 
                description: 'In 1968, Margaret married the love of her life, Robert Thompson, whom she met at a church social. Together they built a beautiful life, raising four children: Sarah, Michael, Jennifer, and David. Margaret was the heart of the family, organizing Sunday dinners, holiday celebrations, and creating traditions that will be carried on for generations.' 
            },
            { 
                label: 'Community Service', 
                image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80', 
                description: 'Margaret believed deeply in giving back to her community. She volunteered at the local food bank every Saturday morning for over 20 years, served on the library board, and organized annual charity drives for underprivileged children. Her church was central to her life, where she taught Sunday school and sang in the choir.' 
            },
            { 
                label: 'Passions and Hobbies', 
                image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80', 
                description: 'Beyond her professional and volunteer work, Margaret had many passions that brought her joy. She was an avid gardener, and her backyard was a paradise of roses, tulips, and vegetables that she lovingly tended. She was also an accomplished pianist, often playing at community events and family gatherings.' 
            }
        ],
        section3: {
            image: 'https://images.unsplash.com/photo-1516733725897-1aa73b87c8e8?w=800&q=80',
            label: 'Forever in Our Hearts',
            description: 'Margaret Elizabeth Thompson passed away peacefully on December 8, 2024, surrounded by her loving family. She faced her final illness with the same grace, courage, and dignity that characterized her entire life.'
        },
        showPageNumbers: true
    });

    const totalPages = bookletData.section2.length + 2; // Cover + content pages + back page

    // Page Components
    const BookletHeader = ({ pageNum }: { pageNum: number }) => (
        <div className="flex justify-between items-center px-8 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
                <img src="/img/logo-new.png" alt="Logo" className="h-8" />
                <div className="text-sm text-gray-600">
                    <div className="font-semibold">My Life, My Story</div>
                    <div className="text-xs">Digital Memorial</div>
                </div>
            </div>
            <div className="text-sm text-gray-500">
                Memorial Booklet
            </div>
        </div>
    );

    const BookletFooter = ({ pageNum, total }: { pageNum: number; total: number }) => (
        <div className="flex justify-between items-center px-8 py-4 border-t border-gray-200 mt-auto">
            <div className="text-xs text-gray-500">
                © 2025 My Life, My Story Obituary Services. All rights reserved.
            </div>
            <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">
                    Page {pageNum} of {total}
                </span>
            </div>
        </div>
    );

    // Cover Page (Page 1)
    const CoverPage = () => (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden" style={{ minHeight: '850px' }}>
            <div className="flex flex-col h-full">
                <BookletHeader pageNum={1} />
                
                <div className="flex-1 flex flex-col items-center justify-center p-12 bg-gradient-to-b from-white to-gray-50">
                    <div className="text-center space-y-6 max-w-2xl">
                        <div className="text-5xl font-serif text-gray-800 mb-4">
                            {bookletData.section1.heading}
                        </div>
                        
                        {bookletData.section1.image && (
                            <div className="relative w-72 h-72 mx-auto rounded-full overflow-hidden border-4 border-white shadow-2xl">
                                <img
                                    src={bookletData.section1.image}
                                    alt={bookletData.section1.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}
                        
                        <div className="space-y-3">
                            <h1 className="text-4xl font-bold text-gray-900">
                                {bookletData.section1.name}
                            </h1>
                            
                            <div className="flex items-center justify-center gap-6 text-lg text-gray-600">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    <span>{bookletData.section1.DOB}</span>
                                </div>
                                <span className="text-gray-400">—</span>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-5 h-5" />
                                    <span>{bookletData.section1.DOD}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="pt-8">
                            <div className="inline-flex items-center gap-2 text-gray-500">
                                <Heart className="w-5 h-5" />
                                <span className="italic text-lg">
                                    {bookletData.section1.tagline}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <BookletFooter pageNum={1} total={totalPages} />
            </div>
        </div>
    );

    // Content Pages (Pages 2-6)
    const ContentPage = ({ item, pageNum }: { item: any; pageNum: number }) => (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6" style={{ minHeight: '850px' }}>
            <div className="flex flex-col h-full">
                <BookletHeader pageNum={pageNum} />
                
                <div className="flex-1 p-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                        <Book className="w-6 h-6 text-blue-500" />
                        {item.label}
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {item.image && (
                            <div className="rounded-lg overflow-hidden shadow-md">
                                <img
                                    src={item.image}
                                    alt={item.label}
                                    className="w-full h-64 object-cover"
                                />
                            </div>
                        )}
                        
                        <div className={item.image ? '' : 'md:col-span-2'}>
                            <p className="text-gray-700 leading-relaxed text-justify">
                                {item.description}
                            </p>
                        </div>
                    </div>
                </div>
                
                <BookletFooter pageNum={pageNum} total={totalPages} />
            </div>
        </div>
    );

    // Back Page (Last Page)
    const BackPage = () => (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden" style={{ minHeight: '850px' }}>
            <div className="flex flex-col h-full">
                <BookletHeader pageNum={totalPages} />
                
                <div className="flex-1 p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Left Column - QR Code & Memorial Info */}
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <QrCode className="w-5 h-5" />
                                    Visit Online Memorial
                                </h3>
                                <div className="bg-gray-50 p-6 rounded-lg text-center">
                                    <QRCode 
                                        value={uniqueQrUrl} 
                                        size={180}
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                        viewBox={`0 0 256 256`}
                                        fgColor="#425586"
                                        bgColor="#ffffff"
                                    />
                                    <p className="text-xs text-gray-600 mt-3">
                                        Scan to view online memorial
                                    </p>
                                    <p className="text-xs font-mono text-gray-500 mt-1 break-all">
                                        {uniqueQrUrl}
                                    </p>
                                </div>
                            </div>
                            
                            {/* Contact Information */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 mb-3">Memorial Service</h3>
                                <div className="space-y-2 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        <span>{bookletData.section3.service.churchName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>{bookletData.section3.service.serviceDate}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        <span>{bookletData.section3.service.serviceTime}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Right Column - Final Message & Social */}
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800 mb-4">
                                    {bookletData.section3.label}
                                </h3>
                                <p className="text-gray-700 leading-relaxed text-sm">
                                    {bookletData.section3.description}
                                </p>
                            </div>
                            
                            {/* Memorial Fund Info */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="font-semibold text-gray-800 mb-2">Memorial Donations</h4>
                                <p className="text-sm text-gray-600">
                                    In lieu of flowers, donations may be made to the Margaret Thompson Memorial Scholarship Fund.
                                </p>
                            </div>
                            
                            {/* Social Media Links */}
                            <div>
                                <h4 className="font-semibold text-gray-800 mb-3">Share This Memorial</h4>
                                <div className="flex gap-3">
                                    <button className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                        <Facebook className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600">
                                        <Twitter className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700">
                                        <Instagram className="w-5 h-5" />
                                    </button>
                                    <button className="p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                                        <Mail className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            
                            {/* Disclaimer */}
                            <div className="border-t pt-4">
                                <p className="text-xs text-gray-500">
                                    <strong>Disclaimer:</strong> This memorial booklet was created with love and care. 
                                    The information contained herein is based on the memories and records available at 
                                    the time of creation. Any errors or omissions are unintentional.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <BookletFooter pageNum={totalPages} total={totalPages} />
            </div>
        </div>
    );

    // Navigation Controls
    const NavigationControls = () => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 sticky top-0 z-10">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <h2 className="text-lg font-semibold text-gray-800">Booklet Preview</h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg font-medium">
                            Page {currentPage} of {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        onClick={() => toast.success('Download functionality would be implemented here')}
                    >
                        Download PDF
                    </button>
                    <button 
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        onClick={() => window.print()}
                    >
                        Print
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">
            <div className="max-w-5xl mx-auto">
                <NavigationControls />
                
                {/* Render current page */}
                {currentPage === 1 && <CoverPage />}
                {currentPage > 1 && currentPage <= bookletData.section2.length + 1 && (
                    <ContentPage 
                        item={bookletData.section2[currentPage - 2]} 
                        pageNum={currentPage} 
                    />
                )}
                {currentPage === totalPages && <BackPage />}
                
                {/* Quick Page Navigation */}
                <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center gap-2 justify-center flex-wrap">
                        <span className="text-sm text-gray-600 mr-2">Jump to page:</span>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                                    currentPage === page
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfessionalBookletPage;