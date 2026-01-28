// data.js - Simulates a database for user login data

// Initialize the "database" with default users if not already present
function initializeDatabase() {
    if (!localStorage.getItem('users')) {
        const defaultUsers = [
            { username: 'admin', password: 'admin123', role: 'admin' },
            { username: 'driver', password: 'driver123', role: 'driver' },
            { username: 'parent', password: 'parent123', role: 'student' }  // 'student' for parent/student role
        ];
        localStorage.setItem('users', JSON.stringify(defaultUsers));
    }

    // Initialize profiles if not present
    if (!localStorage.getItem('profiles')) {
        const profiles = {
            'admin': { name: 'Principal Skinner' },
            'driver': {
                name: 'Otto Mann',
                age: 35,
                address: '742 Evergreen Terrace',
                phone: '555-0123',
                email: 'otto@school.com',
                gender: 'Male',
                experience: '15 Years',
                busNo: 'BUS-01'
            },
            'parent': {
                name: 'Bart Simpson',
                age: 10,
                class: '4-A',
                idNo: 'ST-9988',
                rollNo: '12',
                address: '742 Evergreen Terrace',
                contact: '555-0100',
                busNo: 'BUS-01',
                driverName: 'Otto Mann',
                driverContact: '555-0123',
                licenseNo: 'DL-98765',
                routeNo: 'RT-05',
                startPoint: 'City Center',
                endPoint: 'School',
                timings: '7:00 AM - 3:00 PM',
                stops: 8
            }
        };
        localStorage.setItem('profiles', JSON.stringify(profiles));
    }
}

// Get all users from "database"
function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

// Add a new user (for future expansion, e.g., registration)
function addUser(username, password, role) {
    const users = getUsers();
    users.push({ username, password, role });
    localStorage.setItem('users', JSON.stringify(users));
}

// Validate login credentials
function validateLogin(username, password, role) {
    const users = getUsers();
    return users.find(user => user.username === username && user.password === password && user.role === role);
}

// Get user profile data
function getProfile(username) {
    const profiles = JSON.parse(localStorage.getItem('profiles')) || {};
    return profiles[username];
}

// Initialize on load
initializeDatabase();