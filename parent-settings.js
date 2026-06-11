// Check if parent is verified and load settings
window.addEventListener('load', function() {
    const isParentVerified = sessionStorage.getItem('parentVerified');
    
    if (!isParentVerified) {
        alert('⚠️ Access Denied: Only parents can access settings. Please verify from the categories page.');
        window.location.href = 'categories.html';
        return;
    }
    
    // Load parent data
    const parentUser = JSON.parse(localStorage.getItem('parentUser'));
    if (parentUser) {
        document.getElementById('parentPhone').textContent = parentUser.phone || 'Not provided';
    }
    
    // Load child data
    const childData = JSON.parse(localStorage.getItem('childUser'));
    if (childData) {
        document.getElementById('childName').value = childData.name || '';
        document.getElementById('age').value = childData.age || '';
        //document.getElementById('language').value = childData.language || '';
        
        // Set selected avatar
        if (childData.avatar) {
            selectedAvatar = childData.avatar;
            document.getElementById('selectedAvatar').value = selectedAvatar;
            
            // Highlight the selected avatar
            document.querySelectorAll('.avatar-option').forEach(option => {
                if (option.getAttribute('data-avatar') === selectedAvatar) {
                    option.classList.add('selected');
                }
            });
        }
    }
    
    // Load screen time limit
    const savedLimit = localStorage.getItem('screenTimeLimit');
    if (savedLimit) {
        document.getElementById('timeLimit').value = savedLimit;
    }
    
    // Load allowed categories
    const allowedCategories = JSON.parse(localStorage.getItem('allowedCategories')) || {
        moralStories: true,
        ramayana: true,
        mahabharata: true
    };
    
    document.getElementById('allowMoralStories').checked = allowedCategories.moralStories;
    document.getElementById('allowRamayana').checked = allowedCategories.ramayana;
    document.getElementById('allowMahabharata').checked = allowedCategories.mahabharata;
    
    // Load allowed days
    const allowedDays = JSON.parse(localStorage.getItem('allowedDays')) || {
        monday: true, tuesday: true, wednesday: true, thursday: true,
        friday: true, saturday: true, sunday: true
    };
    
    document.getElementById('allowMonday').checked = allowedDays.monday;
    document.getElementById('allowTuesday').checked = allowedDays.tuesday;
    document.getElementById('allowWednesday').checked = allowedDays.wednesday;
    document.getElementById('allowThursday').checked = allowedDays.thursday;
    document.getElementById('allowFriday').checked = allowedDays.friday;
    document.getElementById('allowSaturday').checked = allowedDays.saturday;
    document.getElementById('allowSunday').checked = allowedDays.sunday;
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

// Real-time child name validation
document.getElementById('childName').addEventListener('input', function(e) {
    let value = e.target.value;
    const errorElement = document.getElementById('childNameError');
    
    if (value.startsWith(' ')) {
        errorElement.textContent = 'Name cannot start with space';
        e.target.classList.add('error');
        return;
    }
    
    if (value.endsWith(' ') && value.length > 1) {
        errorElement.textContent = 'Name cannot end with space';
        e.target.classList.add('error');
        return;
    }
    
    if (/\s{2,}/.test(value)) {
        errorElement.textContent = 'Only one space allowed between words';
        e.target.classList.add('error');
        return;
    }
    
    if (/\d/.test(value)) {
        errorElement.textContent = 'Numbers are not allowed in name';
        e.target.classList.add('error');
        return;
    }
    
    if (/[^a-zA-Z\s.]/.test(value)) {
        errorElement.textContent = 'Only letters, spaces, and dot (.) are allowed';
        e.target.classList.add('error');
        return;
    }
    
    if ((value.match(/\./g) || []).length > 1) {
        errorElement.textContent = 'Only one dot (.) allowed after initial';
        e.target.classList.add('error');
        return;
    }
    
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
    
    errorElement.textContent = '';
    e.target.classList.remove('error');
});

// Set time limit buttons
function setTimeLimit(minutes) {
    document.getElementById('timeLimit').value = minutes;
    document.getElementById('timeLimitError').textContent = '';
}

// Form submission
document.getElementById('settingsForm').addEventListener('submit', function(e) {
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
    
    // Validate time limit
    if (!timeLimit || timeLimit < 10 || timeLimit > 180) {
        showError('timeLimitError', 'Time limit must be between 10 and 180 minutes');
        isValid = false;
    }
    
    // Validate categories
    if (!allowedCategories.moralStories && !allowedCategories.ramayana && !allowedCategories.mahabharata) {
        showError('categoryError', 'Please select at least one category');
        isValid = false;
    }
    
    // Validate days
    const hasAllowedDay = Object.values(allowedDays).some(day => day);
    if (!hasAllowedDay) {
        showError('daysError', 'Please select at least one day');
        isValid = false;
    }
    
    if (isValid) {
        // Update child data
        const childData = {
            id: Date.now(),
            name: childName,
            age: age,
            language: language,
            avatar: avatar
        };
        
        // Save all settings
        localStorage.setItem('childUser', JSON.stringify(childData));
        localStorage.setItem('screenTimeLimit', timeLimit);
        localStorage.setItem('allowedCategories', JSON.stringify(allowedCategories));
        localStorage.setItem('allowedDays', JSON.stringify(allowedDays));
        
        // Show success message
        const successMsg = document.getElementById('successMessage');
        successMsg.style.display = 'block';
        
        setTimeout(() => {
            successMsg.style.display = 'none';
            alert('✓ Settings updated successfully!');
        }, 1500);
    }
});

function validateName(name) {
    if (name !== name.trim()) return false;
    if (!/^[a-zA-Z\s.]+$/.test(name)) return false;
    if (/\s{2,}/.test(name)) return false;
    if ((name.match(/\./g) || []).length > 1) return false;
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

// Exit settings and clear verification
function exitSettings() {
    sessionStorage.removeItem('parentVerified');
    window.location.href = 'categories.html';
}
