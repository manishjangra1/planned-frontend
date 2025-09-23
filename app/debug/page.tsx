'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';

export default function DebugPage() {
  const [cookies, setCookies] = useState<any>({});
  const [localData, setLocalData] = useState<any>({});

  useEffect(() => {
    // Get all cookies
    const allCookies = Cookies.get();
    setCookies(allCookies);

    // Get localStorage data
    const localStorage = window.localStorage;
    const localStorageData: any = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) {
        try {
          localStorageData[key] = localStorage.getItem(key);
        } catch {
          localStorageData[key] = 'Error reading value';
        }
      }
    }
    setLocalData(localStorageData);
  }, []);

  const testLogin = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: 'admin@test.com',
          password: 'Admin123'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Set cookies as the helper function would
        const cookieOptions = {
          path: "/",
          sameSite: "strict" as const,
          secure: process.env.NODE_ENV === "production"
        };
        
        Cookies.set("token", data.data.accessToken, cookieOptions);
        Cookies.set("expiryTime", data.data.expiresIn, cookieOptions);
        Cookies.set("role", data.data.user.role, cookieOptions);
        
        alert('Login successful! Cookies have been set. Refresh the page to see them.');
        window.location.reload();
      } else {
        alert('Login failed: ' + data.message);
      }
    } catch (error: any) {
      alert('Error: ' + error.message);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Debug Page</h1>
      
      <h2>Cookies:</h2>
      <pre>{JSON.stringify(cookies, null, 2)}</pre>
      
      <h2>LocalStorage:</h2>
      <pre>{JSON.stringify(localData, null, 2)}</pre>
      
      <h2>Test Login:</h2>
      <button 
        onClick={testLogin}
        style={{
          padding: '10px 20px',
          backgroundColor: '#425586',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Test Login (admin@test.com)
      </button>
      
      <h2>Navigation Test:</h2>
      <div style={{ marginTop: '10px' }}>
        <a href="/content-manage" style={{ marginRight: '10px' }}>Go to Content Manage (Admin)</a>
        <a href="/profile-settings" style={{ marginRight: '10px' }}>Go to Profile Settings (User)</a>
        <a href="/login">Go to Login</a>
      </div>
    </div>
  );
}