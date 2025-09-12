'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { Upload, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function TestUploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState<any[]>([]);

  const addResult = (test: string, success: boolean, message: string, details?: any) => {
    setTestResults(prev => [...prev, { test, success, message, details, timestamp: new Date().toISOString() }]);
  };

  const testAuth = async () => {
    const token = Cookies.get('token');
    if (token) {
      addResult('Authentication', true, 'Token found in cookies', { tokenLength: token.length });
      return true;
    } else {
      addResult('Authentication', false, 'No token found. Please login first.');
      return false;
    }
  };

  const testTextUpload = async () => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('title', 'Test Text Upload ' + Date.now());
      formData.append('description', 'This is a test description');
      formData.append('textContent', 'This is test text content created at ' + new Date().toLocaleString());
      formData.append('contentType', 'text');

      console.log('Sending FormData:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      const response = await appServiceInstance.addMedia(formData);
      console.log('Response:', response);

      if (response?.status === 201 || response?.status === 200) {
        addResult('Text Upload', true, 'Successfully uploaded text content', response.data);
        toast.success('Text uploaded successfully!');
        return true;
      } else {
        addResult('Text Upload', false, `Failed with status ${response?.status}`, response?.data);
        toast.error('Upload failed');
        return false;
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      addResult('Text Upload', false, error.message, error.response?.data);
      toast.error('Upload error: ' + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const testImageUpload = async () => {
    try {
      setLoading(true);
      
      // Create a simple 1x1 pixel image blob
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 100;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#425586';
        ctx.fillRect(0, 0, 100, 100);
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.fillText('TEST', 20, 55);
      }
      
      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => resolve(blob!), 'image/png');
      });
      
      const file = new File([blob], 'test-image.png', { type: 'image/png' });
      
      const formData = new FormData();
      formData.append('title', 'Test Image Upload ' + Date.now());
      formData.append('description', 'Test image description');
      formData.append('file', file);
      formData.append('contentType', 'image');

      console.log('Sending image FormData:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
      }

      const response = await appServiceInstance.addMedia(formData);
      console.log('Image Response:', response);

      if (response?.status === 201 || response?.status === 200) {
        addResult('Image Upload', true, 'Successfully uploaded image', response.data);
        toast.success('Image uploaded successfully!');
        return true;
      } else {
        addResult('Image Upload', false, `Failed with status ${response?.status}`, response?.data);
        toast.error('Image upload failed');
        return false;
      }
    } catch (error: any) {
      console.error('Image upload error:', error);
      addResult('Image Upload', false, error.message, error.response?.data);
      toast.error('Image upload error: ' + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const testMultipleImageUpload = async () => {
    try {
      setLoading(true);
      
      // Create multiple test image files
      const createTestImage = (text: string, color: string) => {
        const canvas = document.createElement('canvas');
        canvas.width = 100;
        canvas.height = 100;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 100, 100);
          ctx.fillStyle = 'white';
          ctx.font = '16px Arial';
          ctx.fillText(text, 10, 55);
        }
        
        return new Promise<Blob>((resolve) => {
          canvas.toBlob((blob) => resolve(blob!), 'image/png');
        });
      };
      
      const blob1 = await createTestImage('IMG1', '#425586');
      const blob2 = await createTestImage('IMG2', '#4A90E2');
      const blob3 = await createTestImage('IMG3', '#50C878');
      
      const file1 = new File([blob1], 'test-image-1.png', { type: 'image/png' });
      const file2 = new File([blob2], 'test-image-2.png', { type: 'image/png' });
      const file3 = new File([blob3], 'test-image-3.png', { type: 'image/png' });
      
      const formData = new FormData();
      formData.append('title', 'Test Multiple Images Upload ' + Date.now());
      formData.append('description', 'Test multiple images upload description');
      formData.append('contentType', 'image');
      formData.append('files', file1);
      formData.append('files', file2);
      formData.append('files', file3);

      console.log('Sending multiple images FormData:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value instanceof File ? `File: ${value.name}` : value);
      }

      const response = await appServiceInstance.addMultipleMedia(formData);
      console.log('Multiple Images Response:', response);

      if (response?.status === 201 || response?.status === 200) {
        addResult('Multiple Images Upload', true, 'Successfully uploaded 3 images', response.data);
        toast.success('Multiple images uploaded successfully!');
        return true;
      } else {
        addResult('Multiple Images Upload', false, `Failed with status ${response?.status}`, response?.data);
        toast.error('Multiple images upload failed');
        return false;
      }
    } catch (error: any) {
      console.error('Multiple images upload error:', error);
      addResult('Multiple Images Upload', false, error.message, error.response?.data);
      toast.error('Multiple images upload error: ' + error.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const runAllTests = async () => {
    setTestResults([]);
    
    // Test 1: Check authentication
    const isAuthenticated = await testAuth();
    
    if (!isAuthenticated) {
      toast.error('Please login first to continue tests');
      return;
    }

    // Test 2: Upload text content
    await testTextUpload();
    
    // Test 3: Upload single image
    await testImageUpload();
    
    // Test 4: Upload multiple images
    await testMultipleImageUpload();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold mb-6">Media Upload Test Page</h1>
        
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            This page tests the media upload functionality. Make sure you're logged in before running tests.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <button
            onClick={runAllTests}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Run All Tests'}
          </button>
          
          <button
            onClick={testMultipleImageUpload}
            disabled={loading}
            className="px-6 py-3 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 transition-all disabled:opacity-50"
          >
            {loading ? 'Testing...' : 'Test Multiple Upload'}
          </button>
          
          <button
            onClick={() => router.push('/login')}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
          >
            Go to Login
          </button>
          
          <button
            onClick={() => router.push('/gallery')}
            className="px-6 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-all"
          >
            Go to Gallery
          </button>
        </div>

        {/* Test Results */}
        {testResults.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold mb-3">Test Results:</h2>
            {testResults.map((result, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${
                  result.success 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {result.success ? (
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  )}
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{result.test}</h3>
                    <p className={`text-sm ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                      {result.message}
                    </p>
                    
                    {result.details && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs text-gray-600 hover:text-gray-800">
                          Show Details
                        </summary>
                        <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                          {JSON.stringify(result.details, null, 2)}
                        </pre>
                      </details>
                    )}
                    
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(result.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-semibold mb-1">Instructions:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Make sure the backend server is running on port 8080</li>
                <li>Login first through the login page if you haven't already</li>
                <li>Click "Run All Tests" to test media upload functionality</li>
                <li>Check the browser console for detailed logs</li>
                <li>Green results mean success, red means failure</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}