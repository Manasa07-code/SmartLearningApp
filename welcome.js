// Load child data and display welcome message
window.addEventListener('load', function() {
    const childUser = JSON.parse(localStorage.getItem('childUser'));
    
    if (childUser) {
        document.getElementById('childName').textContent = childUser.name;
        document.getElementById('welcomeAvatar').textContent = childUser.avatar;
    }
    
    // Auto-redirect to categories after 3 seconds
    setTimeout(() => {
        window.location.href = 'categories.html';
    }, 3000);
});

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
