// Parent Registration Form - Updated with strict email validation
// Google Sign-In Configuration
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com'; // Replace with your actual Client ID

// Initialize Google Sign-In
function initGoogleSignIn() {
    if (typeof google !== 'undefined') {
        google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleGoogleCallback,
            auto_select: false,
        });
    }
}

// Handle Google Sign-In
function handleGoogleSignIn() {
    // For demo purposes, simulate Google Sign-In
    // In production, this would trigger the actual Google OAuth flow
    
    // Simulate Google account selection
    const useRealGoogle = confirm(
        'Google Sign-In Demo\n\n' +
        'In production, this would open Google\'s account selection.\n\n' +
        'For demo: Click OK to simulate signing in with Google account.\n' +
        'Click Cancel to use the regular form.'
    );
    
    if (useRealGoogle) {
        // Simulate successful Google sign-in
        setTimeout(() => {
            const mockGoogleData = {
                name: prompt('Enter your name (simulating Google data):', 'John Doe'),
                email: prompt('Enter your Gmail address (simulating Google data):', 'john.doe@gmail.com')
            };
            
            if (mockGoogleData.name && mockGoogleData.email) {
                handleGoogleCallback({ credential: btoa(JSON.stringify(mockGoogleData)) });
            }
        }, 500);
    }
}

// Handle Google Sign-In callback
function handleGoogleCallback(response) {
    try {
        // Decode the credential (in production, this would be a JWT token)
        let userData;
        
        if (response.credential) {
            // For demo: decode our mock data
            try {
                userData = JSON.parse(atob(response.credential));
            } catch (e) {
                // In production, you would decode the JWT token properly
                console.error('Error decoding credential');
                return;
            }
        }
        
        // Pre-fill the form with Google data
        document.getElementById('name').value = userData.name || '';
        document.getElementById('email').value = userData.email || '';
        
        // Clear any errors
        clearErrors();
        
        // Show success message
        alert('✓ Google account connected!\n\nPlease complete the remaining fields (Phone and PIN) to finish registration.');
        
        // Focus on phone field
        document.getElementById('phone').focus();
        
    } catch (error) {
        console.error('Google Sign-In error:', error);
        alert('❌ Google Sign-In failed. Please try again or use the regular form.');
    }
}

// Initialize on page load
window.addEventListener('load', function() {
    initGoogleSignIn();
});

document.getElementById('parentRegForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    clearErrors();
    
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const pin = document.getElementById('pin').value;
    const confirmPin = document.getElementById('confirmPin').value;
    
    let isValid = true;
    
    // Validate name
    if (!name || name.length < 3) {
        showError('nameError', 'Name must be at least 3 characters');
        isValid = false;
    } else if (!validateName(name)) {
        showError('nameError', 'Invalid name format');
        isValid = false;
    }
    
    // Validate email
    if (!email || !validateEmail(email)) {
        showError('emailError', 'Email must end with @gmail.com and have valid format');
        isValid = false;
    }
    
    // Validate phone
    if (!phone || !validatePhone(phone)) {
        showError('phoneError', 'Please enter a valid 10-digit mobile number');
        isValid = false;
    }
    
    // Check if phone already registered
    const existingUser = localStorage.getItem('parentUser');
    if (existingUser) {
        const userData = JSON.parse(existingUser);
        if (userData.phone === phone) {
            showError('phoneError', 'This phone number is already registered');
            isValid = false;
        }
    }
    
    // Validate PIN
    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
        showError('pinError', 'PIN must be exactly 4 digits');
        isValid = false;
    }
    
    // Validate confirm PIN
    if (pin !== confirmPin) {
        showError('confirmPinError', 'PINs do not match');
        isValid = false;
    }
    
    if (isValid) {
        // Save parent data
        const parentData = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            pin: pin
        };
        
        localStorage.setItem('parentUser', JSON.stringify(parentData));
        localStorage.setItem('settingsComplete', 'false');
        
        // Redirect to settings setup
        alert('✓ Registration successful! Please complete the setup.');
        window.location.href = 'parent-settings-setup.html';
    }
});

// Real-time name validation
document.getElementById('name').addEventListener('input', function(e) {
    let value = e.target.value;
    const errorElement = document.getElementById('nameError');
    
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
    
    // Check if dot is used correctly (after single letter)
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

// Real-time email validation
document.getElementById('email').addEventListener('input', function(e) {
    let value = e.target.value;
    const errorElement = document.getElementById('emailError');
    
    // Check for leading space
    if (value.startsWith(' ')) {
        errorElement.textContent = 'Email cannot start with space';
        e.target.classList.add('error');
        return;
    }
    
    // Check for trailing space
    if (value.endsWith(' ')) {
        errorElement.textContent = 'Email cannot end with space';
        e.target.classList.add('error');
        return;
    }
    
    // Check for any spaces in the middle
    if (/\s/.test(value)) {
        errorElement.textContent = 'Spaces are not allowed in email';
        e.target.classList.add('error');
        return;
    }
    
    // Check for multiple @ symbols
    if ((value.match(/@/g) || []).length > 1) {
        errorElement.textContent = 'Only one @ symbol allowed';
        e.target.classList.add('error');
        return;
    }
    
    // Check for special characters (only letters, numbers, @, . and _ allowed)
    if (/[^a-zA-Z0-9@._]/.test(value)) {
        errorElement.textContent = 'Only letters, numbers, @, dot and underscore allowed';
        e.target.classList.add('error');
        return;
    }
    
    // If @ exists, check the domain part
    if (value.includes('@')) {
        const parts = value.split('@');
        const localPart = parts[0];
        const domainPart = parts[1];
        
        // Local part should not be empty
        if (!localPart) {
            errorElement.textContent = 'Email must have text before @';
            e.target.classList.add('error');
            return;
        }
        
        // Check if domain part has more than one dot
        if (domainPart && (domainPart.match(/\./g) || []).length > 1) {
            errorElement.textContent = 'Only one dot allowed in domain';
            e.target.classList.add('error');
            return;
        }
        
        // Check if email ends with @gmail.com (only if fully typed)
        if (domainPart && domainPart.length >= 9) {
            if (!value.endsWith('@gmail.com')) {
                errorElement.textContent = 'Email must end with @gmail.com';
                e.target.classList.add('error');
                return;
            }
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

function validateEmail(email) {
    // No leading or trailing spaces
    if (email !== email.trim()) return false;
    
    // No spaces allowed anywhere
    if (/\s/.test(email)) return false;
    
    // Must have exactly one @
    if ((email.match(/@/g) || []).length !== 1) return false;
    
    // Only letters, numbers, @, dot, and underscore allowed
    if (!/^[a-zA-Z0-9@._]+$/.test(email)) return false;
    
    // Must end with @gmail.com
    if (!email.endsWith('@gmail.com')) return false;
    
    // Split by @
    const parts = email.split('@');
    const localPart = parts[0];
    const domainPart = parts[1];
    
    // Local part must not be empty
    if (!localPart || localPart.length === 0) return false;
    
    // Domain part should be gmail.com (already checked above)
    // Check only one dot in domain
    if ((domainPart.match(/\./g) || []).length !== 1) return false;
    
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
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-text');
    errorElements.forEach(el => el.textContent = '');
    const inputElements = document.querySelectorAll('input');
    inputElements.forEach(el => el.classList.remove('error'));
}
