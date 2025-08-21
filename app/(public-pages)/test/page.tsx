"use client";

import React from 'react';
import Nav from '../../components/frontend/common-components/headerEnhanced';
import Footer from '../../components/frontend/common-components/Footer';

const TestPage = () => {
  const [scrollY, setScrollY] = React.useState(0);

  React.useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30">
      <Nav />
      
      {/* Test content to enable scrolling */}
      <div className="pt-32 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Navigation Scroll Test Page</h1>
          <p className="text-lg text-gray-600 mb-8">Scroll down to see the navigation shrink!</p>
          
          <div className="fixed top-32 right-6 bg-white p-4 rounded-lg shadow-lg z-40">
            <div className="text-sm font-mono">
              <div>Scroll Y: {scrollY}px</div>
              <div className={`mt-2 ${scrollY > 10 ? 'text-green-600' : 'text-gray-400'}`}>
                Navigation: {scrollY > 10 ? 'COMPACT' : 'EXPANDED'}
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="p-6 bg-white rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-2">Section {i + 1}</h2>
                <p className="text-gray-600">
                  This is test content to enable scrolling. The navigation should shrink dramatically when you scroll down.
                  Watch the logo shrink from 120px to 60px, the padding reduce, and all elements become more compact.
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default TestPage;