// Load child data and filter categories
window.addEventListener('load', function() {
    const childUser = JSON.parse(localStorage.getItem('childUser'));
    
    if (childUser) {
        document.getElementById('userName').textContent = childUser.name;
        document.getElementById('userAvatar').textContent = childUser.avatar;
    }
    
    // Load allowed categories from parent settings
    const allowedCategories = JSON.parse(localStorage.getItem('allowedCategories')) || {
        moralStories: true,
        ramayana: true,
        mahabharata: true
    };
    
    // Hide/show categories based on parent settings
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        const categoryId = card.getAttribute('onclick').match(/'([^']+)'/)[1];
        
        if (categoryId === 'moral-stories' && !allowedCategories.moralStories) {
            card.style.display = 'none';
        } else if (categoryId === 'ramayana' && !allowedCategories.ramayana) {
            card.style.display = 'none';
        } else if (categoryId === 'mahabharata' && !allowedCategories.mahabharata) {
            card.style.display = 'none';
        }
    });
});

// Select category
function selectCategory(category) {
    localStorage.setItem('selectedCategory', category);
    window.location.href = 'video-list.html';
}

// Parent PIN verification for settings
function openPinVerification() {
    document.getElementById('pinVerificationModal').style.display = 'flex';
}

function closePinVerification() {
    document.getElementById('pinVerificationModal').style.display = 'none';
    document.getElementById('verifyPin').value = '';
    document.getElementById('verifyPinError').textContent = '';
}

// Handle PIN verification form
document.addEventListener('DOMContentLoaded', function() {
    const verifyForm = document.getElementById('pinVerifyForm');
    if (verifyForm) {
        verifyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const pin = document.getElementById('verifyPin').value;
            document.getElementById('verifyPinError').textContent = '';
            
            if (!pin || pin.length !== 4) {
                document.getElementById('verifyPinError').textContent = 'Please enter 4-digit PIN';
                return;
            }
            
            // Verify against stored parent PIN
            const storedUser = localStorage.getItem('parentUser');
            
            if (storedUser) {
                const userData = JSON.parse(storedUser);
                
                if (userData.pin !== pin) {
                    document.getElementById('verifyPinError').textContent = 'Incorrect PIN';
                    return;
                }
                
                // Verification successful
                sessionStorage.setItem('parentVerified', 'true');
                closePinVerification();
                
                // Ask parent what they want to do
                const choice = confirm('PIN verified!\n\nClick OK to view Dashboard\nClick Cancel to go to Settings');
                
                if (choice) {
                    window.location.href = 'parent-dashboard.html';
                } else {
                    window.location.href = 'parent-settings.html';
                }
            } else {
                document.getElementById('verifyPinError').textContent = 'No parent account found';
            }
        });
    }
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


// Forgot PIN functionality
let generatedOtp = '';
let resetPhoneNumber = '';

function openForgotPin() {
    closePinVerification();
    document.getElementById('forgotPinModal').style.display = 'flex';
    document.getElementById('resetPhone').value = '';
    document.getElementById('resetPhoneError').textContent = '';
}

function closeForgotPin() {
    document.getElementById('forgotPinModal').style.display = 'none';
    document.getElementById('resetPhone').value = '';
    document.getElementById('resetPhoneError').textContent = '';
}

function closeOtpVerification() {
    document.getElementById('otpVerificationModal').style.display = 'none';
    document.getElementById('otpCode').value = '';
    document.getElementById('otpError').textContent = '';
}

function closeNewPinModal() {
    document.getElementById('newPinModal').style.display = 'none';
    document.getElementById('newPin').value = '';
    document.getElementById('confirmNewPin').value = '';
    document.getElementById('newPinError').textContent = '';
    document.getElementById('confirmNewPinError').textContent = '';
}

// Handle forgot PIN form - Send OTP
document.addEventListener('DOMContentLoaded', function() {
    const forgotPinForm = document.getElementById('forgotPinForm');
    if (forgotPinForm) {
        forgotPinForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const phone = document.getElementById('resetPhone').value.trim();
            document.getElementById('resetPhoneError').textContent = '';
            
            // Validate phone
            if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
                document.getElementById('resetPhoneError').textContent = 'Please enter a valid 10-digit mobile number';
                return;
            }
            
            // Check if phone exists
            const storedUser = localStorage.getItem('parentUser');
            if (!storedUser) {
                document.getElementById('resetPhoneError').textContent = 'No account found';
                return;
            }
            
            const userData = JSON.parse(storedUser);
            if (userData.phone !== phone) {
                document.getElementById('resetPhoneError').textContent = 'Phone number not registered';
                return;
            }
            
            // Generate OTP (6-digit random number)
            generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
            resetPhoneNumber = phone;
            
            // In production, send OTP via SMS API
            console.log('OTP sent to ' + phone + ': ' + generatedOtp);
            
            // Show OTP verification modal
            closeForgotPin();
            document.getElementById('otpVerificationModal').style.display = 'flex';
            document.getElementById('otpPhoneDisplay').textContent = phone;
            document.getElementById('displayOtp').textContent = generatedOtp;
            
            alert('✓ OTP sent to ' + phone + '\n\nFor demo: ' + generatedOtp);
        });
    }
    
    // Handle OTP verification
    const otpVerifyForm = document.getElementById('otpVerifyForm');
    if (otpVerifyForm) {
        otpVerifyForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const otp = document.getElementById('otpCode').value.trim();
            document.getElementById('otpError').textContent = '';
            
            if (!otp || otp.length !== 6) {
                document.getElementById('otpError').textContent = 'Please enter 6-digit OTP';
                return;
            }
            
            if (otp !== generatedOtp) {
                document.getElementById('otpError').textContent = 'Invalid OTP. Please try again.';
                return;
            }
            
            // OTP verified, show new PIN form
            closeOtpVerification();
            document.getElementById('newPinModal').style.display = 'flex';
        });
    }
    
    // Handle new PIN form
    const newPinForm = document.getElementById('newPinForm');
    if (newPinForm) {
        newPinForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const newPin = document.getElementById('newPin').value;
            const confirmPin = document.getElementById('confirmNewPin').value;
            
            document.getElementById('newPinError').textContent = '';
            document.getElementById('confirmNewPinError').textContent = '';
            
            // Validate PIN
            if (!newPin || newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
                document.getElementById('newPinError').textContent = 'PIN must be exactly 4 digits';
                return;
            }
            
            if (newPin !== confirmPin) {
                document.getElementById('confirmNewPinError').textContent = 'PINs do not match';
                return;
            }
            
            // Update PIN in localStorage
            const storedUser = localStorage.getItem('parentUser');
            if (storedUser) {
                const userData = JSON.parse(storedUser);
                userData.pin = newPin;
                localStorage.setItem('parentUser', JSON.stringify(userData));
                
                closeNewPinModal();
                alert('✓ PIN updated successfully!\n\nYou can now use your new PIN to access settings.');
                
                // Reset variables
                generatedOtp = '';
                resetPhoneNumber = '';
            }
        });
    }
});

function resendOtp() {
    // Generate new OTP
    generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // In production, send OTP via SMS API
    console.log('OTP resent to ' + resetPhoneNumber + ': ' + generatedOtp);
    
    document.getElementById('displayOtp').textContent = generatedOtp;
    document.getElementById('otpError').textContent = '';
    
    alert('✓ New OTP sent to ' + resetPhoneNumber + '\n\nFor demo: ' + generatedOtp);
}
