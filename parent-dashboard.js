// Check if parent is verified
window.addEventListener('load', function() {
    const isParentVerified = sessionStorage.getItem('parentVerified');
    
    if (!isParentVerified) {
        alert('⚠️ Access Denied: Only parents can access the dashboard.');
        window.location.href = 'categories.html';
        return;
    }
    
    loadDashboardData();
});

function loadDashboardData() {
    // Load child information
    const childData = JSON.parse(localStorage.getItem('childUser'));
    if (childData) {
        document.getElementById('childNameDisplay').textContent = childData.name;
        document.getElementById('childAgeDisplay').textContent = childData.age + ' years';
        document.getElementById('childLanguageDisplay').textContent = capitalizeFirst(childData.language);
        document.getElementById('childAvatarDisplay').textContent = childData.avatar;
    }
    
    // Load screen time data
    loadScreenTimeStats();
    
    // Load watch history
    loadWatchHistory();
    
    // Load category breakdown
    loadCategoryBreakdown();
    
    // Load weekly activity
    loadWeeklyActivity();
}

function loadScreenTimeStats() {
    const today = new Date().toDateString();
    const screenTimeLimit = parseInt(localStorage.getItem('screenTimeLimit')) || 60;
    
    // Today's time
    const savedData = localStorage.getItem('screenTimeData');
    let todayMinutes = 0;
    
    if (savedData) {
        const data = JSON.parse(savedData);
        if (data.date === today) {
            todayMinutes = data.minutes;
        }
    }
    
    // Weekly time
    const weeklyData = JSON.parse(localStorage.getItem('weeklyScreenTime')) || {};
    let weekTotal = 0;
    let daysWithActivity = 0;
    
    Object.values(weeklyData).forEach(minutes => {
        if (minutes > 0) {
            weekTotal += minutes;
            daysWithActivity++;
        }
    });
    
    const avgTime = daysWithActivity > 0 ? Math.round(weekTotal / daysWithActivity) : 0;
    
    // Update display
    document.getElementById('todayTime').textContent = todayMinutes + ' min';
    document.getElementById('dailyLimit').textContent = screenTimeLimit + ' min';
    document.getElementById('weekTime').textContent = weekTotal + ' min';
    document.getElementById('avgTime').textContent = avgTime + ' min';
    
    // Update progress bar
    const progressPercent = Math.min(100, Math.round((todayMinutes / screenTimeLimit) * 100));
    document.getElementById('progressPercent').textContent = progressPercent + '%';
    document.getElementById('progressFill').style.width = progressPercent + '%';
    
    // Change color based on usage
    const progressFill = document.getElementById('progressFill');
    if (progressPercent < 50) {
        progressFill.style.background = '#4ecdc4';
    } else if (progressPercent < 80) {
        progressFill.style.background = '#f39c12';
    } else {
        progressFill.style.background = '#e74c3c';
    }
}

function loadWatchHistory() {
    const watchHistory = JSON.parse(localStorage.getItem('watchHistory')) || [];
    const historyList = document.getElementById('watchHistoryList');
    
    if (watchHistory.length === 0) {
        historyList.innerHTML = '<div class="empty-state"><p>📺 No videos watched yet</p></div>';
        return;
    }
    
    // Sort by date (newest first)
    watchHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    historyList.innerHTML = '';
    watchHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.setAttribute('data-date', item.date);
        
        const date = new Date(item.timestamp);
        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        historyItem.innerHTML = `
            <div class="history-icon">${getCategoryIcon(item.category)}</div>
            <div class="history-details">
                <div class="history-title">${item.title}</div>
                <div class="history-meta">
                    <span>${getCategoryName(item.category)}</span>
                    <span>•</span>
                    <span>${dateStr} at ${timeStr}</span>
                </div>
            </div>
            <div class="history-status">✓ Completed</div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

function loadCategoryBreakdown() {
    const watchHistory = JSON.parse(localStorage.getItem('watchHistory')) || [];
    
    const categoryCounts = {
        'moral-stories': 0,
        'ramayana': 0,
        'mahabharata': 0
    };
    
    watchHistory.forEach(item => {
        if (categoryCounts[item.category] !== undefined) {
            categoryCounts[item.category]++;
        }
    });
    
    const total = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
    
    // Update counts and bars
    document.getElementById('moralCount').textContent = categoryCounts['moral-stories'] + ' videos';
    document.getElementById('ramayanaCount').textContent = categoryCounts['ramayana'] + ' videos';
    document.getElementById('mahabharataCount').textContent = categoryCounts['mahabharata'] + ' videos';
    
    if (total > 0) {
        const moralPercent = (categoryCounts['moral-stories'] / total) * 100;
        const ramayanaPercent = (categoryCounts['ramayana'] / total) * 100;
        const mahabharataPercent = (categoryCounts['mahabharata'] / total) * 100;
        
        document.getElementById('moralBar').style.width = moralPercent + '%';
        document.getElementById('ramayanaBar').style.width = ramayanaPercent + '%';
        document.getElementById('mahabharataBar').style.width = mahabharataPercent + '%';
    }
}

function loadWeeklyActivity() {
    const weeklyData = JSON.parse(localStorage.getItem('weeklyScreenTime')) || {};
    const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    
    // Find max value for scaling
    const maxMinutes = Math.max(...Object.values(weeklyData), 60);
    
    days.forEach(day => {
        const minutes = weeklyData[day] || 0;
        const percent = maxMinutes > 0 ? (minutes / maxMinutes) * 100 : 0;
        
        document.getElementById(day + 'Bar').style.height = percent + '%';
        document.getElementById(day + 'Value').textContent = minutes + 'm';
    });
}

function filterHistory(filter) {
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const today = new Date().toDateString();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const historyItems = document.querySelectorAll('.history-item');
    
    historyItems.forEach(item => {
        const itemDate = item.getAttribute('data-date');
        
        if (filter === 'all') {
            item.style.display = 'flex';
        } else if (filter === 'today') {
            item.style.display = itemDate === today ? 'flex' : 'none';
        } else if (filter === 'week') {
            const itemDateObj = new Date(itemDate);
            item.style.display = itemDateObj >= weekAgo ? 'flex' : 'none';
        }
    });
}

function getCategoryIcon(category) {
    const icons = {
        'moral-stories': '🎭',
        'ramayana': '🏹',
        'mahabharata': '⚔️'
    };
    return icons[category] || '🎬';
}

function getCategoryName(category) {
    const names = {
        'moral-stories': 'Moral Stories',
        'ramayana': 'Ramayana',
        'mahabharata': 'Mahabharata'
    };
    return names[category] || 'Unknown';
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function exitDashboard() {
    sessionStorage.removeItem('parentVerified');
    window.location.href = 'categories.html';
}
