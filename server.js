const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to get scan history
let scanHistory = [];

app.get('/api/history', (req, res) => {
    res.json(scanHistory);
});

app.post('/api/scan', express.json(), (req, res) => {
    const { data, type, timestamp } = req.body;
    
    const scanResult = {
        id: Date.now(),
        data: data,
        type: type || 'QR_CODE',
        timestamp: timestamp || new Date().toISOString(),
        details: analyzeData(data)
    };
    
    scanHistory.unshift(scanResult);
    
    // Keep only last 100 scans
    if (scanHistory.length > 100) {
        scanHistory = scanHistory.slice(0, 100);
    }
    
    res.json(scanResult);
});

app.delete('/api/history', (req, res) => {
    scanHistory = [];
    res.json({ message: 'History cleared' });
});

// Analyze the scanned data to extract details
function analyzeData(data) {
    const details = {
        rawData: data,
        dataType: 'text',
        length: data.length
    };

    // Check if it's a URL
    if (data.startsWith('http://') || data.startsWith('https://')) {
        details.dataType = 'url';
        try {
            const url = new URL(data);
            details.url = {
                protocol: url.protocol,
                hostname: url.hostname,
                pathname: url.pathname,
                search: url.search,
                hash: url.hash
            };
        } catch (e) {
            // Invalid URL, treat as text
        }
    }
    // Check if it's an email (mailto:)
    else if (data.startsWith('mailto:')) {
        details.dataType = 'email';
        details.email = data.substring(7);
    }
    // Check if it's a phone number (tel:)
    else if (data.startsWith('tel:')) {
        details.dataType = 'phone';
        details.phone = data.substring(4);
    }
    // Check if it's WiFi config
    else if (data.startsWith('WIFI:')) {
        details.dataType = 'wifi';
        const ssid = data.match(/S:([^;]*)/);
        const password = data.match(/P:([^;]*)/);
        const type = data.match(/T:([^;]*)/);
        details.wifi = {
            ssid: ssid ? ssid[1] : '',
            password: password ? password[1] : '',
            type: type ? type[1] : ''
        };
    }
    // Check if it's a vCard
    else if (data.startsWith('BEGIN:VCARD')) {
        details.dataType = 'vcard';
        const name = data.match(/FN:(.*)/);
        const tel = data.match(/TEL[^:]*:(.*)/);
        const email = data.match(/EMAIL[^:]*:(.*)/);
        details.vcard = {
            name: name ? name[1] : '',
            phone: tel ? tel[1] : '',
            email: email ? email[1] : ''
        };
    }
    // Check if it's JSON
    else if (data.startsWith('{') && data.endsWith('}')) {
        try {
            details.jsonData = JSON.parse(data);
            details.dataType = 'json';
        } catch (e) {
            // Not valid JSON
        }
    }
    // Check if it's a number
    else if (!isNaN(data) && data.trim() !== '') {
        details.dataType = 'number';
        details.number = parseFloat(data);
    }

    return details;
}

// Serve the main page
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`QR Code Scanner server running on http://localhost:${PORT}`);
});