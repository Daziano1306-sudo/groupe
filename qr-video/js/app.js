document.addEventListener('DOMContentLoaded', () => {
    const videoUrlInput = document.getElementById('videoUrl');
    const videoTitleInput = document.getElementById('videoTitle');
    const autoFullscreenCheckbox = document.getElementById('autoFullscreen');
    const loopVideoCheckbox = document.getElementById('loopVideo');
    const generateBtn = document.getElementById('generateBtn');
    const qrResult = document.getElementById('qrResult');
    const qrCodeDiv = document.getElementById('qrCode');
    const downloadBtn = document.getElementById('downloadBtn');
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    const testBtn = document.getElementById('testBtn');
    const playerLinkEl = document.getElementById('playerLink');

    let currentQR = null;
    let currentPlayerUrl = '';

    function getBaseUrl() {
        const loc = window.location;
        const path = loc.pathname.substring(0, loc.pathname.lastIndexOf('/') + 1);
        return loc.origin + path;
    }

    function buildPlayerUrl(videoUrl, title, fullscreen, loop) {
        const base = getBaseUrl() + 'player.html';
        const params = new URLSearchParams();
        params.set('v', videoUrl);
        if (title) params.set('t', title);
        if (fullscreen) params.set('fs', '1');
        if (loop) params.set('loop', '1');
        return base + '?' + params.toString();
    }

    function showToast(message) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }

    function generateQR() {
        const videoUrl = videoUrlInput.value.trim();
        if (!videoUrl) {
            showToast('Veuillez entrer une URL de vidéo');
            videoUrlInput.focus();
            return;
        }

        try {
            new URL(videoUrl);
        } catch {
            showToast('URL invalide. Vérifiez le format.');
            videoUrlInput.focus();
            return;
        }

        const title = videoTitleInput.value.trim();
        const fullscreen = autoFullscreenCheckbox.checked;
        const loop = loopVideoCheckbox.checked;

        currentPlayerUrl = buildPlayerUrl(videoUrl, title, fullscreen, loop);

        qrCodeDiv.innerHTML = '';
        currentQR = new QRCode(qrCodeDiv, {
            text: currentPlayerUrl,
            width: 220,
            height: 220,
            colorDark: '#1a1a2e',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
        });

        playerLinkEl.innerHTML = '<a href="' + currentPlayerUrl + '" target="_blank">' + currentPlayerUrl + '</a>';
        qrResult.classList.remove('hidden');
        qrResult.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    generateBtn.addEventListener('click', generateQR);

    videoUrlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') generateQR();
    });

    downloadBtn.addEventListener('click', () => {
        const canvas = qrCodeDiv.querySelector('canvas');
        if (!canvas) {
            showToast('Générez d\'abord un QR code');
            return;
        }

        const padding = 40;
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = canvas.width + padding * 2;
        exportCanvas.height = canvas.height + padding * 2;
        const ctx = exportCanvas.getContext('2d');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        ctx.drawImage(canvas, padding, padding);

        const link = document.createElement('a');
        link.download = 'qr-video-' + Date.now() + '.png';
        link.href = exportCanvas.toDataURL('image/png');
        link.click();

        showToast('QR Code téléchargé !');
    });

    copyLinkBtn.addEventListener('click', () => {
        if (!currentPlayerUrl) {
            showToast('Générez d\'abord un QR code');
            return;
        }
        navigator.clipboard.writeText(currentPlayerUrl).then(() => {
            showToast('Lien copié dans le presse-papier !');
        }).catch(() => {
            const input = document.createElement('input');
            input.value = currentPlayerUrl;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            showToast('Lien copié !');
        });
    });

    testBtn.addEventListener('click', () => {
        if (currentPlayerUrl) {
            window.open(currentPlayerUrl, '_blank');
        }
    });
});
