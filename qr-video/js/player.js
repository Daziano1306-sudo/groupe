document.addEventListener('DOMContentLoaded', () => {
    const loadingScreen = document.getElementById('loadingScreen');
    const errorScreen = document.getElementById('errorScreen');
    const errorMessage = document.getElementById('errorMessage');
    const retryBtn = document.getElementById('retryBtn');
    const playerContainer = document.getElementById('playerContainer');
    const videoPlayer = document.getElementById('videoPlayer');
    const embedPlayer = document.getElementById('embedPlayer');
    const tapToPlay = document.getElementById('tapToPlay');
    const titleOverlay = document.getElementById('titleOverlay');
    const videoTitle = document.getElementById('videoTitle');
    const soundToggle = document.getElementById('soundToggle');
    const soundIcon = document.getElementById('soundIcon');
    const soundText = document.getElementById('soundText');
    const fullscreenToggle = document.getElementById('fullscreenToggle');

    const params = new URLSearchParams(window.location.search);
    const videoUrl = params.get('v');
    const title = params.get('t');
    const autoFullscreen = params.get('fs') === '1';
    const loop = params.get('loop') === '1';

    if (!videoUrl) {
        showError('Aucune vidéo spécifiée dans le lien.');
        return;
    }

    if (title) {
        videoTitle.textContent = title;
        titleOverlay.classList.remove('hidden');
        document.title = title + ' - QR Video';
    }

    const ytId = extractYouTubeId(videoUrl);
    const driveId = extractGoogleDriveId(videoUrl);

    if (ytId) {
        loadYouTube(ytId);
    } else if (driveId) {
        loadGoogleDrive(driveId);
    } else {
        loadDirectVideo(videoUrl);
    }

    function extractYouTubeId(url) {
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/
        ];
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return null;
    }

    function extractGoogleDriveId(url) {
        const patterns = [
            /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
            /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/,
            /drive\.google\.com\/uc\?.*id=([a-zA-Z0-9_-]+)/
        ];
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return null;
    }

    function loadGoogleDrive(fileId) {
        // Try direct video playback first (no Play button)
        const directUrl = 'https://drive.google.com/uc?export=download&id=' + fileId;

        videoPlayer.muted = true;
        videoPlayer.playsInline = true;
        if (loop) videoPlayer.loop = true;

        let fallbackTriggered = false;

        videoPlayer.addEventListener('loadeddata', () => {
            loadingScreen.classList.add('hidden');
            playerContainer.classList.remove('hidden');
            attemptAutoplay();
        }, { once: true });

        videoPlayer.addEventListener('error', () => {
            if (fallbackTriggered) return;
            fallbackTriggered = true;
            // Fallback: use Google Drive embed preview
            loadGoogleDriveEmbed(fileId);
        }, { once: true });

        // Timeout fallback: if video doesn't load in 8s, use embed
        setTimeout(() => {
            if (fallbackTriggered) return;
            if (videoPlayer.readyState < 2) {
                fallbackTriggered = true;
                loadGoogleDriveEmbed(fileId);
            }
        }, 8000);

        videoPlayer.src = directUrl;
        videoPlayer.load();
    }

    function loadGoogleDriveEmbed(fileId) {
        loadingScreen.classList.add('hidden');
        playerContainer.classList.remove('hidden');
        videoPlayer.classList.add('hidden');
        embedPlayer.classList.remove('hidden');
        soundToggle.classList.add('hidden');

        const iframe = document.createElement('iframe');
        iframe.src = 'https://drive.google.com/file/d/' + fileId + '/preview?autoplay=1';
        iframe.allow = 'autoplay; encrypted-media; fullscreen';
        iframe.allowFullscreen = true;
        embedPlayer.appendChild(iframe);

        if (autoFullscreen) {
            setTimeout(() => requestFullscreen(), 500);
        }
    }

    function loadDirectVideo(url) {
        videoPlayer.muted = true;
        videoPlayer.playsInline = true;
        if (loop) videoPlayer.loop = true;

        videoPlayer.addEventListener('loadeddata', () => {
            loadingScreen.classList.add('hidden');
            playerContainer.classList.remove('hidden');
            attemptAutoplay();
        }, { once: true });

        videoPlayer.addEventListener('error', () => {
            const mediaError = videoPlayer.error;
            let msg = 'Impossible de charger la vidéo.';
            if (mediaError) {
                switch (mediaError.code) {
                    case 1: msg = 'Lecture annulée.'; break;
                    case 2: msg = 'Erreur réseau. Vérifiez votre connexion.'; break;
                    case 3: msg = 'Format vidéo non supporté.'; break;
                    case 4: msg = 'Vidéo non disponible ou URL invalide.'; break;
                }
            }
            showError(msg);
        }, { once: true });

        videoPlayer.src = url;
        videoPlayer.load();
    }

    function attemptAutoplay() {
        const playPromise = videoPlayer.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                // Autoplay succeeded
                if (autoFullscreen) requestFullscreen();
            }).catch(() => {
                // Autoplay blocked — try muted
                videoPlayer.muted = true;
                videoPlayer.play().then(() => {
                    if (autoFullscreen) requestFullscreen();
                }).catch(() => {
                    // Even muted autoplay blocked — show tap to play
                    showTapToPlay();
                });
            });
        }
    }

    function showTapToPlay() {
        tapToPlay.classList.remove('hidden');
        tapToPlay.addEventListener('click', () => {
            tapToPlay.classList.add('hidden');
            videoPlayer.muted = true;
            videoPlayer.play().then(() => {
                if (autoFullscreen) requestFullscreen();
            }).catch(() => {
                showError('Impossible de lancer la lecture.');
            });
        }, { once: true });
    }

    function loadYouTube(ytId) {
        loadingScreen.classList.add('hidden');
        playerContainer.classList.remove('hidden');
        videoPlayer.classList.add('hidden');
        embedPlayer.classList.remove('hidden');
        soundToggle.classList.add('hidden');

        const embedParams = [
            'autoplay=1',
            'mute=0',
            'playsinline=1',
            'rel=0',
            'modestbranding=1',
            'controls=1'
        ];
        if (loop) embedParams.push('loop=1', 'playlist=' + ytId);

        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube.com/embed/' + ytId + '?' + embedParams.join('&');
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        iframe.allowFullscreen = true;
        embedPlayer.appendChild(iframe);

        if (autoFullscreen) {
            setTimeout(() => requestFullscreen(), 500);
        }
    }

    function showError(msg) {
        loadingScreen.classList.add('hidden');
        playerContainer.classList.add('hidden');
        errorScreen.classList.remove('hidden');
        errorMessage.textContent = msg;
    }

    retryBtn.addEventListener('click', () => {
        window.location.reload();
    });

    // Sound toggle
    let isMuted = true;
    soundToggle.addEventListener('click', () => {
        isMuted = !isMuted;
        videoPlayer.muted = isMuted;

        if (isMuted) {
            soundIcon.textContent = '🔇';
            soundText.textContent = 'Activer le son';
        } else {
            soundIcon.textContent = '🔊';
            soundText.textContent = 'Son activé';
            setTimeout(() => {
                soundToggle.style.opacity = '0.3';
            }, 2000);
        }
        soundToggle.style.opacity = '1';
    });

    // Fullscreen toggle
    fullscreenToggle.addEventListener('click', () => {
        requestFullscreen();
    });

    function requestFullscreen() {
        const el = document.documentElement;
        const rfs = el.requestFullscreen
            || el.webkitRequestFullscreen
            || el.mozRequestFullScreen
            || el.msRequestFullscreen;
        if (rfs) {
            rfs.call(el).catch(() => {});
        }
    }

    // Tap to show/hide controls
    let controlsTimeout;
    playerContainer.addEventListener('click', (e) => {
        if (e.target === soundToggle || soundToggle.contains(e.target)
            || e.target === fullscreenToggle || fullscreenToggle.contains(e.target)
            || e.target === tapToPlay || tapToPlay.contains(e.target)) {
            return;
        }

        soundToggle.style.opacity = '1';
        fullscreenToggle.style.opacity = '1';

        clearTimeout(controlsTimeout);
        controlsTimeout = setTimeout(() => {
            if (!videoPlayer.muted) {
                soundToggle.style.opacity = '0.3';
            }
            fullscreenToggle.style.opacity = '0.3';
        }, 3000);
    });
});
