# QR Code Scanner Dashboard

A modern, web-based QR code scanner with a comprehensive dashboard for viewing scan results and history.

## Features

✨ **Real-time Camera Scanning** - Uses your device's camera to scan QR codes instantly
📸 **Image Upload** - Upload images containing QR codes for scanning
📊 **Smart Data Analysis** - Automatically detects and analyzes different data types:
   - URLs (with protocol, hostname, and path details)
   - WiFi networks (SSID, security type, password)
   - Contact cards (vCard format)
   - Email addresses
   - Phone numbers
   - JSON data
   - Plain text and numbers
📝 **Scan History** - Keeps track of all scanned QR codes
📋 **Copy to Clipboard** - Easily copy scanned data
🔗 **Direct URL Access** - One-click access to scanned URLs
📱 **Responsive Design** - Works on desktop, tablet, and mobile devices

## Installation

1. Make sure you have Node.js installed (v14 or higher)
2. Navigate to the project directory:
   ```bash
   cd barcode
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open your browser and visit: `http://localhost:3000`

## Usage

### Camera Scanning
1. Allow camera access when prompted
2. Point your camera at a QR code
3. The scanner will automatically detect and decode the QR code
4. Results appear instantly in the dashboard

### Image Upload
1. Click the "Upload" button in the scanner section
2. Drag and drop an image or click to browse
3. Click "Scan Image" to analyze the uploaded image
4. View the results in the dashboard

### Viewing Results
- **Raw Data**: Shows the complete decoded content
- **Type Badge**: Indicates the data type (URL, WiFi, Contact, etc.)
- **Detailed Sections**: Specific details based on data type
- **Actions**: Copy data or open URLs directly

### History
- All scans are automatically saved
- Click any history item to view its details
- Clear history using the "Clear History" button

## Technical Details

### Built With
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Backend**: Node.js, Express.js
- **QR Library**: jsQR (client-side QR code detection)
- **Styling**: Custom CSS with CSS Variables

### Browser Compatibility
- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Android)

### Camera Requirements
- HTTPS or localhost (for security)
- Modern browser with getUserMedia support
- Camera permissions must be granted

## API Endpoints

- `GET /api/history` - Retrieve scan history
- `POST /api/scan` - Submit a new scan result
- `DELETE /api/history` - Clear all scan history

## Project Structure

```
barcode/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # Stylesheet
│   └── app.js          # Client-side JavaScript
├── server.js           # Express server
├── package.json        # Node.js dependencies
└── README.md           # This file
```

## Security Notes

- Camera access requires user permission
- All processing is done client-side (except history storage)
- No data is sent to external servers
- History is stored in server memory (cleared on restart)

## Troubleshooting

### Camera not working?
- Ensure you've granted camera permissions
- Try using HTTPS or localhost
- Check if another app is using the camera
- Restart your browser

### QR code not detected?
- Ensure good lighting
- Hold the camera steady
- Make sure the QR code is fully visible
- Try moving closer or further away
- For uploaded images, ensure the QR code is clear and not too small

### Server won't start?
- Make sure port 3000 is available
- Check if Node.js is properly installed
- Run `npm install` to ensure all dependencies are installed

## License

MIT License - Feel free to use and modify for your projects!

## Support

If you encounter any issues or have suggestions, please feel free to open an issue or contribute to the project.