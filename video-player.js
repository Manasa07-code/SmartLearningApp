// Video details
// Video details with actual video sources
const videoDetails = {
    // Moral Stories Videos
    1: { 
        title: 'The Honest Woodcutter', 
        moral: 'Honesty is always rewarded.', 
        category: 'moral-stories',
        videoUrl: 'https://www.youtube.com/embed/SczhbM-nno0',  // Replace with actual URL
        videoType: 'youtube'  // or 'mp4'
    },
    2: { 
        title: 'The Lion and the Mouse', 
        moral: 'Kindness is never wasted.', 
        category: 'moral-stories',
        videoUrl: 'https://www.youtube.com/embed/qwI3ApgCQ_E',
        videoType: 'youtube'
    },
    3: { 
        title: 'The Greedy Dog', 
        moral: 'Greed leads to loss.', 
        category: 'moral-stories',
        videoUrl: 'https://www.youtube.com/embed/TtJL9GXPB60',
        videoType: 'youtube'
    },
    
    
    // Ramayana Videos
    4: { 
        title: 'Birth of Rama', 
        moral: 'Destiny shapes great leaders.', 
        category: 'ramayana',
        videoUrl: 'https://www.youtube.com/embed/VZNTHEnA7cI',
        videoType: 'youtube'
    },
    5: { 
        title: 'Sita Swayamvar', 
        moral: 'True strength wins hearts.', 
        category: 'ramayana',
        videoUrl: 'https://www.youtube.com/embed/cQFeZPyqZnA',
        videoType: 'youtube'
    },
    6: { 
        title: 'Rama Returns to Ayodhya', 
        moral: 'Good always triumphs over evil.', 
        category: 'ramayana',
        videoUrl: 'https://www.youtube.com/embed/cvCv7kTcRXI',
        videoType: 'youtube'
    },
    
    // Mahabharata Videos
    7: { 
        title: 'Birth of Pandavas', 
        moral: 'Unity is strength.', 
        category: 'mahabharata',
        videoUrl: 'https://www.youtube.com/embed/6G-kycLQ-kI',
        videoType: 'youtube'
    },
    8: { 
        title: 'Krishna and Arjuna', 
        moral: 'Friendship guides us through challenges.', 
        category: 'mahabharata',
        videoUrl: 'https://www.youtube.com/embed/j6CEDRkeNmk',
        videoType: 'youtube'
    },
    9: { 
        title: 'Bhagavad Gita Story', 
        moral: 'Do your duty without expecting results.', 
        category: 'mahabharata',
        videoUrl: 'https://www.youtube.com/embed/qKRuY4ZFwrk',
        videoType: 'youtube'
    }
};


// Global variables
let isPaused = false;
let screenTime = 0;
let screenTimeLimit = 60;
let additionalTime = 30;
let autoplayEnabled = true;
let videoEndTimer = null;
let currentVideo = null;
let youtubePlayer=null;

// SINGLE load event listener - MERGED all initialization
window.addEventListener('load', function() {
    console.log('Video player loaded');
    
    // Load video
    loadVideo();
    
    // Load autoplay preference
    const savedAutoplay = localStorage.getItem('autoplayEnabled');
    if (savedAutoplay !== null) {
        autoplayEnabled = savedAutoplay === 'true';
    }
    updateAutoplayButton();
    
    // Load screen time
    loadScreenTime();
    
    // Load parent data
    const parentUser = JSON.parse(localStorage.getItem('parentUser'));
    if (parentUser) {
        document.getElementById('parentName').textContent = parentUser.name;
        document.getElementById('parentPhoneModal').textContent = parentUser.phone || 'Not provided';
    }
    
    // Track screen time (every 60 seconds = 1 minute for demo)
    setInterval(() => {
        if (!isPaused) {
            updateScreenTime();
        }
    }, 60000);
});

// Load and play video
function loadVideo() {
    const videoId = localStorage.getItem('currentVideoId') || 1;
    currentVideo = videoDetails[videoId];
    
    if (!currentVideo) {
        console.error('Video not found:', videoId);
        return;
    }
    
    console.log('Loading video:', currentVideo.title);
    
    const youtubePlayer = document.getElementById('youtubePlayer');
    const mp4Player = document.getElementById('mp4Player');
    const videoPlaceholder = document.getElementById('videoPlaceholder');
    const youtubeFrame = document.getElementById('youtubeFrame');
    
    // Hide placeholder
    videoPlaceholder.style.display = 'none';
    
    if (currentVideo.videoType === 'youtube') {
        // Show YouTube player
        youtubePlayer.style.display = 'block';
        mp4Player.style.display = 'none';
        
        // Load YouTube video with autoplay
        youtubeFrame.src = currentVideo.videoUrl + '?autoplay=1&rel=0&playsinline=1';
        
        // Set timer for video end (approximate 5 minutes)
        if (videoEndTimer) clearTimeout(videoEndTimer);
        videoEndTimer = setTimeout(() => {
            showMoral();
        }, 300000); // 5 minutes
        
    } else if (currentVideo.videoType === 'mp4') {
        youtubePlayer.style.display = 'none';
        mp4Player.style.display = 'block';
        const mp4Video = document.getElementById('mp4Video');
        const mp4Source = document.getElementById('mp4Source');
        mp4Source.src = currentVideo.videoUrl;
        mp4Video.load();
        mp4Video.play();
        
        mp4Video.onended = function() {
            showMoral();
        };
    }
    
    // Update title
    videoPlaceholder.innerHTML = '🎬 Playing: ' + currentVideo.title;
}

function loadScreenTime() {
    const today = new Date().toDateString();
    const savedData = localStorage.getItem('screenTimeData');
    
    if (savedData) {
        const data = JSON.parse(savedData);
        if (data.date === today) {
            screenTime = data.minutes;
        } else {
            screenTime = 0;
            saveScreenTime();
        }
    } else {
        screenTime = 0;
        saveScreenTime();
    }
    
    screenTimeLimit = parseInt(localStorage.getItem('screenTimeLimit')) || 60;
    updateScreenTimeDisplay();
}

function updateScreenTime() {
    screenTime++;
    saveScreenTime();
    updateScreenTimeDisplay();
    
    if (screenTime >= screenTimeLimit) {
        showTimeLimitModal();
    }
}

function saveScreenTime() {
    const today = new Date().toDateString();
    localStorage.setItem('screenTimeData', JSON.stringify({
        date: today,
        minutes: screenTime
    }));
}

function updateScreenTimeDisplay() {
    document.getElementById('screenTime').textContent = screenTime;
    document.getElementById('screenLimit').textContent = screenTimeLimit;
}

// FIXED: Pause button - works for both YouTube and MP4
/*function togglePause() {
    const youtubePlayer = document.getElementById('youtubePlayer');
    const mp4Player = document.getElementById('mp4Player');
    const btn = document.getElementById('pauseBtn');
    
    if (youtubePlayer.style.display === 'block') {
        // For YouTube, we need to pause the iframe
        const iframe = document.getElementById('youtubeFrame');
        // YouTube iframe pause requires API - for now, show message
        isPaused = !isPaused;
        btn.textContent = isPaused ? '▶ Play' : '⏸ Pause';
        alert(isPaused ? 'Video paused (YouTube). Click Play to resume.' : 'Video resumed.');
        
    } else if (mp4Player.style.display === 'block') {
        const mp4Video = document.getElementById('mp4Video');
        if (isPaused) {
            mp4Video.play();
            btn.textContent = '⏸ Pause';
            isPaused = false;
        } else {
            mp4Video.pause();
            btn.textContent = '▶ Play';
            isPaused = true;
        }
    } else {
        isPaused = !isPaused;
        btn.textContent = isPaused ? '▶ Play' : '⏸ Pause';
    }
}*/

function showMoral() {
    // Clear any pending timer
    if (videoEndTimer) {
        clearTimeout(videoEndTimer);
        videoEndTimer = null;
    }
    
    document.getElementById('videoSection').style.display = 'none';
    document.getElementById('moralSection').style.display = 'block';
    document.getElementById('moralMessage').textContent = currentVideo.moral;
    
    // Track video completion
    trackVideoCompletion();
    
    // If autoplay is enabled, automatically play next video after 3 seconds
    if (autoplayEnabled) {
        setTimeout(() => {
            autoplayNextVideo();
        }, 3000);
    }
}

function trackVideoCompletion() {
    let watchHistory = JSON.parse(localStorage.getItem('watchHistory')) || [];
    
    watchHistory.push({
        videoId: localStorage.getItem('currentVideoId'),
        title: currentVideo.title,
        category: currentVideo.category,
        timestamp: new Date().toISOString(),
        date: new Date().toDateString()
    });
    
    localStorage.setItem('watchHistory', JSON.stringify(watchHistory));
    updateWeeklyScreenTime();
}

function updateWeeklyScreenTime() {
    const today = new Date();
    const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayName = dayNames[today.getDay()];
    
    let weeklyData = JSON.parse(localStorage.getItem('weeklyScreenTime')) || {};
    const savedData = localStorage.getItem('screenTimeData');
    
    if (savedData) {
        const data = JSON.parse(savedData);
        if (data.date === today.toDateString()) {
            weeklyData[todayName] = data.minutes;
        }
    }
    
    localStorage.setItem('weeklyScreenTime', JSON.stringify(weeklyData));
}

// FIXED: Skip to next video
function skipToNext() {
    // Clear timer and show moral immediately
    if (videoEndTimer) {
        clearTimeout(videoEndTimer);
        videoEndTimer = null;
    }
    showMoral();
}

function toggleAutoplay() {
    autoplayEnabled = !autoplayEnabled;
    localStorage.setItem('autoplayEnabled', autoplayEnabled);
    updateAutoplayButton();
    
    const status = autoplayEnabled ? 'ON' : 'OFF';
    alert(`Autoplay turned ${status}`);
}

function updateAutoplayButton() {
    const statusText = document.getElementById('autoplayStatus');
    const icon = document.getElementById('autoplayIcon');
    const btn = document.getElementById('autoplayBtn');
    
    if (autoplayEnabled) {
        statusText.textContent = 'ON';
        icon.textContent = '🔄';
        btn.style.background = '#4ecdc4';
    } else {
        statusText.textContent = 'OFF';
        icon.textContent = '⏸';
        btn.style.background = '#95a5a6';
    }
}

function autoplayNextVideo() {
    const currentId = parseInt(localStorage.getItem('currentVideoId')) || 1;
    const category = localStorage.getItem('selectedCategory') || 'moral-stories';
    
    // Get all videos in current category
    const categoryVideos = Object.values(videoDetails).filter(v => v.category === category);
    const currentIndex = categoryVideos.findIndex(v => {
        const vId = Object.keys(videoDetails).find(key => videoDetails[key] === v);
        return parseInt(vId) === currentId;
    });
    
    // Check if there's a next video
    if (currentIndex < categoryVideos.length - 1) {
        const nextVideo = categoryVideos[currentIndex + 1];
        const nextId = Object.keys(videoDetails).find(key => videoDetails[key] === nextVideo);
        
        localStorage.setItem('currentVideoId', nextId);
        window.location.reload();
    } else {
        alert('🎉 All videos completed! Going back to video list.');
        backToList();
    }
}

function nextVideo() {
    autoplayNextVideo();
}

function backToList() {
    window.location.href = 'video-list.html';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.clear();
        localStorage.removeItem('currentVideoId');
        localStorage.removeItem('selectedCategory');
        window.location.href = 'index.html';
    }
}

function showTimeLimitModal() {
    isPaused = true;
    document.getElementById('timeLimitModal').style.display = 'flex';
    document.getElementById('modalCurrentTime').textContent = screenTime;
    document.getElementById('modalLimitTime').textContent = screenTimeLimit;
}

function showApprovalStep() {
    document.getElementById('modalStep1').style.display = 'none';
    document.getElementById('modalStep2').style.display = 'block';
}

function selectAdditionalTime(minutes) {
    additionalTime = minutes;
    document.getElementById('selectedTime').textContent = minutes;
    
    document.querySelectorAll('.time-option').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

function approveTime() {
    screenTimeLimit += additionalTime;
    localStorage.setItem('screenTimeLimit', screenTimeLimit);
    
    document.getElementById('timeLimitModal').style.display = 'none';
    isPaused = false;
    updateScreenTimeDisplay();
    
    alert(`✓ Approved! ${additionalTime} more minutes added. New limit: ${screenTimeLimit} minutes`);
}

function endSession() {
    alert('Session ended. See you tomorrow!');
    window.location.href = 'categories.html';
}