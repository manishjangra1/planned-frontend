# 🚨 QUICK FIX: 413 Request Entity Too Large Error

## Immediate Actions Required

### 1. **If using Vercel:**
- The `vercel.json` file has been created with proper configuration
- Redeploy your application

### 2. **If using Nginx:**
```bash
# Edit your nginx configuration
sudo nano /etc/nginx/nginx.conf

# Add this line in the http block:
client_max_body_size 500M;

# Restart nginx
sudo systemctl restart nginx
```

### 3. **If using Apache:**
```bash
# Edit your .htaccess file or virtual host
# Add this line:
LimitRequestBody 524288000  # 500MB in bytes

# Or in php.ini:
upload_max_filesize = 500M
post_max_size = 500M
```

### 4. **If using Docker:**
```bash
# Use the provided docker-compose.yml
docker-compose up -d
```

## Test Your Fix

### Option 1: Use the test script
```bash
# Install dependencies
npm install form-data node-fetch

# Test with different file sizes
npm run test:upload

# Test with a specific large file
npm run test:upload:large
```

### Option 2: Manual test
```bash
# Create a test file
dd if=/dev/zero of=test-50mb.bin bs=1M count=50

# Test upload
curl -X POST \
  -F "file=@test-50mb.bin" \
  -F "contentType=video" \
  -F "title=Test Upload" \
  -F "description=Testing 50MB upload" \
  https://your-domain.com/api/media
```

## Common Deployment Platforms

### Vercel
- ✅ Configuration added to `vercel.json`
- Just redeploy your application

### Netlify
- Add to `netlify.toml`:
```toml
[build.environment]
  NODE_VERSION = "18"
  
[[headers]]
  for = "/api/*"
  [headers.values]
    Access-Control-Allow-Origin = "*"
    Access-Control-Allow-Methods = "GET, POST, PUT, DELETE, OPTIONS"
    Access-Control-Allow-Headers = "Content-Type, Authorization"
```

### Railway
- Set environment variable: `NODE_OPTIONS=--max-old-space-size=4096`
- Railway has a 100MB limit by default, contact support for higher limits

### DigitalOcean App Platform
- Add to your app spec:
```yaml
services:
- name: web
  source_dir: /
  github:
    repo: your-repo
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_OPTIONS
    value: --max-old-space-size=4096
```

## Verification Steps

1. **Check server logs** during upload attempt
2. **Monitor network tab** in browser dev tools
3. **Test with progressively larger files** (10MB → 50MB → 100MB)
4. **Verify the error changes** from 413 to something else (if still failing)

## If Still Getting 413 Error

The issue is likely at the **CDN/Proxy level**. Check:

1. **Cloudflare**: Go to Network → Rules → Create rule for large uploads
2. **AWS CloudFront**: Update origin request policy
3. **Load Balancer**: Check if you have a load balancer with size limits
4. **CDN**: Some CDNs have default 100MB limits

## Emergency Workaround

If you need an immediate solution, implement **chunked uploads**:

```javascript
// In your upload component
const uploadInChunks = async (file, chunkSize = 1024 * 1024) => {
  const chunks = Math.ceil(file.size / chunkSize);
  
  for (let i = 0; i < chunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, file.size);
    const chunk = file.slice(start, end);
    
    // Upload each chunk
    await uploadChunk(chunk, i, chunks);
  }
};
```

## Success Indicators

✅ **Fixed when you see:**
- Upload progress bar works
- Files upload successfully
- No 413 errors in network tab
- Server logs show successful processing

❌ **Still broken if you see:**
- 413 error persists
- Upload fails immediately
- Network request never reaches your server
- Error occurs at CDN/proxy level
