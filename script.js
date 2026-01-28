// script.js - Handles button logic, login, navigation, and session management

// Import data functions (assuming data.js is loaded first)
document.addEventListener('DOMContentLoaded', function() {
    // Login page logic
    if (document.getElementById('role')) {  // Check if on login page
        // If already logged in, redirect to the appropriate panel
        const user = JSON.parse(localStorage.getItem('currentUser'));
        if (user) {
            if (user.role === 'admin') {
                window.location.href = 'admin_panel.html';
            } else if (user.role === 'driver') {
                window.location.href = 'bus_driver.html';
            } else if (user.role === 'student') {
                window.location.href = 'parent_panel.html';
            }
            return;  // Stop further execution
        }

        const loginBtn = document.querySelector('.btn-login');
        if (loginBtn) {
            loginBtn.addEventListener('click', handleLogin);
        }
    }

    // Access checks for panel pages (ensure correct role is logged in)
    if (window.location.pathname.includes('admin_panel.html')) {
        checkAccess('admin');
    } else if (window.location.pathname.includes('bus_driver.html')) {
        checkAccess('driver');
    } else if (window.location.pathname.includes('parent_panel.html')) {
        checkAccess('student');
    }

    // Logout buttons (on admin, driver, parent panels)
    const logoutElements = document.querySelectorAll('button, li');
    logoutElements.forEach(el => {
        if (el.textContent.trim().toUpperCase() === 'LOG OUT') {
            el.addEventListener('click', handleLogout);
            el.style.cursor = 'pointer';
        }
    });

    // Help buttons
    const helpElements = document.querySelectorAll('button, li');
    helpElements.forEach(el => {
        if (el.textContent.trim().toUpperCase() === 'HELP') {
            el.addEventListener('click', handleHelp);
            el.style.cursor = 'pointer';
        }
    });

    // Privacy buttons
    const privacyElements = document.querySelectorAll('button, li');
    privacyElements.forEach(el => {
        if (el.textContent.trim().toUpperCase() === 'PRIVACY') {
            el.addEventListener('click', handlePrivacy);
            el.style.cursor = 'pointer';
        }
    });

    // Edit Profile buttons (on driver and parent panels)
    const editProfileElements = document.querySelectorAll('button, li');
    editProfileElements.forEach(el => {
        // Skip container LIs (those with nested lists) to prevent double binding
        if (el.tagName === 'LI' && el.querySelector('ul')) return;

        const text = el.textContent.trim().toUpperCase();
        if (text.includes('EDIT PROFILE') || text.includes('EDIT: STUDENT DETAILS')) {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                handleEditProfile();
            });
            el.style.cursor = 'pointer';
        }
        // Change Password Listener
        if (text.includes('CHANGE PASSWORD')) {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                handleChangePassword();
            });
            el.style.cursor = 'pointer';
        }
    });

    // Submit button on driver panel (for student tracking)
    const submitBtn = document.querySelector('button[style*="background-color: #4CAF50"]');
    if (submitBtn) {
        submitBtn.addEventListener('click', handleSubmitTracking);
    }

    // AI button on driver panel
    const aiBtn = document.querySelector('.ai-btn');
    if (aiBtn) {
        aiBtn.addEventListener('click', handleAIButton);
    }

    // SOS button (already in your code, but ensuring it works)
    const sosBtn = document.querySelector('.sos-btn');
    if (sosBtn) {
        sosBtn.addEventListener('click', sendSOS);
    }

    // Select All checkbox on driver panel
    const selectAll = document.getElementById('selectAll');
    if (selectAll) {
        selectAll.addEventListener('change', function(e) {
            const checks = document.querySelectorAll('.student-check');
            const isChecked = e.target.checked;
            checks.forEach(c => {
                c.checked = isChecked;
                c.disabled = isChecked;
            });
        });
    }

    // View All Students button on admin panel
    const viewAllBtn = document.querySelector('.btn');
    if (viewAllBtn && viewAllBtn.textContent === 'View All Students') {
        viewAllBtn.addEventListener('click', handleViewAllStudents);
    }

    // Fullscreen Map buttons logic
    const fullscreenBtns = document.querySelectorAll('.fullscreen-btn');
    fullscreenBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const container = this.parentElement;
            if (!document.fullscreenElement) {
                if (container.requestFullscreen) {
                    container.requestFullscreen();
                } else if (container.webkitRequestFullscreen) { /* Safari */
                    container.webkitRequestFullscreen();
                }
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
            }
        });
    });

    // Load User Specific Dashboard Data
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        loadDashboardData(currentUser);
    }

    // Modal Button Listeners
    const btnSaveProfile = document.getElementById('btnSaveProfile');
    if (btnSaveProfile) btnSaveProfile.addEventListener('click', saveProfileData);

    const btnAddChild = document.getElementById('btnAddChild');
    if (btnAddChild) btnAddChild.addEventListener('click', addNewChild);

    const btnSavePassword = document.getElementById('btnSavePassword');
    if (btnSavePassword) btnSavePassword.addEventListener('click', saveNewPassword);

    const studentSelect = document.getElementById('edit-student-select');
    if (studentSelect) studentSelect.addEventListener('change', loadSelectedStudentToForm);
});

// Login handler
function handleLogin() {
    const role = document.getElementById('role').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert('Please enter username and password.');
        return;
    }

    const user = validateLogin(username, password, role);
    if (user) {
        // Store session
        localStorage.setItem('currentUser', JSON.stringify(user));
        // Redirect based on selected role
        if (role === 'admin') {
            window.location.href = 'admin_panel.html';
        } else if (role === 'driver') {
            window.location.href = 'bus_driver.html';
        } else if (role === 'student') {
            window.location.href = 'parent_panel.html';
        }
    } else {
        alert('Invalid credentials. Please try again.');
    }
}

// Logout handler
function handleLogout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Access check function (for panel pages)
function checkAccess(requiredRole) {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (!user || user.role !== requiredRole) {
        alert('Access denied. Please log in with the correct role.');
        window.location.href = 'login.html';
    }
}

// Help handler
function handleHelp() {
    alert('Help: Contact support at support@schooltracker.com or call 1-800-HELP.');
}

// Privacy handler
function handlePrivacy() {
    alert('Privacy Policy: Your data is secure and not shared. For details, visit our privacy page.');
}

// Edit Profile handler
function handleEditProfile() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.style.display = 'block';
        populateEditForm();
    } else {
        alert('Edit Profile functionality is not available on this page.');
    }
}

// Submit Tracking handler (driver panel)
function handleSubmitTracking() {
    const selectedStudents = document.querySelectorAll('.student-check:checked');
    if (selectedStudents.length === 0) {
        alert('Please select at least one student.');
        return;
    }
    alert(`Submitted tracking for ${selectedStudents.length} student(s).`);
    // In real app, send data to server
}

// AI Button handler (driver panel)
function handleAIButton() {
    alert('AI Calculation: Minimal distance calculated. Route optimized!');
    // In real app, integrate with AI API
}

// SOS handler (already in your code, but integrated)
function sendSOS() {
    if (confirm("⚠️ EMERGENCY ALERT ⚠️\n\nAre you sure you want to send an SOS signal to Admin and Parents?")) {
        alert("SOS ALERT SENT!\n\nAdmin and Parents have been notified of the emergency.");
        // In real app, send notification
    }
}

// View All Students handler (admin panel)
function handleViewAllStudents() {
    alert('Viewing all students... (In real app, load full list from database)');
    // You can add: window.location.href = 'all_students.html';
}

// Load Dashboard Data Function
function loadDashboardData(user) {
    if (typeof getProfile !== 'function') return;

    const profile = getProfile(user.username);
    if (!profile) return;

    // Helper to safely set text
    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    if (user.role === 'driver') {
        setText('p-name', profile.name);
        setText('p-age', profile.age);
        setText('p-address', profile.address);
        setText('p-phone', profile.phone);
        setText('p-email', profile.email);
        setText('p-gender', profile.gender);
        setText('p-exp', profile.experience);
        setText('h-bus-no', profile.busNo);
    } else if (user.role === 'student') { // Parent/Student
        // Handle Multiple Children
        const students = profile.students || [profile]; // Fallback to flat profile if no array
        const template = document.getElementById('student-card-template');
        const container = document.querySelector('.details-grid');

        if (template && container) {
            // Remove existing student cards (except template)
            const existingCards = document.querySelectorAll('.student-card-dynamic');
            existingCards.forEach(card => card.remove());

            // Hide template initially
            template.style.display = 'none';

            students.forEach((student, index) => {
                const clone = template.cloneNode(true);
                clone.style.display = 'block';
                clone.id = `student-card-${index}`;
                clone.classList.add('student-card-dynamic');
                
                // Insert after the template or previous card
                if (index === 0) {
                    template.parentNode.insertBefore(clone, template.nextSibling);
                } else {
                    const prevCard = document.getElementById(`student-card-${index-1}`);
                    prevCard.parentNode.insertBefore(clone, prevCard.nextSibling);
                }

                // Populate Data
                clone.querySelector('#s-name').textContent = student.name || '';
                clone.querySelector('#s-age').textContent = student.age || '';
                clone.querySelector('#s-class').textContent = student.class || '';
                clone.querySelector('#s-id').textContent = student.idNo || '';
                clone.querySelector('#s-roll').textContent = student.rollNo || '';
                clone.querySelector('#s-address').textContent = student.address || '';
                clone.querySelector('#s-contact').textContent = student.contact || '';
            });
        }
        
        // Driver/Bus Info (Shared for now)
        setText('d-name', profile.driverName);
        setText('d-contact', profile.driverContact);
        setText('d-bus', profile.busNo);
        setText('d-license', profile.licenseNo);
        
        setText('b-no', profile.busNo);
        setText('b-route', profile.routeNo);
        setText('b-start', profile.startPoint);
        setText('b-end', profile.endPoint);
        setText('b-time', profile.timings);
        setText('b-stops', profile.stops);
    } else if (user.role === 'admin') {
        setText('a-name', profile.name);
    }
}

// --- New Functions for Edit/Password ---

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function handleChangePassword() {
    document.getElementById('changePasswordModal').style.display = 'block';
}

function saveNewPassword() {
    const currentPass = document.getElementById('current-password').value;
    const newPass = document.getElementById('new-password').value;
    const confirmPass = document.getElementById('confirm-password').value;
    const user = JSON.parse(localStorage.getItem('currentUser'));

    if (newPass !== confirmPass) {
        alert("New passwords do not match!");
        return;
    }

    // Get all users
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.username === user.username);

    if (userIndex !== -1 && users[userIndex].password === currentPass) {
        users[userIndex].password = newPass;
        localStorage.setItem('users', JSON.stringify(users));
        alert("Password changed successfully!");
        closeModal('changePasswordModal');
    } else {
        alert("Incorrect current password.");
    }
}

function populateEditForm() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const profile = getProfile(user.username);
    const students = profile.students || [profile];
    
    const select = document.getElementById('edit-student-select');
    select.innerHTML = '';
    students.forEach((s, i) => {
        const option = document.createElement('option');
        option.value = i;
        option.text = s.name || `Student ${i+1}`;
        select.appendChild(option);
    });
    
    loadSelectedStudentToForm();
}

function loadSelectedStudentToForm() {
    const index = document.getElementById('edit-student-select').value;
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const profile = getProfile(user.username);
    const students = profile.students || [profile];
    const student = students[index];

    document.getElementById('edit-name').value = student.name || '';
    document.getElementById('edit-age').value = student.age || '';
    document.getElementById('edit-class').value = student.class || '';
    document.getElementById('edit-id').value = student.idNo || '';
    document.getElementById('edit-roll').value = student.rollNo || '';
    document.getElementById('edit-address').value = student.address || '';
    document.getElementById('edit-contact').value = student.contact || '';
}

function addNewChild() {
    if(confirm("Add a new child? Current form will be cleared.")) {
        document.getElementById('editStudentForm').reset();
        document.getElementById('edit-student-select').innerHTML += '<option value="new" selected>New Child</option>';
    }
}

function saveProfileData() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    let profiles = JSON.parse(localStorage.getItem('profiles'));
    let profile = profiles[user.username];
    
    // Initialize students array if not present
    if (!profile.students) {
        profile.students = [{ ...profile }]; // Copy current flat props to first student
    }

    const select = document.getElementById('edit-student-select');
    const isNew = select.value === 'new';
    const index = isNew ? profile.students.length : parseInt(select.value);

    // --- Validation: Check if ID No exists in Admin records ---
    const inputIdNo = document.getElementById('edit-id').value;
    const allUsers = JSON.parse(localStorage.getItem('users')) || [];
    // Check if a user exists with this username (ID) and is a student
    const isValid = allUsers.some(u => u.username === inputIdNo && u.role === 'student');

    if (!isValid) {
        alert("Cannot add/update: The Student ID (Username) entered is not registered in the Admin Panel.");
        return;
    }

    const newStudentData = {
        name: document.getElementById('edit-name').value,
        age: document.getElementById('edit-age').value,
        class: document.getElementById('edit-class').value,
        idNo: inputIdNo,
        rollNo: document.getElementById('edit-roll').value,
        address: document.getElementById('edit-address').value,
        contact: document.getElementById('edit-contact').value
    };

    if (isNew) {
        profile.students.push(newStudentData);
    } else {
        // Merge with existing to keep other props not in form
        profile.students[index] = { ...profile.students[index], ...newStudentData };
        // Also update flat props if it's the first student (for backward compatibility)
        if (index === 0) {
            Object.assign(profile, newStudentData);
        }
    }

    profiles[user.username] = profile;
    localStorage.setItem('profiles', JSON.stringify(profiles));
    
    alert("Profile Saved!");
    closeModal('editProfileModal');
    loadDashboardData(user); // Refresh view
}