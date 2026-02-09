'use client';

import React, { useState } from 'react';

export default function SimpleTestPage() {
    const [testState, setTestState] = useState('');
    const [error, setError] = useState('');

    const testStateUpdate = () => {
        try {
            console.log('Testing state update...');
            const testUrl = 'https://amitoj-my-life-my-story.s3.us-east-1.amazonaws.com/obituary/test/image.jpg';
            console.log('Setting URL:', testUrl);
            setTestState(testUrl);
            console.log('State updated successfully');
        } catch (err: any) {
            console.error('Error updating state:', err);
            setError(err.message);
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">Simple State Test</h1>
            
            <button
                onClick={testStateUpdate}
                className="px-4 py-2 bg-blue-500 text-white rounded"
            >
                Test State Update
            </button>

            {testState && (
                <div className="mt-4 p-4 bg-green-100 rounded">
                    <p>State updated successfully!</p>
                    <p className="text-sm break-all">{testState}</p>
                </div>
            )}

            {error && (
                <div className="mt-4 p-4 bg-red-100 rounded">
                    <p>Error: {error}</p>
                </div>
            )}
        </div>
    );
}