// Application State
let currentUser = null;
let currentPage = 'dashboard';

// Sample Data
let doctors = [
    {"id": 1, "name": "Dr. Sarah Johnson", "specialization": "General Practice", "status": "Available", "location": "Room 101", "workingHours": "9:00 AM - 5:00 PM"},
    {"id": 2, "name": "Dr. Michael Chen", "specialization": "Cardiology", "status": "With Patient", "location": "Room 205", "workingHours": "8:00 AM - 4:00 PM"},
    {"id": 3, "name": "Dr. Emily Rodriguez", "specialization": "Pediatrics", "status": "Available", "location": "Room 103", "workingHours": "10:00 AM - 6:00 PM"},
    {"id": 4, "name": "Dr. James Wilson", "specialization": "Orthopedics", "status": "On Break", "location": "Room 208", "workingHours": "9:00 AM - 3:00 PM"}
];

let queue = [
    {"id": 1, "patientName": "Alice Smith", "queueNumber": "Q001", "phone": "555-0123", "reason": "Check-up", "status": "Waiting", "timestamp": "2025-08-09T09:15:00"},
    {"id": 2, "patientName": "Bob Johnson", "queueNumber": "Q002", "phone": "555-0456", "reason": "Consultation", "status": "With Doctor", "timestamp": "2025-08-09T09:30:00"},
    {"id": 3, "patientName": "Carol Davis", "queueNumber": "Q003", "phone": "555-0789", "reason": "Follow-up", "status": "Waiting", "timestamp": "2025-08-09T10:00:00"}
];

let appointments = [
    {"id": 1, "patientName": "David Wilson", "doctorId": 1, "doctorName": "Dr. Sarah Johnson", "date": "2025-08-09", "time": "10:30 AM", "status": "Scheduled", "reason": "Annual Physical"},
    {"id": 2, "patientName": "Emma Brown", "doctorId": 2, "doctorName": "Dr. Michael Chen", "date": "2025-08-09", "time": "2:00 PM", "status": "Scheduled", "reason": "Heart Checkup"},
    {"id": 3, "patientName": "Frank Miller", "doctorId": 3, "doctorName": "Dr. Emily Rodriguez", "date": "2025-08-09", "time": "3:30 PM", "status": "Completed", "reason": "Child Vaccination"}
];

let nextQueueNumber = 4;
let nextAppointmentId = 4;
let nextDoctorId = 5;

// Utility Functions
function generateId() {
    return Date.now() + Math.random();
}

function formatTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.className = `toast${isError ? ' error' : ''}`;
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

function saveData() {
    try {
        const data = {
            doctors,
            queue,
            appointments,
            nextQueueNumber,
            nextAppointmentId,
            nextDoctorId
        };
        sessionStorage.setItem('clinicData', JSON.stringify(data));
    } catch (e) {
        console.warn('Could not save data:', e);
    }
}

function loadData() {
    try {
        const saved = sessionStorage.getItem('clinicData');
        if (saved) {
            const data = JSON.parse(saved);
            doctors = data.doctors || doctors;
            queue = data.queue || queue;
            appointments = data.appointments || appointments;
            nextQueueNumber = data.nextQueueNumber || nextQueueNumber;
            nextAppointmentId = data.nextAppointmentId || nextAppointmentId;
            nextDoctorId = data.nextDoctorId || nextDoctorId;
        }
    } catch (e) {
        console.warn('Could not load data:', e);
    }
}

// Authentication Functions
function performLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorDiv = document.getElementById('loginError');
    
    // Clear previous errors
    errorDiv.classList.add('hidden');
    
    // Validate credentials
    if (username === 'frontdesk' && password === 'password123') {
        // Successful login
        currentUser = 'Front Desk Staff';
        
        // Hide login page
        document.getElementById('loginPage').classList.add('hidden');
        // Show main application
        document.getElementById('mainApp').classList.remove('hidden');
        
        // Update user display
        document.getElementById('currentUser').textContent = currentUser;
        
        // Initialize dashboard
        showPage('dashboard');
        
        // Show success message
        showToast('Welcome to Clinic Management System!');
        
        // Clear login form
        document.getElementById('loginForm').reset();
    } else {
        // Show error
        errorDiv.textContent = 'Invalid username or password. Use: frontdesk / password123';
        errorDiv.classList.remove('hidden');
    }
}

function handleLogout() {
    currentUser = null;
    currentPage = 'dashboard';
    
    // Show login page
    document.getElementById('loginPage').classList.remove('hidden');
    // Hide main application
    document.getElementById('mainApp').classList.add('hidden');
    
    // Clear forms
    document.getElementById('loginForm').reset();
    document.getElementById('loginError').classList.add('hidden');
}

// Navigation Functions
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected page
    const targetPage = document.getElementById(pageId + 'Page');
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Add active class to current nav link
    const navLink = document.querySelector(`[data-page="${pageId}"]`);
    if (navLink) {
        navLink.classList.add('active');
    }
    
    currentPage = pageId;
    
    // Update page content
    switch(pageId) {
        case 'dashboard':
            updateDashboard();
            break;
        case 'queue':
            updateQueue();
            break;
        case 'appointments':
            updateAppointments();
            break;
        case 'doctors':
            updateDoctors();
            break;
    }
}

// Dashboard Functions
function updateDashboard() {
    updateStats();
    updateDashboardQueue();
    updateDashboardAppointments();
}

function updateStats() {
    const activeQueues = queue.filter(p => p.status !== 'Completed').length;
    const todaysAppointments = appointments.filter(a => a.date === '2025-08-09').length;
    const availableDoctors = doctors.filter(d => d.status === 'Available').length;
    
    document.getElementById('activeQueuesCount').textContent = activeQueues;
    document.getElementById('todaysAppointmentsCount').textContent = todaysAppointments;
    document.getElementById('availableDoctorsCount').textContent = availableDoctors;
}

function updateDashboardQueue() {
    const container = document.getElementById('dashboardQueue');
    const currentQueue = queue.filter(p => p.status !== 'Completed').slice(0, 5);
    
    if (currentQueue.length === 0) {
        container.innerHTML = '<p class="preview-sub">No patients in queue</p>';
        return;
    }
    
    container.innerHTML = currentQueue.map(patient => `
        <div class="preview-item">
            <div>
                <div class="preview-main">${patient.queueNumber} - ${patient.patientName}</div>
                <div class="preview-sub">${patient.reason}</div>
            </div>
            <div class="preview-status">
                <span class="status-badge status-badge--${patient.status.toLowerCase().replace(' ', '-')}">${patient.status}</span>
            </div>
        </div>
    `).join('');
}

function updateDashboardAppointments() {
    const container = document.getElementById('dashboardAppointments');
    const todaysAppointments = appointments.filter(a => a.date === '2025-08-09').slice(0, 5);
    
    if (todaysAppointments.length === 0) {
        container.innerHTML = '<p class="preview-sub">No appointments today</p>';
        return;
    }
    
    container.innerHTML = todaysAppointments.map(appointment => `
        <div class="preview-item">
            <div>
                <div class="preview-main">${appointment.patientName}</div>
                <div class="preview-sub">${appointment.doctorName} - ${appointment.time}</div>
            </div>
            <div class="preview-status">
                <span class="status-badge status-badge--${appointment.status.toLowerCase()}">${appointment.status}</span>
            </div>
        </div>
    `).join('');
}

// Queue Management Functions
function updateQueue() {
    updateQueueStats();
    updateQueueTable();
}

function updateQueueStats() {
    const waiting = queue.filter(p => p.status === 'Waiting').length;
    const withDoctor = queue.filter(p => p.status === 'With Doctor').length;
    const completed = queue.filter(p => p.status === 'Completed').length;
    
    document.getElementById('waitingCount').textContent = waiting;
    document.getElementById('withDoctorCount').textContent = withDoctor;
    document.getElementById('completedCount').textContent = completed;
}

function updateQueueTable() {
    const tbody = document.getElementById('queueTableBody');
    
    if (queue.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No patients in queue</td></tr>';
        return;
    }
    
    tbody.innerHTML = queue.map(patient => `
        <tr>
            <td><strong>${patient.queueNumber}</strong></td>
            <td>${patient.patientName}</td>
            <td>${patient.phone}</td>
            <td>${patient.reason}</td>
            <td><span class="status-badge status-badge--${patient.status.toLowerCase().replace(' ', '-')}">${patient.status}</span></td>
            <td>${formatTime(patient.timestamp)}</td>
            <td>
                ${patient.status === 'Waiting' ? `
                    <button class="action-btn action-btn--primary" onclick="updatePatientStatus(${patient.id}, 'With Doctor')">Call Next</button>
                ` : ''}
                ${patient.status === 'With Doctor' ? `
                    <button class="action-btn action-btn--success" onclick="updatePatientStatus(${patient.id}, 'Completed')">Complete</button>
                ` : ''}
                ${patient.status !== 'Completed' ? `
                    <button class="action-btn action-btn--error" onclick="removeFromQueue(${patient.id})">Remove</button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

function addPatientToQueue() {
    const form = document.getElementById('addPatientForm');
    const formData = new FormData(form);
    
    const newPatient = {
        id: generateId(),
        queueNumber: `Q${nextQueueNumber.toString().padStart(3, '0')}`,
        patientName: formData.get('patientName'),
        phone: formData.get('phone'),
        reason: formData.get('reason'),
        status: 'Waiting',
        timestamp: new Date().toISOString()
    };
    
    queue.push(newPatient);
    nextQueueNumber++;
    
    closeModal('addPatientModal');
    updateQueue();
    updateStats();
    updateDashboardQueue();
    saveData();
    
    showToast(`${newPatient.patientName} added to queue (${newPatient.queueNumber})`);
    form.reset();
}

function updatePatientStatus(patientId, newStatus) {
    const patient = queue.find(p => p.id === patientId);
    if (patient) {
        patient.status = newStatus;
        updateQueue();
        updateStats();
        updateDashboardQueue();
        saveData();
        
        showToast(`${patient.patientName} status updated to ${newStatus}`);
    }
}

function removeFromQueue(patientId) {
    const patientIndex = queue.findIndex(p => p.id === patientId);
    if (patientIndex !== -1) {
        const patient = queue[patientIndex];
        queue.splice(patientIndex, 1);
        
        updateQueue();
        updateStats();
        updateDashboardQueue();
        saveData();
        
        showToast(`${patient.patientName} removed from queue`);
    }
}

// Appointment Management Functions
function updateAppointments() {
    updateAppointmentsTable();
    populateDoctorSelect();
}

function updateAppointmentsTable() {
    const tbody = document.getElementById('appointmentsTableBody');
    const dateFilter = document.getElementById('appointmentDateFilter').value;
    const statusFilter = document.getElementById('appointmentStatusFilter').value;
    
    let filteredAppointments = appointments;
    
    if (dateFilter === 'today') {
        filteredAppointments = filteredAppointments.filter(a => a.date === '2025-08-09');
    } else if (dateFilter === 'tomorrow') {
        filteredAppointments = filteredAppointments.filter(a => a.date === '2025-08-10');
    } else if (dateFilter === 'week') {
        filteredAppointments = filteredAppointments.filter(a => 
            a.date >= '2025-08-09' && a.date <= '2025-08-15'
        );
    }
    
    if (statusFilter !== 'all') {
        filteredAppointments = filteredAppointments.filter(a => a.status === statusFilter);
    }
    
    if (filteredAppointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No appointments found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredAppointments.map(appointment => `
        <tr>
            <td>${appointment.patientName}</td>
            <td>${appointment.doctorName}</td>
            <td>${formatDate(appointment.date)}</td>
            <td>${appointment.time}</td>
            <td>${appointment.reason}</td>
            <td><span class="status-badge status-badge--${appointment.status.toLowerCase()}">${appointment.status}</span></td>
            <td>
                ${appointment.status === 'Scheduled' ? `
                    <button class="action-btn action-btn--success" onclick="updateAppointmentStatus(${appointment.id}, 'Completed')">Complete</button>
                    <button class="action-btn action-btn--error" onclick="updateAppointmentStatus(${appointment.id}, 'Cancelled')">Cancel</button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

function populateDoctorSelect() {
    const select = document.querySelector('#bookAppointmentForm select[name="doctorId"]');
    if (select) {
        select.innerHTML = '<option value="">Select a doctor</option>' + 
            doctors.map(doctor => `
                <option value="${doctor.id}">${doctor.name} - ${doctor.specialization}</option>
            `).join('');
    }
}

function bookAppointment() {
    const form = document.getElementById('bookAppointmentForm');
    const formData = new FormData(form);
    
    const doctorId = parseInt(formData.get('doctorId'));
    const doctor = doctors.find(d => d.id === doctorId);
    const date = formData.get('date');
    const time = formData.get('time');
    
    const conflict = appointments.find(a => 
        a.doctorId === doctorId && 
        a.date === date && 
        a.time === time && 
        a.status === 'Scheduled'
    );
    
    if (conflict) {
        showToast('This time slot is already booked!', true);
        return;
    }
    
    const newAppointment = {
        id: nextAppointmentId++,
        patientName: formData.get('patientName'),
        doctorId: doctorId,
        doctorName: doctor.name,
        date: date,
        time: time,
        reason: formData.get('reason'),
        status: 'Scheduled'
    };
    
    appointments.push(newAppointment);
    
    closeModal('bookAppointmentModal');
    updateAppointments();
    updateStats();
    updateDashboardAppointments();
    saveData();
    
    showToast(`Appointment booked for ${newAppointment.patientName}`);
    form.reset();
}

function updateAppointmentStatus(appointmentId, newStatus) {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (appointment) {
        appointment.status = newStatus;
        updateAppointments();
        updateStats();
        updateDashboardAppointments();
        saveData();
        
        showToast(`Appointment ${newStatus.toLowerCase()} for ${appointment.patientName}`);
    }
}

// Doctor Management Functions
function updateDoctors() {
    updateDoctorsGrid();
}

function updateDoctorsGrid() {
    const grid = document.getElementById('doctorsGrid');
    const searchInput = document.getElementById('doctorSearch');
    const specializationSelect = document.getElementById('specializationFilter');
    
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const specializationFilter = specializationSelect ? specializationSelect.value : 'all';
    
    let filteredDoctors = doctors;
    
    if (searchTerm) {
        filteredDoctors = filteredDoctors.filter(d => 
            d.name.toLowerCase().includes(searchTerm) ||
            d.specialization.toLowerCase().includes(searchTerm)
        );
    }
    
    if (specializationFilter !== 'all') {
        filteredDoctors = filteredDoctors.filter(d => d.specialization === specializationFilter);
    }
    
    if (filteredDoctors.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: var(--color-text-secondary);">No doctors found</p>';
        return;
    }
    
    grid.innerHTML = filteredDoctors.map(doctor => `
        <div class="doctor-card">
            <div class="doctor-header">
                <h3 class="doctor-name">${doctor.name}</h3>
                <span class="status-badge status-badge--${doctor.status.toLowerCase().replace(' ', '-')}">${doctor.status}</span>
            </div>
            <div class="doctor-info">
                <div class="doctor-info-item">
                    <span class="doctor-info-label">Specialization:</span>
                    <span class="doctor-info-value">${doctor.specialization}</span>
                </div>
                <div class="doctor-info-item">
                    <span class="doctor-info-label">Location:</span>
                    <span class="doctor-info-value">${doctor.location}</span>
                </div>
                <div class="doctor-info-item">
                    <span class="doctor-info-label">Hours:</span>
                    <span class="doctor-info-value">${doctor.workingHours}</span>
                </div>
            </div>
            <div class="doctor-actions">
                <button class="action-btn action-btn--outline" onclick="editDoctor(${doctor.id})">Edit</button>
                <button class="action-btn ${doctor.status === 'Available' ? 'action-btn--warning' : 'action-btn--success'}" 
                        onclick="toggleDoctorStatus(${doctor.id})">
                    ${doctor.status === 'Available' ? 'Set Break' : 'Set Available'}
                </button>
            </div>
        </div>
    `).join('');
}

function addDoctor() {
    const form = document.getElementById('addDoctorForm');
    const formData = new FormData(form);
    
    const newDoctor = {
        id: nextDoctorId++,
        name: formData.get('name'),
        specialization: formData.get('specialization'),
        location: formData.get('location'),
        workingHours: formData.get('workingHours'),
        status: 'Available'
    };
    
    doctors.push(newDoctor);
    
    closeModal('addDoctorModal');
    updateDoctors();
    updateStats();
    saveData();
    
    showToast(`Dr. ${newDoctor.name} added successfully`);
    form.reset();
}

function toggleDoctorStatus(doctorId) {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
        doctor.status = doctor.status === 'Available' ? 'On Break' : 'Available';
        updateDoctors();
        updateStats();
        saveData();
        
        showToast(`${doctor.name} status updated to ${doctor.status}`);
    }
}

function editDoctor(doctorId) {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
        const newName = prompt('Edit doctor name:', doctor.name);
        if (newName && newName.trim()) {
            doctor.name = newName.trim();
            updateDoctors();
            saveData();
            showToast(`Doctor name updated`);
        }
    }
}

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Initialize Application
window.addEventListener('load', function() {
    loadData();
    
    // Bind login form submit
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        performLogin();
    });
    
    // Bind login button click
    const loginBtn = loginForm.querySelector('button[type="submit"]');
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        performLogin();
    });
    
    // Bind logout
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Bind navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showPage(link.getAttribute('data-page'));
        });
    });
    
    // Bind queue management
    document.getElementById('addPatientBtn').addEventListener('click', () => openModal('addPatientModal'));
    document.getElementById('addPatientForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addPatientToQueue();
    });
    
    // Bind appointments
    document.getElementById('bookAppointmentBtn').addEventListener('click', () => openModal('bookAppointmentModal'));
    document.getElementById('bookAppointmentForm').addEventListener('submit', function(e) {
        e.preventDefault();
        bookAppointment();
    });
    document.getElementById('appointmentDateFilter').addEventListener('change', updateAppointmentsTable);
    document.getElementById('appointmentStatusFilter').addEventListener('change', updateAppointmentsTable);
    
    // Bind doctors
    document.getElementById('addDoctorBtn').addEventListener('click', () => openModal('addDoctorModal'));
    document.getElementById('addDoctorForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addDoctor();
    });
    document.getElementById('doctorSearch').addEventListener('input', updateDoctorsGrid);
    document.getElementById('specializationFilter').addEventListener('change', updateDoctorsGrid);
    
    // Bind modal controls
    document.querySelectorAll('.modal-close, .modal-overlay').forEach(element => {
        element.addEventListener('click', function(e) {
            const modal = e.target.closest('.modal');
            if (modal && (e.target.classList.contains('modal-close') || e.target.classList.contains('modal-overlay'))) {
                modal.classList.add('hidden');
            }
        });
    });
    
    // Bind cancel buttons
    document.getElementById('cancelPatientForm').addEventListener('click', () => closeModal('addPatientModal'));
    document.getElementById('cancelAppointmentForm').addEventListener('click', () => closeModal('bookAppointmentModal'));
    document.getElementById('cancelDoctorForm').addEventListener('click', () => closeModal('addDoctorModal'));
    
    // Set date constraints
    const dateInput = document.querySelector('#bookAppointmentForm input[name="date"]');
    if (dateInput) {
        dateInput.min = new Date().toISOString().split('T')[0];
    }
});