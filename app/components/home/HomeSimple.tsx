'use client';
import React from 'react';

const HomeSimple = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">My Life My Story</h1>
            <nav className="space-x-6">
              <a href="/login" className="text-gray-600 hover:text-blue-600">Login</a>
              <a href="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Sign Up</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-800 mb-6">
            Preserve Your Legacy
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Create a beautiful digital memorial that celebrates your life story and preserves precious memories for generations to come.
          </p>
          <div className="space-x-4">
            <a href="/signup" className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-blue-700">
              Get Started
            </a>
            <a href="/login" className="inline-block border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg hover:border-gray-400">
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-800 mb-12">
            How It Works
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📝</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Create Your Story</h4>
              <p className="text-gray-600">Record videos, write memories, and upload photos to build your digital legacy.</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">👥</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Assign Trusted Contacts</h4>
              <p className="text-gray-600">Choose who can access and manage your memorial when the time comes.</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🌟</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Preserve Forever</h4>
              <p className="text-gray-600">Your memories are securely stored and shared according to your wishes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold mb-4">
            Start Preserving Your Legacy Today
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Join thousands who are creating meaningful digital memorials for their loved ones.
          </p>
          <a href="/signup" className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100">
            Create Your Memorial
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p>&copy; 2024 My Life My Story. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default HomeSimple;