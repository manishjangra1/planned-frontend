'use client';

import React, { useState } from 'react';
import { Search, X, Flower, Cross, Heart, Star, Circle, Square } from 'lucide-react';

interface Graphic {
  id: string;
  name: string;
  category: string;
  url: string;
  thumbnail?: string;
}

interface GraphicsLibraryProps {
  onSelectGraphic: (url: string) => void;
  onClose: () => void;
}

// Predefined graphics library
const GRAPHICS: Graphic[] = [
  // Borders & Frames
  {
    id: 'border-1',
    name: 'Classic Border',
    category: 'borders',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Crect x="10" y="10" width="180" height="180" fill="none" stroke="%23000" stroke-width="2"/%3E%3C/svg%3E',
  },
  {
    id: 'border-2',
    name: 'Double Border',
    category: 'borders',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Crect x="10" y="10" width="180" height="180" fill="none" stroke="%23000" stroke-width="2"/%3E%3Crect x="15" y="15" width="170" height="170" fill="none" stroke="%23000" stroke-width="1"/%3E%3C/svg%3E',
  },
  {
    id: 'border-3',
    name: 'Rounded Border',
    category: 'borders',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Crect x="10" y="10" width="180" height="180" rx="20" fill="none" stroke="%23000" stroke-width="2"/%3E%3C/svg%3E',
  },
  
  // Dividers
  {
    id: 'divider-1',
    name: 'Simple Line',
    category: 'dividers',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 20"%3E%3Cline x1="0" y1="10" x2="200" y2="10" stroke="%23000" stroke-width="2"/%3E%3C/svg%3E',
  },
  {
    id: 'divider-2',
    name: 'Double Line',
    category: 'dividers',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 20"%3E%3Cline x1="0" y1="7" x2="200" y2="7" stroke="%23000" stroke-width="2"/%3E%3Cline x1="0" y1="13" x2="200" y2="13" stroke="%23000" stroke-width="1"/%3E%3C/svg%3E',
  },
  {
    id: 'divider-3',
    name: 'Decorative Line',
    category: 'dividers',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 20"%3E%3Cline x1="0" y1="10" x2="80" y2="10" stroke="%23000" stroke-width="1"/%3E%3Ccircle cx="100" cy="10" r="5" fill="%23000"/%3E%3Cline x1="120" y1="10" x2="200" y2="10" stroke="%23000" stroke-width="1"/%3E%3C/svg%3E',
  },

  // Religious Symbols
  {
    id: 'cross-1',
    name: 'Simple Cross',
    category: 'religious',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpath d="M45 10 L45 40 L15 40 L15 60 L45 60 L45 90 L55 90 L55 60 L85 60 L85 40 L55 40 L55 10 Z" fill="%23000"/%3E%3C/svg%3E',
  },
  {
    id: 'cross-2',
    name: 'Ornate Cross',
    category: 'religious',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpath d="M45 5 L45 35 L15 35 L15 65 L45 65 L45 95 L55 95 L55 65 L85 65 L85 35 L55 35 L55 5 Z" fill="none" stroke="%23000" stroke-width="3"/%3E%3Ccircle cx="50" cy="50" r="8" fill="%23000"/%3E%3C/svg%3E',
  },

  // Decorative Elements
  {
    id: 'flower-1',
    name: 'Simple Flower',
    category: 'decorative',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="30" r="15" fill="%23ddd"/%3E%3Ccircle cx="70" cy="50" r="15" fill="%23ddd"/%3E%3Ccircle cx="50" cy="70" r="15" fill="%23ddd"/%3E%3Ccircle cx="30" cy="50" r="15" fill="%23ddd"/%3E%3Ccircle cx="50" cy="50" r="12" fill="%23ffd700"/%3E%3C/svg%3E',
  },
  {
    id: 'heart-1',
    name: 'Heart',
    category: 'decorative',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpath d="M50 85 C50 85 15 60 15 40 C15 25 25 15 35 15 C42 15 48 20 50 25 C52 20 58 15 65 15 C75 15 85 25 85 40 C85 60 50 85 50 85 Z" fill="%23ff6b6b"/%3E%3C/svg%3E',
  },
  {
    id: 'dove-1',
    name: 'Dove',
    category: 'decorative',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpath d="M20 50 Q30 30 50 40 Q70 35 80 50 L70 55 Q60 45 50 50 Q40 45 30 55 Z" fill="%23fff" stroke="%23000" stroke-width="2"/%3E%3Ccircle cx="55" cy="42" r="2" fill="%23000"/%3E%3C/svg%3E',
  },
  {
    id: 'star-1',
    name: 'Star',
    category: 'decorative',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpath d="M50 10 L60 40 L90 40 L65 60 L75 90 L50 70 L25 90 L35 60 L10 40 L40 40 Z" fill="%23ffd700"/%3E%3C/svg%3E',
  },

  // Corner Ornaments
  {
    id: 'corner-1',
    name: 'Corner Flourish',
    category: 'corners',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpath d="M10 10 Q30 10 30 30 Q30 50 50 50" fill="none" stroke="%23000" stroke-width="2"/%3E%3Cpath d="M10 10 Q10 30 30 30" fill="none" stroke="%23000" stroke-width="1"/%3E%3C/svg%3E',
  },
  {
    id: 'corner-2',
    name: 'Floral Corner',
    category: 'corners',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="20" cy="20" r="8" fill="%23ddd"/%3E%3Ccircle cx="40" cy="20" r="6" fill="%23ddd"/%3E%3Ccircle cx="20" cy="40" r="6" fill="%23ddd"/%3E%3Cpath d="M10 10 Q50 10 50 50" fill="none" stroke="%23888" stroke-width="1"/%3E%3C/svg%3E',
  },

  // Backgrounds
  {
    id: 'pattern-1',
    name: 'Dots Pattern',
    category: 'backgrounds',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse"%3E%3Ccircle cx="10" cy="10" r="2" fill="%23ddd"/%3E%3C/pattern%3E%3Crect width="100" height="100" fill="url(%23dots)"/%3E%3C/svg%3E',
  },
  {
    id: 'pattern-2',
    name: 'Lines Pattern',
    category: 'backgrounds',
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Cpattern id="lines" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse"%3E%3Cline x1="0" y1="0" x2="0" y2="10" stroke="%23ddd" stroke-width="1"/%3E%3C/pattern%3E%3Crect width="100" height="100" fill="url(%23lines)"/%3E%3C/svg%3E',
  },
];

const CATEGORIES = [
  { id: 'all', name: 'All', icon: Square },
  { id: 'borders', name: 'Borders', icon: Square },
  { id: 'dividers', name: 'Dividers', icon: Circle },
  { id: 'religious', name: 'Religious', icon: Cross },
  { id: 'decorative', name: 'Decorative', icon: Flower },
  { id: 'corners', name: 'Corners', icon: Star },
  { id: 'backgrounds', name: 'Backgrounds', icon: Square },
];

const GraphicsLibrary: React.FC<GraphicsLibraryProps> = ({ onSelectGraphic, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter graphics
  const filteredGraphics = GRAPHICS.filter(graphic => {
    const matchesCategory = selectedCategory === 'all' || graphic.category === selectedCategory;
    const matchesSearch = graphic.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">Graphics Library</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search graphics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="p-4 border-b border-gray-200 overflow-x-auto">
          <div className="flex gap-2">
            {CATEGORIES.map(category => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === category.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{category.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Graphics Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredGraphics.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Search className="w-12 h-12 mb-2" />
              <p>No graphics found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredGraphics.map(graphic => (
                <button
                  key={graphic.id}
                  onClick={() => {
                    onSelectGraphic(graphic.url);
                    onClose();
                  }}
                  className="group relative aspect-square bg-gray-50 rounded-lg border-2 border-gray-200 hover:border-blue-500 transition-all overflow-hidden"
                >
                  <img
                    src={graphic.thumbnail || graphic.url}
                    alt={graphic.name}
                    className="w-full h-full object-contain p-4"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs font-medium text-center truncate">
                      {graphic.name}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <p className="text-sm text-gray-600 text-center">
            Click on a graphic to add it to your booklet
          </p>
        </div>
      </div>
    </div>
  );
};

export default GraphicsLibrary;
