// Child Registration Form
let selectedAvatar = '';

// Avatar selection
document.querySelectorAll('.avatar-option').forEach(option => {
    option.addEventListener('click', function() {
        // Remove selected class from all
        document.querySelectorAll('.avatar-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        
        // Add selected class to clicked
        this.classList.add('selected');
        selectedAvatar = this.getAttribute('data-avatar');
        document.getElementById('selectedAvatar').value = selectedAvatar;
        
        // Clear error
        document.getElementById('avatarError').textContent = '';
    });
});

// Form submission
document.getElementById('childRegForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    clearErrors();
    
    const childName = document.getElementById('childName').value.trim();
    const age = document.getElementById('age').value;
    //const language = document.getElementById('language').value;
    const avatar = document.getElementById('selectedAvatar').value;
    
    let isValid = true;
    
    // Validate name
    if (!childName) {
        showError('nameError', 'Child name is required');
        isValid = false;
    } else if (childName.length < 2) {
        showError('nameError', 'Name must be at least 2 characters');
        isValid = false;
    }
    
    // Validate age
    if (!age) {
        showError('ageError', 'Age is required');
        isValid = false;
    } else if (age < 2 || age > 12) {
        showError('ageError', 'Age must be between 2 and 12 years');
        isValid = false;
    }
    
    // Validate language
    /*if (!language) {
        showError('languageError', 'Please select a language');
        isValid = false;
    }*/
    
    // Validate avatar
    if (!avatar) {
        showError('avatarError', 'Please select an avatar');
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
        
        localStorage.setItem('childUser', JSON.stringify(childData));
        
        // Keep parent verification for settings page
        // (already set during login)
        
        // Redirect to parent settings first (for first-time setup)
        window.location.href = 'parent-settings.html';
    }
});

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-text');
    errorElements.forEach(el => el.textContent = '');
}
