/**
 * Simple Weather API Proxy Server
 * Runs on port 3001 and proxies requests to Open-Meteo API
 * Bypasses CORS issues completely
 */

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3001;

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');

    const timestamp = new Date().toLocaleTimeString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);

    // Handle OPTIONS requests (CORS preflight)
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Parse the request URL
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;

    // Route: /v1/forecast or /forecast - Weather API proxy
    if (pathname === '/forecast' || pathname === '/v1/forecast') {
        console.log('  -> Proxying to Open-Meteo forecast API');
        
        const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
        Object.keys(query).forEach(key => {
            forecastUrl.searchParams.append(key, query[key]);
        });

        https.get(forecastUrl.toString(), (apiRes) => {
            let data = '';

            apiRes.on('data', (chunk) => {
                data += chunk;
            });

            apiRes.on('end', () => {
                res.writeHead(200);
                res.end(data);
                console.log('  -> ✓ Response sent (' + data.length + ' bytes)');
            });
        }).on('error', (error) => {
            console.error('  -> ✗ API Error:', error.message);
            res.writeHead(500);
            res.end(JSON.stringify({ error: error.message }));
        });
        return;
    }

    // Route: /v1/search or /search - Geocoding API proxy
    if (pathname === '/search' || pathname === '/v1/search') {
        console.log('  -> Proxying to Open-Meteo geocoding API');

        const searchUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
        Object.keys(query).forEach(key => {
            searchUrl.searchParams.append(key, query[key]);
        });

        https.get(searchUrl.toString(), (apiRes) => {
            let data = '';

            apiRes.on('data', (chunk) => {
                data += chunk;
            });

            apiRes.on('end', () => {
                res.writeHead(200);
                res.end(data);
                console.log('  -> ✓ Response sent (' + data.length + ' bytes)');
            });
        }).on('error', (error) => {
            console.error('  -> ✗ API Error:', error.message);
            res.writeHead(500);
            res.end(JSON.stringify({ error: error.message }));
        });
        return;
    }

    // Route: /health - Health check
    if (pathname === '/health') {
        res.writeHead(200);
        res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
        return;
    }

    // Unknown route
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Unknown endpoint: ' + pathname }));
});

server.listen(PORT, () => {
    console.log('╔════════════════════════════════════════╗');
    console.log('║  Weather API Proxy Server Started 🚀  ║');
    console.log('╠════════════════════════════════════════╣');
    console.log(`║  Server: http://localhost:${PORT}          ║`);
    console.log('║  Routes:                               ║');
    console.log('║    /forecast  - Weather forecast API   ║');
    console.log('║    /search    - Geocoding API          ║');
    console.log('║    /health    - Health check           ║');
    console.log('║                                        ║');
    console.log('║  This proxy bypasses CORS issues!      ║');
    console.log('╚════════════════════════════════════════╝');
    console.log('Proxying requests to Open-Meteo API...\n');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nShutting down proxy server...');
    server.close();
    process.exit(0);
});
