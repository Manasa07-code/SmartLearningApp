// Check if parent is registered
window.addEventListener('load', function() {
    const parentUser = localStorage.getItem('parentUser');
    const settingsComplete = localStorage.getItem('settingsComplete');
    
    if (!parentUser) {
        alert('Please register first');
        window.location.href = 'parent-registration.html';
        return;
    }
    
    if (settingsComplete === 'true') {
        // Settings already complete, redirect to login
        window.location.href = 'index.html';
        return;
    }
});

let selectedAvatar = '';

// Avatar selection
document.querySelectorAll('.avatar-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.avatar-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        this.classList.add('selected');
        selectedAvatar = this.getAttribute('data-avatar');
        document.getElementById('selectedAvatar').value = selectedAvatar;
        document.getElementById('avatarError').textContent = '';
    });
});

// Time limit quick select
function setTimeLimit(minutes) {
    document.getElementById('timeLimit').value = minutes;
    document.getElementById('timeLimitError').textContent = '';
}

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

// Form submission
document.getElementById('settingsSetupForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    clearErrors();
    
    const childName = document.getElementById('childName').value.trim();
    const age = document.getElementById('age').value;
    //const language = document.getElementById('language').value;
    const avatar = document.getElementById('selectedAvatar').value;
    const timeLimit = document.getElementById('timeLimit').value;
    
    const allowedCategories = {
        moralStories: document.getElementById('allowMoralStories').checked,
        ramayana: document.getElementById('allowRamayana').checked,
        mahabharata: document.getElementById('allowMahabharata').checked
    };
    
    const allowedDays = {
        monday: document.getElementById('allowMonday').checked,
        tuesday: document.getElementById('allowTuesday').checked,
        wednesday: document.getElementById('allowWednesday').checked,
        thursday: document.getElementById('allowThursday').checked,
        friday: document.getElementById('allowFriday').checked,
        saturday: document.getElementById('allowSaturday').checked,
        sunday: document.getElementById('allowSunday').checked
    };
    
    let isValid = true;
    
    // Validate child details
    if (!childName || childName.length < 2) {
        showError('childNameError', 'Child name must be at least 2 characters');
        isValid = false;
    } else if (!validateName(childName)) {
        showError('childNameError', 'Invalid name format');
        isValid = false;
    }
    
    if (!age || age < 2 || age > 12) {
        showError('ageError', 'Age must be between 2 and 12 years');
        isValid = false;
    }
    
    /*if (!language) {
        showError('languageError', 'Please select a language');
        isValid = false;
    }*/
    
    if (!avatar) {
        showError('avatarError', 'Please select an avatar');
        isValid = false;
    }
    
    // Validate settings
    if (!timeLimit || timeLimit < 10 || timeLimit > 180) {
        showError('timeLimitError', 'Time limit must be between 10 and 180 minutes');
        isValid = false;
    }
    
    if (!allowedCategories.moralStories && !allowedCategories.ramayana && !allowedCategories.mahabharata) {
        showError('categoryError', 'Please select at least one category');
        isValid = false;
    }
    
    const hasAllowedDay = Object.values(allowedDays).some(day => day);
    if (!hasAllowedDay) {
        showError('daysError', 'Please select at least one day');
        isValid = false;
    }
    
    if (isValid) {
        // Save child data
        const childData = {
            id: Date.now(),
            name: childName,
            age: age,
            //language: language,
            avatar: avatar
        };
        
        // Save all settings
        localStorage.setItem('childUser', JSON.stringify(childData));
        localStorage.setItem('screenTimeLimit', timeLimit);
        localStorage.setItem('allowedCategories', JSON.stringify(allowedCategories));
        localStorage.setItem('allowedDays', JSON.stringify(allowedDays));
        localStorage.setItem('settingsComplete', 'true');
        
        // Show success and redirect
        alert('✓ Setup complete! Your child can now login.');
        window.location.href = 'index.html';
    }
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

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    const inputElement = document.getElementById(elementId.replace('Error', ''));
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-text');
    errorElements.forEach(el => el.textContent = '');
    const inputElements = document.querySelectorAll('input, select');
    inputElements.forEach(el => el.classList.remove('error'));
}
