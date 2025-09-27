// DOM Elements
const loginSection = document.getElementById('login-section');
const registerSection = document.getElementById('register-section');
const attendanceSection = document.getElementById('attendance-section');
const teacherPanel = document.getElementById('teacher-panel');
const studentPanel = document.getElementById('student-panel');
const registerLink = document.getElementById('register-link');
const loginLink = document.getElementById('login-link');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const studentListBody = document.getElementById('student-list-body');
const createSessionBtn = document.getElementById('create-session');
const saveAttendanceBtn = document.getElementById('save-attendance');
const attendanceRecordsList = document.getElementById('attendance-records-list');
const todayStatus = document.getElementById('today-status');
const attendanceHistoryList = document.getElementById('attendance-history-list');

// Set today's date as default
const dateInput = document.getElementById('date');
const today = new Date().toISOString().split('T')[0];
dateInput.value = today;

// Current user
let currentUser = null;

// Initialize data storage
function initializeStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('attendanceSessions')) {
        localStorage.setItem('attendanceSessions', JSON.stringify([]));
    }
    if (!localStorage.getItem('attendanceRecords')) {
        localStorage.setItem('attendanceRecords', JSON.stringify([]));
    }
}

// Toggle between login and register forms
registerLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginSection.classList.add('hidden');
    registerSection.classList.remove('hidden');
});

loginLink.addEventListener('click', (e) => {
    e.preventDefault();
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
});

// Handle user registration
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;
    const userType = document.getElementById('user-type').value;
    
    if (password !== confirmPassword) {
        alert('Passwords do not match!');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users'));
    
    // Check if username already exists
    if (users.some(user => user.username === username)) {
        alert('Username already exists!');
        return;
    }
    
    // Add new user
    users.push({
        username,
        password, // In a real app, this should be hashed
        userType
    });
    
    localStorage.setItem('users', JSON.stringify(users));
    alert('Registration successful! Please login.');
    
    // Clear form and show login
    registerForm.reset();
    registerSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
});

// Handle user login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const users = JSON.parse(localStorage.getItem('users'));
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        currentUser = user;
        loginSection.classList.add('hidden');
        attendanceSection.classList.remove('hidden');
        
        if (user.userType === 'teacher') {
            teacherPanel.classList.remove('hidden');
            loadStudents();
            loadAttendanceRecords();
        } else {
            studentPanel.classList.remove('hidden');
            loadStudentAttendance();
        }
    } else {
        alert('Invalid username or password!');
    }
});

// Load students for teacher's panel
function loadStudents() {
    const users = JSON.parse(localStorage.getItem('users'));
    const students = users.filter(user => user.userType === 'student');
    
    studentListBody.innerHTML = '';
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.username}</td>
            <td><input type="checkbox" name="attendance-${student.username}" value="present" class="attendance-checkbox"></td>
            <td><input type="checkbox" name="attendance-${student.username}" value="absent" class="attendance-checkbox"></td>
        `;
        studentListBody.appendChild(row);
    });
    
    // Add event listeners to checkboxes
    const checkboxes = document.querySelectorAll('.attendance-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const name = this.name;
            const value = this.value;
            
            // Uncheck the other checkbox in the same row
            document.querySelectorAll(`input[name="${name}"]`).forEach(cb => {
                if (cb !== this) {
                    cb.checked = false;
                }
            });
        });
    });
}

// Create attendance session
createSessionBtn.addEventListener('click', () => {
    const className = document.getElementById('class-name').value;
    const date = document.getElementById('date').value;
    
    if (!className) {
        alert('Please enter a class name!');
        return;
    }
    
    const sessions = JSON.parse(localStorage.getItem('attendanceSessions'));
    
    // Check if session already exists
    if (sessions.some(session => session.className === className && session.date === date)) {
        alert('A session for this class and date already exists!');
        return;
    }
    
    // Add new session
    sessions.push({
        id: Date.now().toString(),
        className,
        date,
        teacher: currentUser.username
    });
    
    localStorage.setItem('attendanceSessions', JSON.stringify(sessions));
    alert('Session created successfully!');
});

// Save attendance records
saveAttendanceBtn.addEventListener('click', () => {
    const className = document.getElementById('class-name').value;
    const date = document.getElementById('date').value;
    
    if (!className) {
        alert('Please enter a class name!');
        return;
    }
    
    const sessions = JSON.parse(localStorage.getItem('attendanceSessions'));
    const session = sessions.find(s => s.className === className && s.date === date);
    
    if (!session) {
        alert('Please create a session first!');
        return;
    }
    
    const records = JSON.parse(localStorage.getItem('attendanceRecords'));
    const users = JSON.parse(localStorage.getItem('users'));
    const students = users.filter(user => user.userType === 'student');
    
    students.forEach(student => {
        const presentCheckbox = document.querySelector(`input[name="attendance-${student.username}"][value="present"]`);
        const absentCheckbox = document.querySelector(`input[name="attendance-${student.username}"][value="absent"]`);
        
        let status = null;
        if (presentCheckbox.checked) {
            status = 'present';
        } else if (absentCheckbox.checked) {
            status = 'absent';
        }
        
        if (status) {
            // Check if record already exists
            const existingRecordIndex = records.findIndex(
                r => r.sessionId === session.id && r.studentUsername === student.username
            );
            
            if (existingRecordIndex !== -1) {
                // Update existing record
                records[existingRecordIndex].status = status;
            } else {
                // Add new record
                records.push({
                    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
                    sessionId: session.id,
                    className: session.className,
                    date: session.date,
                    studentUsername: student.username,
                    status,
                    recordedBy: currentUser.username,
                    timestamp: new Date().toISOString()
                });
            }
        }
    });
    
    localStorage.setItem('attendanceRecords', JSON.stringify(records));
    alert('Attendance saved successfully!');
    loadAttendanceRecords();
});

// Load attendance records for teacher
function loadAttendanceRecords() {
    const records = JSON.parse(localStorage.getItem('attendanceRecords'));
    const teacherRecords = records.filter(record => record.recordedBy === currentUser.username);
    
    attendanceRecordsList.innerHTML = '';
    
    if (teacherRecords.length === 0) {
        attendanceRecordsList.innerHTML = '<p>No attendance records found.</p>';
        return;
    }
    
    // Group records by class and date
    const groupedRecords = {};
    teacherRecords.forEach(record => {
        const key = `${record.className}-${record.date}`;
        if (!groupedRecords[key]) {
            groupedRecords[key] = [];
        }
        groupedRecords[key].push(record);
    });
    
    // Display grouped records
    for (const key in groupedRecords) {
        const records = groupedRecords[key];
        const [className, date] = key.split('-');
        
        const recordDiv = document.createElement('div');
        recordDiv.className = 'record-item';
        
        const recordHeader = document.createElement('h4');
        recordHeader.textContent = `${className} - ${formatDate(date)}`;
        recordDiv.appendChild(recordHeader);
        
        const presentCount = records.filter(r => r.status === 'present').length;
        const absentCount = records.filter(r => r.status === 'absent').length;
        
        const recordSummary = document.createElement('p');
        recordSummary.innerHTML = `<span class="present">Present: ${presentCount}</span> | <span class="absent">Absent: ${absentCount}</span>`;
        recordDiv.appendChild(recordSummary);
        
        attendanceRecordsList.appendChild(recordDiv);
    }
}

// Load attendance for student
function loadStudentAttendance() {
    const records = JSON.parse(localStorage.getItem('attendanceRecords'));
    const studentRecords = records.filter(record => record.studentUsername === currentUser.username);
    
    // Show today's status
    const todayDate = new Date().toISOString().split('T')[0];
    const todayRecord = studentRecords.find(record => record.date === todayDate);
    
    if (todayRecord) {
        todayStatus.innerHTML = `
            <p>Class: ${todayRecord.className}</p>
            <p>Status: <span class="${todayRecord.status}">${todayRecord.status.toUpperCase()}</span></p>
        `;
    } else {
        todayStatus.innerHTML = '<p>No attendance recorded for today.</p>';
    }
    
    // Show attendance history
    attendanceHistoryList.innerHTML = '';
    
    if (studentRecords.length === 0) {
        attendanceHistoryList.innerHTML = '<p>No attendance history found.</p>';
        return;
    }
    
    // Sort records by date (newest first)
    studentRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    studentRecords.forEach(record => {
        if (record.date !== todayDate) { // Skip today's record as it's already shown above
            const historyItem = document.createElement('div');
            historyItem.className = 'record-item';
            historyItem.innerHTML = `
                <p>Date: ${formatDate(record.date)}</p>
                <p>Class: ${record.className}</p>
                <p>Status: <span class="${record.status}">${record.status.toUpperCase()}</span></p>
            `;
            attendanceHistoryList.appendChild(historyItem);
        }
    });
}

// Format date for display
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Initialize the application
initializeStorage();