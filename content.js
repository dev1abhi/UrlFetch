// Content script for enhanced video URL detection
(function() {
    'use strict';

    // Store original fetch and XMLHttpRequest for interception
    const originalFetch = window.fetch;
    const originalXHROpen = XMLHttpRequest.prototype.open;
    const originalXHRSend = XMLHttpRequest.prototype.send;

    // Video URL patterns
    const videoPatterns = [
        /\.(mp4|m3u8|webm|ogg|mov|avi|flv|wmv|mkv|ts)(\?.*)?$/i,
        /\.m3u8/i,
        /(stream|video|media|hls|dash|playlist)/i,
        /\/api\/.*video/i,
        /\/video\/.*\.(mp4|m3u8|webm)/i
    ];

    // Function to check if URL contains video content
    function isVideoUrl(url) {
        return videoPatterns.some(pattern => pattern.test(url));
    }

    // Function to extract video URLs from text content
    function extractVideoUrls(text) {
        const urls = [];
        try {
            // Try to parse as JSON first
            const data = JSON.parse(text);
            findVideoUrlsInObject(data, urls);
        } catch (e) {
            // If not JSON, search for URLs in plain text
            const urlRegex = /https?:\/\/[^\s"'<>]+/g;
            const matches = text.match(urlRegex) || [];
            matches.forEach(url => {
                if (isVideoUrl(url)) {
                    urls.push(url);
                }
            });
        }
        return urls;
    }

    // Recursively search for video URLs in objects
    function findVideoUrlsInObject(obj, urls) {
        if (typeof obj === 'string' && isVideoUrl(obj)) {
            urls.push(obj);
        } else if (Array.isArray(obj)) {
            obj.forEach(item => findVideoUrlsInObject(item, urls));
        } else if (obj && typeof obj === 'object') {
            Object.values(obj).forEach(value => findVideoUrlsInObject(value, urls));
        }
    }

    // Function to send video URL to background script
    function sendVideoUrl(url, source = 'content') {
        chrome.runtime.sendMessage({
            action: 'videoUrlFound',
            url: url,
            source: source,
            timestamp: new Date().toISOString(),
            domain: window.location.hostname
        });
    }

    // Intercept fetch requests
    window.fetch = function(...args) {
        const url = args[0];
        
        return originalFetch.apply(this, args).then(response => {
            // Check if the request URL itself is a video URL
            if (isVideoUrl(url)) {
                sendVideoUrl(url, 'fetch-url');
            }

            // Clone response to read body without consuming it
            const clonedResponse = response.clone();
            
            // Check response content type
            const contentType = response.headers.get('content-type') || '';
            
            if (contentType.includes('application/json') || 
                contentType.includes('text/') || 
                contentType.includes('application/vnd.apple.mpegurl')) {
                
                clonedResponse.text().then(text => {
                    const videoUrls = extractVideoUrls(text);
                    videoUrls.forEach(videoUrl => {
                        sendVideoUrl(videoUrl, 'fetch-response');
                    });
                }).catch(() => {
                    // Ignore errors in parsing response
                });
            }

            return response;
        });
    };

    // Intercept XMLHttpRequest
    XMLHttpRequest.prototype.open = function(method, url, ...args) {
        this._url = url;
        this._method = method;
        return originalXHROpen.apply(this, [method, url, ...args]);
    };

    XMLHttpRequest.prototype.send = function(...args) {
        const xhr = this;
        
        // Check if the request URL itself is a video URL
        if (xhr._url && isVideoUrl(xhr._url)) {
            sendVideoUrl(xhr._url, 'xhr-url');
        }

        // Add event listener for response
        xhr.addEventListener('load', function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                const contentType = xhr.getResponseHeader('content-type') || '';
                
                if (contentType.includes('application/json') || 
                    contentType.includes('text/') || 
                    contentType.includes('application/vnd.apple.mpegurl')) {
                    
                    try {
                        const videoUrls = extractVideoUrls(xhr.responseText);
                        videoUrls.forEach(videoUrl => {
                            sendVideoUrl(videoUrl, 'xhr-response');
                        });
                    } catch (e) {
                        // Ignore errors in parsing response
                    }
                }
            }
        });

        return originalXHRSend.apply(this, args);
    };

    // Monitor DOM for dynamically added video elements
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            mutation.addedNodes.forEach(function(node) {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // Check for video elements
                    const videos = node.querySelectorAll ? 
                        node.querySelectorAll('video, source') : [];
                    
                    videos.forEach(video => {
                        const src = video.src || video.getAttribute('src');
                        if (src && isVideoUrl(src)) {
                            sendVideoUrl(src, 'dom-video');
                        }
                    });

                    // Check for data attributes that might contain video URLs
                    if (node.hasAttributes && node.hasAttributes()) {
                        Array.from(node.attributes).forEach(attr => {
                            if (attr.value && isVideoUrl(attr.value)) {
                                sendVideoUrl(attr.value, 'dom-attribute');
                            }
                        });
                    }
                }
            });
        });
    });

    // Start observing DOM changes
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Scan existing page content on load
    function scanExistingContent() {
        // Scan existing video elements
        const videos = document.querySelectorAll('video, source');
        videos.forEach(video => {
            const src = video.src || video.getAttribute('src');
            if (src && isVideoUrl(src)) {
                sendVideoUrl(src, 'initial-scan');
            }
        });

        // Scan for URLs in script tags (sometimes video URLs are embedded in JS)
        const scripts = document.querySelectorAll('script');
        scripts.forEach(script => {
            if (script.textContent) {
                const videoUrls = extractVideoUrls(script.textContent);
                videoUrls.forEach(videoUrl => {
                    sendVideoUrl(videoUrl, 'script-content');
                });
            }
        });
    }

    // Run initial scan when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', scanExistingContent);
    } else {
        scanExistingContent();
    }

    // Listen for messages from background script
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.action === 'scanForVideos') {
            scanExistingContent();
            sendResponse({success: true});
        }
    });

    console.log('Video URL Fetcher content script loaded');
})();

