# File Upload Size Configuration for Production

## Problem
Getting "413 Request Entity Too Large" error when uploading large files (50MB, 100MB) in production, but works fine in development.

## Root Cause
The production server has server-level file size limits that are smaller than your application's requirements.

## Solutions by Deployment Platform

### 1. Vercel Deployment
If you're using Vercel, add this to your `vercel.json`:

```json
{
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 300
    }
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        }
      ]
    }
  ]
}
```

### 2. Nginx Configuration
If you're using Nginx as a reverse proxy, add these settings:

```nginx
# In your nginx.conf or site configuration
http {
    # Increase client body size limit
    client_max_body_size 500M;
    
    # Increase timeout for large uploads
    client_body_timeout 300s;
    client_header_timeout 300s;
    
    # Increase proxy timeouts
    proxy_connect_timeout 300s;
    proxy_send_timeout 300s;
    proxy_read_timeout 300s;
    
    # Increase buffer sizes
    client_body_buffer_size 128k;
    proxy_buffering off;
    proxy_request_buffering off;
}

server {
    # Your server configuration
    location / {
        # Pass to Next.js
        proxy_pass http://localhost:3000;
        
        # Handle large uploads
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Host $host;
        
        # Increase timeouts
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }
}
```

### 3. Apache Configuration
If you're using Apache, add these settings:

```apache
# In your .htaccess file or virtual host configuration
LimitRequestBody 524288000  # 500MB in bytes

# Or in your virtual host configuration
<VirtualHost *:80>
    # Your existing configuration
    
    # Increase upload limits
    LimitRequestBody 524288000  # 500MB
    
    # Increase timeouts
    Timeout 300
    KeepAliveTimeout 300
    
    # For PHP if applicable
    php_value upload_max_filesize 500M
    php_value post_max_size 500M
    php_value max_execution_time 300
    php_value max_input_time 300
</VirtualHost>
```

### 4. Docker Configuration
If you're using Docker, update your Dockerfile:

```dockerfile
# Add to your Dockerfile
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--max-old-space-size=4096"

# For nginx in docker-compose.yml
services:
  nginx:
    image: nginx:alpine
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    ports:
      - "80:80"
    environment:
      - CLIENT_MAX_BODY_SIZE=500M
```

### 5. Environment Variables
Add these to your production environment:

```bash
# For Node.js/Next.js
NODE_OPTIONS="--max-old-space-size=4096"
NEXT_TELEMETRY_DISABLED=1

# For file upload limits
MAX_FILE_SIZE=500MB
UPLOAD_TIMEOUT=300000
```

## Application-Level Configuration

### Next.js API Route Configuration
Your `next.config.ts` has been updated with:

```typescript
api: {
  bodyParser: {
    sizeLimit: '500mb', // Allow up to 500MB file uploads
  },
  responseLimit: false,
}
```

### Middleware Configuration
Your middleware is already properly configured to handle authentication without interfering with file uploads.

## Testing the Configuration

### 1. Test with curl
```bash
# Test with a large file
curl -X POST \
  -F "file=@large-file.mp4" \
  -F "contentType=video" \
  -F "title=Test Upload" \
  -F "description=Testing large file upload" \
  https://your-domain.com/api/media
```

### 2. Check server logs
Monitor your server logs during upload to identify where the limit is being hit:
- Nginx: `/var/log/nginx/error.log`
- Apache: `/var/log/apache2/error.log`
- Application: Check your Next.js logs

## Common Issues and Solutions

### Issue 1: Still getting 413 after configuration
**Solution**: Check if you have multiple layers (CDN, load balancer, reverse proxy) that might have their own limits.

### Issue 2: Timeout errors
**Solution**: Increase timeout values in your server configuration and ensure your application has proper timeout handling.

### Issue 3: Memory issues
**Solution**: Ensure your server has sufficient memory and consider implementing chunked uploads for very large files.

## Recommended Approach

1. **Start with server configuration** (Nginx/Apache)
2. **Update your Next.js configuration** (already done)
3. **Test with progressively larger files**
4. **Monitor server resources** during uploads
5. **Consider implementing chunked uploads** for files > 100MB

## Additional Recommendations

### For Very Large Files (>100MB)
Consider implementing:
- Chunked uploads
- Progress tracking
- Resume capability
- Direct-to-S3 uploads (bypassing your server)

### Security Considerations
- Implement file type validation
- Scan uploaded files for malware
- Set appropriate rate limits
- Monitor upload patterns for abuse

## Monitoring
Set up monitoring for:
- Upload success rates
- Server resource usage during uploads
- Error rates by file size
- User experience metrics
