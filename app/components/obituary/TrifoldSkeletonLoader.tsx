
import React from 'react';

const TrifoldSkeletonLoader = () => {
    return (
        <div className="flex h-screen w-full bg-gray-100 overflow-hidden">
            {/* Sidebar Skeleton */}
            <div className="w-80 h-full bg-white border-r border-gray-200 p-4 flex flex-col gap-4 hidden md:flex shrink-0">
                <div className="h-8 bg-gray-200 rounded animate-pulse w-3/4 mb-4"></div>
                
                {/* Tabs */}
                <div className="flex gap-2 mb-4">
                    <div className="h-8 bg-gray-200 rounded animate-pulse flex-1"></div>
                    <div className="h-8 bg-gray-200 rounded animate-pulse flex-1"></div>
                </div>

                {/* Accordion Items */}
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="space-y-2">
                        <div className="h-10 bg-gray-200 rounded animate-pulse w-full"></div>
                    </div>
                ))}
            </div>

            {/* Main Content Skeleton */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Header Skeleton */}
                <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
                    <div className="flex flex-col gap-2">
                         <div className="h-6 bg-gray-200 rounded animate-pulse w-48"></div>
                         <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                    </div>
                    
                    <div className="flex gap-2">
                        <div className="h-9 bg-gray-200 rounded animate-pulse w-24"></div>
                        <div className="h-9 bg-gray-200 rounded animate-pulse w-24"></div>
                    </div>
                </div>

                {/* Canvas Skeleton */}
                <div className="flex-1 overflow-auto bg-gray-100 p-8 flex items-center justify-center">
                    <div className="w-full max-w-[1200px] h-[600px] border border-gray-200 bg-white shadow-sm flex">
                        
                        {/* Panel 1 */}
                        <div className="flex-1 border-r border-gray-100 p-4 flex flex-col gap-4">
                             <div className="h-40 bg-gray-200 rounded animate-pulse w-full mb-2"></div>
                             <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4 mx-auto"></div>
                             <div className="space-y-2">
                                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                                <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                                <div className="h-4 bg-gray-200 rounded animate-pulse w-4/6"></div>
                             </div>
                        </div>

                        {/* Panel 2 */}
                        <div className="flex-1 border-r border-gray-100 p-4 flex flex-col gap-4">
                             <div className="h-32 bg-gray-200 rounded animate-pulse w-32 h-32 rounded-full mx-auto mb-2"></div>
                             <div className="h-8 bg-gray-200 rounded animate-pulse w-3/4 mx-auto"></div>
                             <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2 mx-auto"></div>
                             <div className="space-y-2 mt-4">
                                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                                <div className="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
                                <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                             </div>
                        </div>

                        {/* Panel 3 */}
                        <div className="flex-1 p-4 flex flex-col gap-4">
                             <div className="h-6 bg-gray-200 rounded animate-pulse w-1/2 mb-2"></div>
                             <div className="space-y-3">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="flex gap-2">
                                        <div className="h-4 bg-gray-200 rounded animate-pulse w-4"></div>
                                        <div className="h-4 bg-gray-200 rounded animate-pulse flex-1"></div>
                                    </div>
                                ))}
                             </div>
                             <div className="mt-auto h-32 bg-gray-200 rounded animate-pulse w-full"></div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrifoldSkeletonLoader;
