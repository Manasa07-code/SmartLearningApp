// Video data
const videoData = {
    'moral-stories': [
        { id: 1, title: 'The Honest Woodcutter', duration: '2:18', thumbnail: '🪓' },
        { id: 2, title: 'The Lion and the Mouse', duration: '7:01', thumbnail: '🦁' },
        { id: 3, title: 'The Greedy Dog', duration: '2:8', thumbnail: '🐕' },
    ],
    'ramayana': [
        { id: 4, title: 'Birth of Rama', duration: '06:33', thumbnail: '👶' },
        { id: 5, title: 'Sita Swayamvar', duration: '09:04', thumbnail: '💐' },
        //{ id: 7, "Hanuman's Devotion", duration: '14:45', thumbnail: '🐒' },
        { id: 6, title: 'Rama Returns to Ayodhya', duration: '05:19', thumbnail: '🏰' }
    ],
    'mahabharata': [
        { id: 7, title: 'Birth of Pandavas', duration: '11:03', thumbnail: '👥' },
        { id: 8, title: 'Krishna and Arjuna', duration: '05:14', thumbnail: '🏹' },
        { id: 9, title: 'Bhagavad Gita Story', duration: '10:59', thumbnail: '📖' },
        //{ id: 12, title: "Draupadi's Courage", duration: '14:30', thumbnail: '👸' }
    ]
};

const categoryNames = {
    'moral-stories': 'Moral Stories',
    'ramayana': 'Ramayana Stories',
    'mahabharata': 'Mahabharata Stories'
};

// Load videos
window.addEventListener('load', function() {
    const category = localStorage.getItem('selectedCategory') || 'moral-stories';
    const videos = videoData[category] || [];
    
    // Set category title
    document.getElementById('categoryTitle').textContent = categoryNames[category];
    
    // Load screen time
    const today = new Date().toDateString();
    const savedData = localStorage.getItem('screenTimeData');
    let currentTime = 0;
    
    if (savedData) {
        const data = JSON.parse(savedData);
        if (data.date === today) {
            currentTime = data.minutes;
        }
    }
    
    const timeLimit = localStorage.getItem('screenTimeLimit') || 60;
    document.getElementById('currentTime').textContent = currentTime;
    document.getElementById('limitTime').textContent = timeLimit;
    
    // Display videos
    const videosGrid = document.getElementById('videosGrid');
    videosGrid.innerHTML = '';
    
    videos.forEach(video => {
        const videoCard = document.createElement('div');
        videoCard.className = 'video-card';
        videoCard.onclick = () => playVideo(video.id);
        
        videoCard.innerHTML = `
            <div class="video-thumbnail">${video.thumbnail}</div>
            <div class="video-info">
                <h3>${video.title}</h3>
                <span class="video-duration">⏱ ${video.duration}</span>
            </div>
        `;
        
        videosGrid.appendChild(videoCard);
    });
});

function playVideo(videoId) {
    localStorage.setItem('currentVideoId', videoId);
    window.location.href = 'video-player.html';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session data but keep registration data
        sessionStorage.clear();
        localStorage.removeItem('currentVideoId');
        localStorage.removeItem('selectedCategory');
        
        // Redirect to login page
        window.location.href = 'index.html';
    }
}
