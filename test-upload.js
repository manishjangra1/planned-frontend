#!/usr/bin/env node

/**
 * Test script for large file uploads
 * Usage: node test-upload.js [file-path] [server-url]
 */

const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const fetch = require('node-fetch');

// Configuration
const DEFAULT_SERVER_URL = 'http://localhost:3000';
const TEST_FILE_SIZES = [10, 50, 100, 200, 500]; // MB

async function createTestFile(sizeInMB) {
  const sizeInBytes = sizeInMB * 1024 * 1024;
  const testFilePath = path.join(__dirname, `test-file-${sizeInMB}mb.bin`);
  
  console.log(`Creating test file: ${sizeInMB}MB...`);
  
  // Create a file with random data
  const buffer = Buffer.alloc(sizeInBytes);
  for (let i = 0; i < buffer.length; i++) {
    buffer[i] = Math.floor(Math.random() * 256);
  }
  
  fs.writeFileSync(testFilePath, buffer);
  console.log(`✅ Created test file: ${testFilePath}`);
  return testFilePath;
}

async function testUpload(filePath, serverUrl, contentType = 'video') {
  const form = new FormData();
  
  // Add file to form
  form.append('file', fs.createReadStream(filePath));
  form.append('contentType', contentType);
  form.append('title', `Test Upload ${path.basename(filePath)}`);
  form.append('description', `Testing upload of ${path.basename(filePath)}`);
  
  const startTime = Date.now();
  
  try {
    console.log(`📤 Uploading ${path.basename(filePath)} to ${serverUrl}/api/media...`);
    
    const response = await fetch(`${serverUrl}/api/media`, {
      method: 'POST',
      body: form,
      headers: {
        // Add authorization header if needed
        // 'Authorization': 'Bearer your-token-here'
      }
    });
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    
    if (response.ok) {
      const result = await response.json();
      console.log(`✅ Upload successful! Duration: ${duration}s`);
      console.log(`   Response:`, result);
      return { success: true, duration, status: response.status };
    } else {
      const errorText = await response.text();
      console.log(`❌ Upload failed! Status: ${response.status}`);
      console.log(`   Error:`, errorText);
      return { success: false, status: response.status, error: errorText };
    }
  } catch (error) {
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    console.log(`❌ Upload error after ${duration}s:`, error.message);
    return { success: false, error: error.message, duration };
  }
}

async function cleanupTestFiles() {
  console.log('🧹 Cleaning up test files...');
  const files = fs.readdirSync(__dirname).filter(file => file.startsWith('test-file-') && file.endsWith('.bin'));
  
  for (const file of files) {
    try {
      fs.unlinkSync(path.join(__dirname, file));
      console.log(`   Deleted: ${file}`);
    } catch (error) {
      console.log(`   Failed to delete ${file}:`, error.message);
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const filePath = args[0];
  const serverUrl = args[1] || DEFAULT_SERVER_URL;
  
  console.log('🚀 Starting file upload tests...');
  console.log(`   Server: ${serverUrl}`);
  console.log(`   File: ${filePath || 'Will create test files'}`);
  console.log('');
  
  const results = [];
  
  try {
    if (filePath) {
      // Test with provided file
      if (!fs.existsSync(filePath)) {
        console.log(`❌ File not found: ${filePath}`);
        process.exit(1);
      }
      
      const stats = fs.statSync(filePath);
      const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`📁 Testing with file: ${path.basename(filePath)} (${sizeInMB}MB)`);
      
      const result = await testUpload(filePath, serverUrl);
      results.push({ file: path.basename(filePath), size: sizeInMB, ...result });
    } else {
      // Test with generated files of different sizes
      for (const sizeInMB of TEST_FILE_SIZES) {
        const testFilePath = await createTestFile(sizeInMB);
        
        try {
          const result = await testUpload(testFilePath, serverUrl);
          results.push({ file: path.basename(testFilePath), size: sizeInMB, ...result });
          
          // Clean up after each test
          fs.unlinkSync(testFilePath);
        } catch (error) {
          console.log(`❌ Test failed for ${sizeInMB}MB:`, error.message);
          results.push({ file: path.basename(testFilePath), size: sizeInMB, success: false, error: error.message });
        }
        
        // Wait between tests
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Print summary
    console.log('\n📊 Test Results Summary:');
    console.log('='.repeat(50));
    
    results.forEach(result => {
      const status = result.success ? '✅' : '❌';
      const duration = result.duration ? ` (${result.duration}s)` : '';
      const error = result.error ? ` - ${result.error}` : '';
      console.log(`${status} ${result.file} (${result.size}MB)${duration}${error}`);
    });
    
    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;
    console.log(`\n📈 Success Rate: ${successCount}/${totalCount} (${((successCount/totalCount)*100).toFixed(1)}%)`);
    
    if (successCount === totalCount) {
      console.log('🎉 All tests passed! Your server is configured correctly for large file uploads.');
    } else {
      console.log('⚠️  Some tests failed. Check your server configuration for file size limits.');
    }
    
  } catch (error) {
    console.log('❌ Test script error:', error.message);
    process.exit(1);
  } finally {
    // Cleanup
    await cleanupTestFiles();
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n🛑 Test interrupted. Cleaning up...');
  await cleanupTestFiles();
  process.exit(0);
});

// Run the tests
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { testUpload, createTestFile, cleanupTestFiles };
