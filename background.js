// Store video URLs per tab
let videoUrls = {};

// Listen for web requests to capture video URLs
chrome.webRequest.onCompleted.addListener(
  function(details) {
    if (details.type === "xmlhttprequest" || details.type === "other") {
      // Check if the URL contains video-related keywords or is an m3u8 playlist
      const videoPattern = /\.(mp4|m3u8|webm|ogg|mov|avi|flv|wmv|mkv|ts)(\?.*)?$/i;
      const m3u8Pattern = /\.m3u8/i;
      const streamPattern = /(stream|video|media|hls|dash)/i;
      
      if (videoPattern.test(details.url) || m3u8Pattern.test(details.url) || 
          (streamPattern.test(details.url) && details.url.includes('http'))) {
        
        const tabId = details.tabId;
        if (!videoUrls[tabId]) {
          videoUrls[tabId] = [];
        }
        
        // Avoid duplicates
        const existingUrl = videoUrls[tabId].find(item => item.url === details.url);
        if (!existingUrl) {
          const urlInfo = {
            url: details.url,
            timestamp: new Date().toLocaleString(),
            type: getVideoType(details.url),
            domain: new URL(details.url).hostname
          };
          
          videoUrls[tabId].push(urlInfo);
          
          // Update badge to show count
          chrome.action.setBadgeText({
            text: videoUrls[tabId].length.toString(),
            tabId: tabId
          });
          chrome.action.setBadgeBackgroundColor({color: '#4CAF50'});
        }
      }
    }
  },
  {urls: ["<all_urls>"]},
  ["responseHeaders"]
);

// Listen for response body to check for video URLs in JSON responses
chrome.webRequest.onBeforeRequest.addListener(
  function(details) {
    if (details.method === "POST" || details.method === "GET") {
      if (details.requestBody && details.requestBody.raw) {
        // This would require additional permissions and is limited in Manifest V3
        // We'll handle this in the content script instead
      }
    }
  },
  {urls: ["<all_urls>"]},
  ["requestBody"]
);

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener(function(tabId) {
  delete videoUrls[tabId];
});

// Handle messages from content script
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === "getVideoUrls") {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const tabId = tabs[0].id;
      sendResponse({urls: videoUrls[tabId] || []});
    });
    return true; // Keep message channel open for async response
  } else if (request.action === "clearVideoUrls") {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const tabId = tabs[0].id;
      videoUrls[tabId] = [];
      chrome.action.setBadgeText({text: "", tabId: tabId});
      sendResponse({success: true});
    });
    return true;
  } else if (request.action === "videoUrlFound") {
    // Handle video URLs found by content script
    const tabId = sender.tab.id;
    if (!videoUrls[tabId]) {
      videoUrls[tabId] = [];
    }
    
    // Avoid duplicates
    const existingUrl = videoUrls[tabId].find(item => item.url === request.url);
    if (!existingUrl) {
      const urlInfo = {
        url: request.url,
        timestamp: new Date().toLocaleString(),
        type: getVideoType(request.url),
        domain: request.domain || new URL(request.url).hostname,
        source: request.source || 'content'
      };
      
      videoUrls[tabId].push(urlInfo);
      
      // Update badge to show count
      chrome.action.setBadgeText({
        text: videoUrls[tabId].length.toString(),
        tabId: tabId
      });
      chrome.action.setBadgeBackgroundColor({color: '#4CAF50'});
    }
  }
});

function getVideoType(url) {
  if (url.includes('.m3u8')) return 'HLS (m3u8)';
  if (url.includes('.mp4')) return 'MP4';
  if (url.includes('.webm')) return 'WebM';
  if (url.includes('.ts')) return 'Transport Stream';
  if (url.includes('stream') || url.includes('video')) return 'Stream';
  return 'Video';
}

