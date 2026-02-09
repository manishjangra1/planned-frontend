// Test script to verify media upload API
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

async function testTextUpload() {
  try {
    console.log('Testing text media upload to backend...');
    
    const formData = new FormData();
    formData.append('title', 'Test Text Content');
    formData.append('description', 'This is a test description');
    formData.append('textContent', 'This is test text content that should be saved');
    
    // You'll need to get a valid token first by logging in
    // For now, let's test if the endpoint is reachable
    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL || ''}/file-manager/media`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          // Add your auth token here after logging in
          // 'Authorization': 'Bearer YOUR_TOKEN_HERE'
        }
      }
    );
    
    console.log('Response:', response.data);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
    if (error.response && error.response.status === 401) {
      console.log('\n⚠️  Need to authenticate first. Please login through the UI to get a valid token.');
    }
  }
}

async function testLogin() {
  try {
    console.log('Testing login endpoint...');
    
    const response = await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL || ''}/auth/login`,
      {
        email: 'test@example.com', // Replace with your test credentials
        password: 'password123'
      }
    );
    
    console.log('Login response:', response.data);
    if (response.data.token) {
      console.log('Token received:', response.data.token);
      return response.data.token;
    }
  } catch (error) {
    console.error('Login error:', error.response ? error.response.data : error.message);
  }
}

// Test the connection
async function testConnection() {
  try {
    console.log('Testing backend connection...');
    const response = await axios.get(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/health`);
    console.log('✅ Backend is running:', response.data);
    console.log('');
  } catch (error) {
    console.error('❌ Backend is not accessible:', error.message);
  }
}

async function main() {
  await testConnection();
  
  // Uncomment and add your credentials to test login
  // const token = await testLogin();
  
  // Test upload (will fail without auth)
  await testTextUpload();
}

main();