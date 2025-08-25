document.addEventListener('DOMContentLoaded', function() {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const urlList = document.getElementById('urlList');
    const urlContainer = document.getElementById('urlContainer');
    const urlCount = document.getElementById('urlCount');
    const clearBtn = document.getElementById('clearBtn');
    const refreshBtn = document.getElementById('refreshBtn');

    // Load video URLs on popup open
    loadVideoUrls();

    // Event listeners
    clearBtn.addEventListener('click', clearAllUrls);
    refreshBtn.addEventListener('click', loadVideoUrls);

    function loadVideoUrls() {
        showLoadingState();
        
        chrome.runtime.sendMessage({action: "getVideoUrls"}, function(response) {
            setTimeout(() => {
                if (response && response.urls && response.urls.length > 0) {
                    displayUrls(response.urls);
                } else {
                    showEmptyState();
                }
            }, 500); // Small delay for better UX
        });
    }

    function displayUrls(urls) {
        hideAllStates();
        urlList.style.display = 'flex';
        
        urlCount.textContent = `${urls.length} URL${urls.length !== 1 ? 's' : ''}`;
        urlContainer.innerHTML = '';

        urls.forEach((urlInfo, index) => {
            const urlItem = createUrlItem(urlInfo, index);
            urlContainer.appendChild(urlItem);
        });
    }

    function createUrlItem(urlInfo, index) {
        const item = document.createElement('div');
        item.className = 'url-item';
        
        item.innerHTML = `
            <div class="url-header">
                <span class="url-type">${urlInfo.type}</span>
                <div class="url-actions">
                    <button class="action-btn copy" title="Copy URL" data-url="${urlInfo.url}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M5 15H4C3.46957 15 2.96086 14.7893 2.58579 14.4142C2.21071 14.0391 2 13.5304 2 13V4C2 3.46957 2.21071 2.96086 2.58579 2.58579C2.96086 2.21071 3.46957 2 4 2H13C13.5304 2 14.0391 2.21071 14.4142 2.58579C14.7893 2.96086 15 3.46957 15 4V5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                    <button class="action-btn download" title="Download" data-url="${urlInfo.url}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            <path d="M12 15V3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="url-text">${truncateUrl(urlInfo.url)}</div>
            <div class="url-meta">
                <span class="url-domain">${urlInfo.domain}</span>
                <span class="url-timestamp">${urlInfo.timestamp}</span>
            </div>
        `;

        // Add event listeners for copy and download buttons
        const copyBtn = item.querySelector('.copy');
        const downloadBtn = item.querySelector('.download');

        copyBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            copyToClipboard(urlInfo.url);
        });

        downloadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            downloadUrl(urlInfo.url);
        });

        // Click on item to copy URL
        item.addEventListener('click', () => {
            copyToClipboard(urlInfo.url);
        });

        return item;
    }

    function truncateUrl(url) {
        if (url.length > 80) {
            return url.substring(0, 40) + '...' + url.substring(url.length - 37);
        }
        return url;
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('URL copied to clipboard!');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showToast('URL copied to clipboard!');
        });
    }

    function downloadUrl(url) {
        chrome.downloads.download({
            url: url,
            saveAs: true
        }, function(downloadId) {
            if (downloadId) {
                showToast('Download started!');
            } else {
                showToast('Download failed. Try copying the URL instead.', 'error');
            }
        });
    }

    function clearAllUrls() {
        chrome.runtime.sendMessage({action: "clearVideoUrls"}, function(response) {
            if (response && response.success) {
                showEmptyState();
                showToast('All URLs cleared!');
            }
        });
    }

    function showLoadingState() {
        hideAllStates();
        loadingState.style.display = 'flex';
    }

    function showEmptyState() {
        hideAllStates();
        emptyState.style.display = 'flex';
    }

    function hideAllStates() {
        loadingState.style.display = 'none';
        emptyState.style.display = 'none';
        urlList.style.display = 'none';
    }

    function showToast(message, type = 'success') {
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
});

