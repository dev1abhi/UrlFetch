# Video URL Fetcher

A powerful Chrome extension that automatically detects and captures video URLs (including m3u8 playlists) from API requests and web pages, displaying them in a modern, user-friendly interface.

## Features

-  **Automatic Detection**: Intercepts network requests to capture video URLs
-  **Modern UI**: Clean, responsive popup interface with gradient design
-  **Easy Copy**: One-click copying of video URLs to clipboard
- ⬇ **Direct Download**: Built-in download functionality for supported formats
-  **Multiple Sources**: Detects URLs from:
  - API responses (JSON, text)
  - Network requests
  - DOM video elements
  - Dynamic content
-  **Smart Categorization**: Automatically identifies video types (MP4, M3U8, WebM, etc.)
-  **Clean Management**: Clear all URLs with one click
-  **Live Counter**: Badge shows number of detected URLs per tab

## Supported Video Formats

- MP4 videos
- M3U8 playlists (HLS streams)
- WebM videos
- Transport Stream (.ts) files
- Various streaming URLs
- API endpoints containing video content

## Installation

### Method 1: Load Unpacked Extension (Developer Mode)

1. Download or clone this extension
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your toolbar

### Method 2: Install from Chrome Web Store

*Coming soon - extension will be published to the Chrome Web Store*

## Usage

1. **Browse to any website** with video content
2. **Click the extension icon** in the toolbar to open the popup
3. **View detected URLs** in the modern interface
4. **Copy URLs** by clicking the copy button or clicking on any URL item
5. **Download videos** by clicking the download button
6. **Clear all URLs** using the trash button in the header

## Testing

A test page (`test.html`) is included to verify the extension's functionality:

1. Open `test.html` in Chrome
2. Install the extension
3. Interact with the test buttons
4. Check the extension popup to see detected URLs

## Technical Details

### Architecture

- **Manifest V3** compatible
- **Background Service Worker** for network request interception
- **Content Script** for enhanced DOM monitoring and API interception
- **Modern Popup Interface** with responsive design

### Permissions

- `webRequest`: Monitor network requests for video URLs
- `downloads`: Enable direct video downloading
- `activeTab`: Access current tab information
- `scripting`: Inject content scripts
- `<all_urls>`: Monitor requests across all websites

### Detection Methods

1. **Network Request Monitoring**: Captures URLs from HTTP requests
2. **API Response Parsing**: Extracts URLs from JSON and text responses
3. **DOM Observation**: Monitors dynamically added video elements
4. **Fetch/XHR Interception**: Intercepts JavaScript API calls

## Privacy & Security

- ✅ **No data collection**: All processing happens locally
- ✅ **No external servers**: URLs are stored only in browser memory
- ✅ **Automatic cleanup**: Data is cleared when tabs are closed
- ✅ **Minimal permissions**: Only requests necessary permissions

## Browser Compatibility

- Chrome 88+ (Manifest V3 support required)
- Chromium-based browsers (Edge, Brave, etc.)

## Troubleshooting

### Extension not detecting URLs?

1. Refresh the page and try again
2. Check if the website uses HTTPS (some sites block HTTP requests)
3. Ensure the extension has proper permissions
4. Try the test page to verify functionality

### Download not working?

1. Check Chrome's download settings
2. Ensure the URL is accessible
3. Some streaming URLs may require special handling

### Popup not showing URLs?

1. Click the refresh button in the popup
2. Navigate to a page with video content
3. Check the browser console for any errors

## Development

### File Structure

```
chrome_extension/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for request interception
├── content.js            # Content script for DOM monitoring
├── popup.html            # Popup interface HTML
├── popup.css             # Modern styling
├── popup.js              # Popup functionality
├── icons/                # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── test.html             # Test page
└── README.md             
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request


## Support

For issues, feature requests, or questions, please create an issue in the repository.



