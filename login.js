// Child Login Form - Simple name + parent phone
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearErrors();
    
    const childName = document.getElementById('childName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    
    let isValid = true;
    
    // Validate child name
    if (!childName) {
        showError('childNameError', 'Please enter your name');
        isValid = false;
    } else if (childName.length < 2) {
        showError('childNameError', 'Name must be at least 2 characters');
        isValid = false;
    } else if (!validateName(childName)) {
        showError('childNameError', 'Invalid name format');
        isValid = false;
    }
    
    // Validate phone
    if (!phone) {
        showError('phoneError', 'Phone number is required');
        isValid = false;
    } else if (!validatePhone(phone)) {
        showError('phoneError', 'Please enter a valid 10-digit mobile number');
        isValid = false;
    }
    
    if (isValid) {
        // Check if parent account exists with this phone
        const storedUser = localStorage.getItem('parentUser');
        const storedChild = localStorage.getItem('childUser');
        
        if (!storedUser) {
            showErrorBox('No account found with this phone number. Please ask your parent to register first.');
            return;
        }
        
        const userData = JSON.parse(storedUser);
        const childData = JSON.parse(storedChild);
        
        // Verify phone number matches
        if (userData.phone !== phone) {
            showErrorBox('Invalid phone number. Please use your parent\'s registered phone number.');
            return;
        }
        
        // Verify child name matches
        if (childData.name.toLowerCase() !== childName.toLowerCase()) {
            showErrorBox('Name does not match. Please enter the name your parent registered.');
            return;
        }
        
        // Check if today is an allowed day
        const allowedDays = JSON.parse(localStorage.getItem('allowedDays')) || {
            monday: true, tuesday: true, wednesday: true, thursday: true,
            friday: true, saturday: true, sunday: true
        };
        
        const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const todayName = dayNames[today];
        
        if (!allowedDays[todayName]) {
            showErrorBox('Sorry! The app is not available today. Please try on an allowed day.');
            return;
        }
        
        // Login successful
        window.location.href = 'welcome.html';
    }
});

// Real-time child name validation
document.getElementById('childName').addEventListener('input', function(e) {
    let value = e.target.value;
    const errorElement = document.getElementById('childNameError');
    
    // Check for leading space
    if (value.startsWith(' ')) {
        errorElement.textContent = 'Name cannot start with space';
        e.target.classList.add('error');
        return;
    }
    
    // Check for trailing space
    if (value.endsWith(' ') && value.length > 1) {
        errorElement.textContent = 'Name cannot end with space';
        e.target.classList.add('error');
        return;
    }
    
    // Check for multiple consecutive spaces
    if (/\s{2,}/.test(value)) {
        errorElement.textContent = 'Only one space allowed between words';
        e.target.classList.add('error');
        return;
    }
    
    // Check for numbers
    if (/\d/.test(value)) {
        errorElement.textContent = 'Numbers are not allowed in name';
        e.target.classList.add('error');
        return;
    }
    
    // Check for special characters (except dot)
    if (/[^a-zA-Z\s.]/.test(value)) {
        errorElement.textContent = 'Only letters, spaces, and dot (.) are allowed';
        e.target.classList.add('error');
        return;
    }
    
    // Check for multiple dots
    if ((value.match(/\./g) || []).length > 1) {
        errorElement.textContent = 'Only one dot (.) allowed after initial';
        e.target.classList.add('error');
        return;
    }
    
    // Check if dot is used correctly
    if (value.includes('.')) {
        const dotIndex = value.indexOf('.');
        if (dotIndex === 0) {
            errorElement.textContent = 'Dot cannot be at the start';
            e.target.classList.add('error');
            return;
        }
        if (dotIndex > 1 && value[dotIndex - 2] !== ' ') {
            errorElement.textContent = 'Dot should be after a single letter initial (e.g., P.Bhanu)';
            e.target.classList.add('error');
            return;
        }
    }
    
    // If all checks pass, clear error
    errorElement.textContent = '';
    e.target.classList.remove('error');
});

function validateName(name) {
    // No leading or trailing spaces
    if (name !== name.trim()) return false;
    
    // Only letters, spaces, and one dot
    if (!/^[a-zA-Z\s.]+$/.test(name)) return false;
    
    // No multiple consecutive spaces
    if (/\s{2,}/.test(name)) return false;
    
    // Maximum one dot
    if ((name.match(/\./g) || []).length > 1) return false;
    
    // No numbers
    if (/\d/.test(name)) return false;
    
    return true;
}

function validatePhone(phone) {
    const re = /^[6-9]\d{9}$/;
    return re.test(phone);
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    const inputElement = document.getElementById(elementId.replace('Error', ''));
    inputElement.classList.add('error');
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-text');
    errorElements.forEach(el => el.textContent = '');
    const inputElements = document.querySelectorAll('input');
    inputElements.forEach(el => el.classList.remove('error'));
    document.getElementById('errorMessage').style.display = 'none';
}

function showErrorBox(message) {
    const errorBox = document.getElementById('errorMessage');
    errorBox.textContent = message;
    errorBox.style.display = 'block';
}
