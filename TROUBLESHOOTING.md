# 🔧 Weather Dashboard - API Troubleshooting Guide

## Issue: "Unable to Load Weather Data"

This guide helps you diagnose and fix the data loading issue.

---

## Step 1: Test if APIs are Accessible

### Open the Test Page
Visit: **http://127.0.0.1:3000/simple-fetch-test.html**

Click the test buttons and look for one of these results:

### ✓ **SUCCESS** - APIs are working!
- The test shows weather data (temperature, humidity, etc.)
- **Solution**: The app should work. Try clearing your browser cache and reload the main app
- Clear cache: Press `Ctrl+Shift+Delete` and clear browser data

### ✗ **ERROR** - CORS Issue
- Error message mentions "CORS", "blocked", or "cross-origin"
- **Solution**: Enable CORS Proxy (see Step 2)

### ✗ **ERROR** - Timeout or Network
- Error mentions "timeout", "network", or "Failed to fetch"
- **Solution**: Check your internet connection or use CORS proxy

---

## Step 2: Enable CORS Proxy (If Needed)

If you got a CORS error, follow these steps:

### Option A: Simple One-Line Fix
1. Edit: `src/config.js`
2. Find this line (around line 18):
   ```javascript
   USE_CORS_PROXY: false,
   ```
3. Change it to:
   ```javascript
   USE_CORS_PROXY: true,
   ```
4. Save the file
5. Reload the app at **http://127.0.0.1:3000**

### Option B: Use a Different CORS Proxy
If the default CORS proxy doesn't work, edit line 19:
```javascript
CORS_PROXY_URL: 'https://cors-anywhere.herokuapp.com/',
```

You can try these alternatives:
- `https://api.allorigins.win/raw?url=` (Alternative proxy)
- `https://thingproxy.freeboard.io/fetch/` (Another option)

---

## Step 3: Verify the Fix

1. Go to **http://127.0.0.1:3000/simple-fetch-test.html**
2. Click "Test Geocoding API"
3. You should see weather data for London
4. Go back to the main app: **http://127.0.0.1:3000**
5. Type a city name and click "Search"

---

## Alternative: Create a Backend Proxy

If CORS remains an issue, you can create a simple Node.js backend proxy:

### Step 1: Create `proxy-server.js`
```javascript
const http = require('http');
const https = require('https');
const url = require('url');

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');
    res.setHeader('Content-Type', 'application/json');

    const targetUrl = decodeURIComponent(req.url.slice(1));
    
    https.get(targetUrl, (apiRes) => {
        let data = '';
        apiRes.on('data', chunk => data += chunk);
        apiRes.on('end', () => res.end(data));
    }).on('error', (e) => {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: e.message }));
    });
});

server.listen(3001, () => console.log('Proxy running on http://localhost:3001'));
```

### Step 2: Run the proxy
```bash
node proxy-server.js
```

### Step 3: Update config.js
Change `OPEN_METEO_BASE_URL` to:
```javascript
OPEN_METEO_BASE_URL: 'http://localhost:3001/https://api.open-meteo.com/v1',
```

---

## Quick Diagnostic Checklist

- [ ] Running http-server on port 3000?
  - Run: `npx http-server . -p 3000`
  
- [ ] Checked test page at `http://127.0.0.1:3000/simple-fetch-test.html`?
  
- [ ] Tried with `USE_CORS_PROXY: true` in config.js?
  
- [ ] Cleared browser cache? (Ctrl+Shift+Delete)
  
- [ ] Checked internet connection?

---

## Still Not Working?

If you've tried all steps and still see "unable to load data":

1. **Check the browser console** (F12 key):
   - Look for specific error messages
   - Copy the full error and search for it online

2. **Try the diagnostics page**: `http://127.0.0.1:3000/diagnostics.html`
   - Shows real-time logs and system status
   - Has built-in API testing tools

3. **Try a direct API call**:
   - Open your browser console (F12)
   - Paste this and run:
   ```javascript
   fetch('https://api.open-meteo.com/v1/forecast?latitude=40&longitude=-74&current=temperature_2m')
     .then(r => r.json())
     .then(d => console.log(d))
     .catch(e => console.error(e))
   ```

---

## Support

All files are in: `c:\Users\feelt\OneDrive\Desktop\Krishna Projects\weather Dashboard\`

Key files to check:
- `index.html` - Main app
- `src/config.js` - Configuration (CORS settings here)
- `src/weatherAPI.js` - API logic
- `simple-fetch-test.html` - Test page
- `diagnostics.html` - Advanced diagnostics

Happy troubleshooting! 🎉
