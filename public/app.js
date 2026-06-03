// QR Code Scanner Application
class QRScanner {
    constructor() {
        // DOM Elements
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // View toggles
        this.toggleBtns = document.querySelectorAll('.toggle-btn');
        this.cameraView = document.getElementById('cameraView');
        this.uploadView = document.getElementById('uploadView');
        
        // Upload elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.uploadPreview = document.getElementById('uploadPreview');
        this.previewImage = document.getElementById('previewImage');
        this.scanImageButton = document.getElementById('scanImageButton');
        
        // Status
        this.scannerStatus = document.getElementById('scannerStatus');
        this.statusDot = this.scannerStatus.querySelector('.status-dot');
        this.statusText = this.scannerStatus.querySelector('.status-text');
        
        // Result elements
        this.noResult = document.getElementById('noResult');
        this.resultContent = document.getElementById('resultContent');
        this.resultBadge = document.getElementById('resultBadge');
        this.resultType = document.getElementById('resultType');
        this.typeIcon = document.getElementById('typeIcon');
        this.typeLabel = document.getElementById('typeLabel');
        this.resultTime = document.getElementById('resultTime');
        this.rawData = document.getElementById('rawData');
        
        // Result sections
        this.urlSection = document.getElementById('urlSection');
        this.wifiSection = document.getElementById('wifiSection');
        this.vcardSection = document.getElementById('vcardSection');
        this.jsonSection = document.getElementById('jsonSection');
        
        // History
        this.historyList = document.getElementById('historyList');
        this.noHistory = document.getElementById('noHistory');
        this.historyCount = document.getElementById('historyCount');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
        
        // Actions
        this.copyBtn = document.getElementById('copyBtn');
        this.openUrlBtn = document.getElementById('openUrlBtn');
        
        // Toast
        this.toast = document.getElementById('toast');
        this.toastMessage = document.getElementById('toastMessage');
        
        // State
        this.currentView = 'camera';
        this.isScanning = false;
        this.stream = null;
        this.animationFrame = null;
        this.uploadedImageData = null;
        this.currentResult = null;
        
        // Icons for different data types
        this.typeIcons = {
            text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14,2H6A2,2,0,0,0,4,4V20a2,2,0,0,0,2,2h12a2,2,0,0,0,2-2V8Z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10,9 9,9 8,9"/></svg>',
            url: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10,13a5,5,0,0,0,7.54.54l3-3a5,5,0,0,0-7.07-7.07l-1.72,1.71"/><path d="M14,11a5,5,0,0,0-7.54-.54l-3,3a5,5,0,0,0,7.07,7.07l1.71-1.71"/></svg>',
            email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4,4H20a2,2,0,0,1,2,2V18a2,2,0,0,1-2,2H4a2,2,0,0,1-2-2V6A2,2,0,0,1,4,4Z"/><polyline points="22,6 12,13 2,6"/></svg>',
            phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22,16.92v3a2,2,0,0,1-2.18,2,19.79,19.79,0,0,1-8.63-3.07,19.5,19.5,0,0,1-6-6,19.79,19.79,0,0,1-3.07-8.67A2,2,0,0,1,4.11,2h3a2,2,0,0,1,2,1.72,12.84,12.84,0,0,0,.7,2.81,2,2,0,0,1-.45,2.11L8.09,9.91a16,16,0,0,0,6,6l1.27-1.27a2,2,0,0,1,2.11-.45,12.84,12.84,0,0,0,2.81.7A2,2,0,0,1,22,16.92Z"/></svg>',
            wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5,12.55a11,11,0,0,1,14.08,0"/><path d="M1.42,9a16,16,0,0,1,21.16,0"/><path d="M8.53,16.11a6,6,0,0,1,6.95,0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
            vcard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20,21v-2a4,4,0,0,0-4-4H8a4,4,0,0,0-4,4v2"/><circle cx="12" cy="7" r="4"/></svg>',
            json: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16,18 22,12 16,6"/><polyline points="8,6 2,12 8,18"/></svg>',
            number: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>'
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.loadHistory();
        
        if (this.currentView === 'camera') {
            this.startCamera();
        }
    }
    
    bindEvents() {
        // View toggle
        this.toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchView(btn.dataset.view));
        });
        
        // Upload area
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Scan image button
        this.scanImageButton.addEventListener('click', () => this.scanUploadedImage());
        
        // Copy button
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        
        // Clear history
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // Handle page visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.stopCamera();
            } else if (this.currentView === 'camera') {
                this.startCamera();
            }
        });
    }
    
    switchView(view) {
        if (view === this.currentView) return;
        
        this.currentView = view;
        
        // Update toggle buttons
        this.toggleBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });
        
        // Switch views
        this.cameraView.classList.toggle('active', view === 'camera');
        this.uploadView.classList.toggle('active', view === 'upload');
        
        // Handle camera
        if (view === 'camera') {
            this.startCamera();
        } else {
            this.stopCamera();
        }
    }
    
    async startCamera() {
        try {
            this.updateStatus('Initializing camera...', 'warning');
            
            const constraints = {
                video: {
                    facingMode: 'environment', // Use back camera on mobile
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;
            
            this.video.addEventListener('loadedmetadata', () => {
                this.video.play();
                this.updateStatus('Scanning...', 'active');
                this.isScanning = true;
                this.scanVideoFrame();
            });
            
        } catch (error) {
            console.error('Camera error:', error);
            this.updateStatus('Camera access denied or not available', 'error');
            this.isScanning = false;
        }
    }
    
    stopCamera() {
        this.isScanning = false;
        
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
    }
    
    scanVideoFrame() {
        if (!this.isScanning || this.video.paused || this.video.ended) {
            this.animationFrame = requestAnimationFrame(() => this.scanVideoFrame());
            return;
        }
        
        const width = this.video.videoWidth;
        const height = this.video.videoHeight;
        
        this.canvas.width = width;
        this.canvas.height = height;
        
        this.ctx.drawImage(this.video, 0, 0, width, height);
        
        const imageData = this.ctx.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, width, height, {
            inversionAttempts: "dontInvert"
        });
        
        if (code) {
            this.handleScanResult(code.data);
            // Continue scanning after a brief pause
            setTimeout(() => {
                if (this.isScanning) {
                    this.scanVideoFrame();
                }
            }, 1000);
            return;
        }
        
        this.animationFrame = requestAnimationFrame(() => this.scanVideoFrame());
    }
    
    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }
    
    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }
    
    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            this.processFile(files[0]);
        }
    }
    
    handleFileSelect(e) {
        const files = e.target.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }
    
    processFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.uploadedImageData = e.target.result;
            this.previewImage.src = this.uploadedImageData;
            this.uploadArea.style.display = 'none';
            this.uploadPreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
    
    scanUploadedImage() {
        if (!this.uploadedImageData) return;
        
        const img = new Image();
        img.onload = () => {
            this.canvas.width = img.width;
            this.canvas.height = img.height;
            this.ctx.drawImage(img, 0, 0);
            
            const imageData = this.ctx.getImageData(0, 0, img.width, img.height);
            const code = jsQR(imageData.data, img.width, img.height, {
                inversionAttempts: "dontInvert"
            });
            
            if (code) {
                this.handleScanResult(code.data);
            } else {
                this.showToast('No QR code found in the image');
            }
        };
        img.src = this.uploadedImageData;
    }
    
    async handleScanResult(data) {
        if (this.currentResult && this.currentResult.data === data) return;
        
        try {
            // Send to server for analysis and history
            const response = await fetch('/api/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    data: data,
                    type: 'QR_CODE',
                    timestamp: new Date().toISOString()
                })
            });
            
            const result = await response.json();
            this.currentResult = result;
            
            this.displayResult(result);
            this.addToHistory(result);
            
            if (this.currentView === 'camera') {
                this.showToast('QR Code scanned successfully!');
            }
            
        } catch (error) {
            console.error('Scan error:', error);
            // Display result even if server call fails
            this.currentResult = {
                id: Date.now(),
                data: data,
                type: 'QR_CODE',
                timestamp: new Date().toISOString(),
                details: { rawData: data, dataType: 'text', length: data.length }
            };
            this.displayResult(this.currentResult);
        }
    }
    
    displayResult(result) {
        const details = result.details;
        
        // Show result content
        this.noResult.style.display = 'none';
        this.resultContent.style.display = 'block';
        
        // Update badge
        this.resultBadge.style.display = 'inline-flex';
        this.resultBadge.textContent = details.dataType.toUpperCase();
        
        // Update type
        this.typeIcon.innerHTML = this.typeIcons[details.dataType] || this.typeIcons.text;
        this.typeLabel.textContent = details.dataType;
        
        // Update time
        this.resultTime.textContent = new Date(result.timestamp).toLocaleString();
        
        // Update raw data
        this.rawData.textContent = details.rawData;
        
        // Hide all sections first
        this.urlSection.style.display = 'none';
        this.wifiSection.style.display = 'none';
        this.vcardSection.style.display = 'none';
        this.jsonSection.style.display = 'none';
        
        // Show relevant sections based on data type
        if (details.dataType === 'url' && details.url) {
            this.urlSection.style.display = 'block';
            document.getElementById('urlProtocol').textContent = details.url.protocol;
            document.getElementById('urlHostname').textContent = details.url.hostname;
            document.getElementById('urlPath').textContent = details.url.pathname + details.url.search;
            this.openUrlBtn.href = details.rawData;
        } else if (details.dataType === 'wifi' && details.wifi) {
            this.wifiSection.style.display = 'block';
            document.getElementById('wifiSsid').textContent = details.wifi.ssid;
            document.getElementById('wifiType').textContent = details.wifi.type || 'WPA';
            document.getElementById('wifiPassword').textContent = details.wifi.password || 'None';
        } else if (details.dataType === 'vcard' && details.vcard) {
            this.vcardSection.style.display = 'block';
            document.getElementById('vcardName').textContent = details.vcard.name;
            document.getElementById('vcardPhone').textContent = details.vcard.phone || 'N/A';
            document.getElementById('vcardEmail').textContent = details.vcard.email || 'N/A';
        } else if (details.dataType === 'json' && details.jsonData) {
            this.jsonSection.style.display = 'block';
            document.getElementById('jsonData').textContent = JSON.stringify(details.jsonData, null, 2);
        }
    }
    
    copyToClipboard() {
        if (!this.currentResult) return;
        
        navigator.clipboard.writeText(this.currentResult.data).then(() => {
            this.showToast('Copied to clipboard!');
        }).catch(() => {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = this.currentResult.data;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showToast('Copied to clipboard!');
        });
    }
    
    addToHistory(result) {
        // Check if already exists
        const existingIndex = this.history.findIndex(h => h.data === result.data);
        if (existingIndex !== -1) {
            this.history.splice(existingIndex, 1);
        }
        
        this.history.unshift(result);
        this.renderHistory();
        this.saveHistory();
    }
    
    renderHistory() {
        if (this.history.length === 0) {
            this.noHistory.style.display = 'block';
            this.historyList.innerHTML = '';
            this.historyCount.textContent = '0 scans';
            return;
        }
        
        this.noHistory.style.display = 'none';
        this.historyCount.textContent = `${this.history.length} scan${this.history.length !== 1 ? 's' : ''}`;
        
        this.historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item ${this.currentResult && this.currentResult.id === item.id ? 'active' : ''}" 
                 data-index="${index}">
                <div class="history-icon">
                    ${this.typeIcons[item.details.dataType] || this.typeIcons.text}
                </div>
                <div class="history-info">
                    <div class="history-data">${this.escapeHtml(item.data)}</div>
                    <div class="history-meta">
                        <span class="history-type">${item.details.dataType}</span>
                        <span class="history-time">${this.formatTime(item.timestamp)}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Add click handlers
        this.historyList.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.currentResult = this.history[index];
                this.displayResult(this.currentResult);
                
                // Update active state
                this.historyList.querySelectorAll('.history-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
            });
        });
    }
    
    async loadHistory() {
        try {
            const response = await fetch('/api/history');
            this.history = await response.json();
        } catch (error) {
            console.error('Error loading history:', error);
            this.history = [];
        }
        this.renderHistory();
    }
    
    saveHistory() {
        // History is stored on the server, but we can also store locally as backup
        localStorage.setItem('qrScannerHistory', JSON.stringify(this.history.slice(0, 10)));
    }
    
    async clearHistory() {
        if (!confirm('Are you sure you want to clear all scan history?')) return;
        
        try {
            await fetch('/api/history', { method: 'DELETE' });
            this.history = [];
            this.renderHistory();
            this.showToast('History cleared');
        } catch (error) {
            console.error('Error clearing history:', error);
            this.history = [];
            this.renderHistory();
        }
    }
    
    updateStatus(message, type) {
        this.statusText.textContent = message;
        this.statusDot.className = 'status-dot';
        if (type) {
            this.statusDot.classList.add(type);
        }
    }
    
    showToast(message) {
        this.toastMessage.textContent = message;
        this.toast.classList.add('show');
        
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
    
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.qrScanner = new QRScanner();
});