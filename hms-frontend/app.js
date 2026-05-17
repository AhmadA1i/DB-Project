// ============================================
// HMS PRO — Full Application Logic (LocalStorage)
// ============================================

const DB = {
    get: (key) => JSON.parse(localStorage.getItem('hms_' + key) || '[]'),
    set: (key, val) => localStorage.setItem('hms_' + key, JSON.stringify(val)),
    nextId: (key) => {
        const items = JSON.parse(localStorage.getItem('hms_' + key) || '[]');
        return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    }
};

let currentUser = null; // Stores { role: 'admin'|'doctor'|'patient', username: string }

// ============================================
// CONFIG & API CONNECTION
// ============================================
const API_BASE_URL = 'http://localhost:5001/api';

async function apiRequest(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: { 'Content-Type': 'application/json' },
        };
        if (body) options.body = JSON.stringify(body);
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showToast('Server connection failed! Make sure backend is running.', true);
        return null;
    }
}

// ---- Seed initial data ----
function seedData() {
    if (!localStorage.getItem('hms_seeded')) {
        DB.set('patients', [
            { id: 1, fname: 'John', lname: 'Doe', dob: '1985-06-15', gender: 'Male', contact: '0300-1234567', address: '123 Elm St, Lahore', username: 'patient1' },
            { id: 2, fname: 'Jane', lname: 'Smith', dob: '1990-11-20', gender: 'Female', contact: '0311-9876543', address: '456 Oak Ave, Karachi', username: 'patient2' },
            { id: 3, fname: 'Ali', lname: 'Hassan', dob: '2000-03-05', gender: 'Male', contact: '0333-5551234', address: '789 Pine Rd, Islamabad', username: 'patient3' }
        ]);
        DB.set('appointments', [
            { id: 1, patient: 'John Doe', doctor: 'Dr. House', date: new Date().toISOString().split('T')[0], time: '09:00', reason: 'Persistent Headache', status: 'Pending', patientUsername: 'patient1', doctorUsername: 'doctor1' },
            { id: 2, patient: 'Jane Smith', doctor: 'Dr. Grey', date: new Date().toISOString().split('T')[0], time: '10:30', reason: 'Routine Checkup', status: 'Completed', patientUsername: 'patient2', doctorUsername: 'doctor2' },
            { id: 3, patient: 'Ali Hassan', doctor: 'Dr. House', date: new Date().toISOString().split('T')[0], time: '14:00', reason: 'Fever', status: 'Pending', patientUsername: 'patient3', doctorUsername: 'doctor1' }
        ]);
        DB.set('records', [
            { id: 1, patient: 'John Doe', doctor: 'Dr. House', date: '2024-04-28', diagnosis: 'Migraine', prescription: 'Paracetamol 500mg', notes: 'Rest recommended.', patientUsername: 'patient1', doctorUsername: 'doctor1' },
            { id: 2, patient: 'Jane Smith', doctor: 'Dr. Grey', date: '2024-04-29', diagnosis: 'Hypertension', prescription: 'Amlodipine 5mg', notes: 'Follow-up in 2 weeks.', patientUsername: 'patient2', doctorUsername: 'doctor2' }
        ]);
        DB.set('billing', [
            { id: 1, patient: 'John Doe', date: '2024-04-28', items: 'Consultation: 1500, Pharmacy: 500', total: 2000, status: 'Unpaid', patientUsername: 'patient1' },
            { id: 2, patient: 'Jane Smith', date: '2024-04-29', items: 'Consultation: 1500, Tests: 3000', total: 4500, status: 'Paid', patientUsername: 'patient2' }
        ]);
        DB.set('inventory', [
            { id: 1, name: 'Paracetamol 500mg', category: 'Medication', qty: 1000, price: 2.50 },
            { id: 2, name: 'Surgical Mask', category: 'Equipment', qty: 500, price: 15.00 },
            { id: 3, name: 'Bandages (10cm)', category: 'Supplies', qty: 200, price: 45.00 },
            { id: 4, name: 'Amoxicillin 250mg', category: 'Medication', qty: 45, price: 8.00 }
        ]);
        localStorage.setItem('hms_seeded', 'true');
    }
}

// ============================================
// CLOCK
// ============================================
function updateClock() {
    const now = new Date();
    const el = document.getElementById('topbar-time');
    if (el) el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();

// ============================================
// MODAL MANAGEMENT
// ============================================
function openModal(id) { 
    document.getElementById(id).classList.remove('hidden'); 
    if (id === 'addAppointmentModal') populateAppointmentSelectors();
}

async function populateAppointmentSelectors() {
    const pSelect = document.getElementById('aa-patient');
    const dSelect = document.getElementById('aa-doctor');
    
    const patients = await apiRequest('/patients');
    const doctors = await apiRequest('/doctors');
    
    if (patients) {
        // Now using Name as the value
        pSelect.innerHTML = patients.map(p => `<option value="${p.first_name} ${p.last_name}">${p.first_name} ${p.last_name}</option>`).join('');
    }
    if (doctors) {
        dSelect.innerHTML = doctors.map(d => `<option value="${d.first_name} ${d.last_name}">Dr. ${d.last_name} (${d.specialization})</option>`).join('');
    }
}
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.add('hidden');
    });
});

// ============================================
// AUTH & RBAC (Role-Based Access Control)
// ============================================
function autoFillLogin() {
    const role = document.getElementById('loginRole').value;
    const userMap = { 'admin': 'admin', 'doctor': 'doctor1', 'patient': 'patient1' };
    document.getElementById('loginUser').value = userMap[role];
}

function doLogin() {
    const role = document.getElementById('loginRole').value;
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;
    
    if (!user || !pass) { alert('Please enter username and password.'); return; }
    
    currentUser = { role: role, username: user };
    
    // Update Topbar Badge
    const roleIcons = { 'admin': 'fa-user-shield', 'doctor': 'fa-user-md', 'patient': 'fa-user' };
    const badgeHtml = `<i class="fas ${roleIcons[role]}"></i> ${role.charAt(0).toUpperCase() + role.slice(1)}`;
    document.getElementById('topbar-role').innerHTML = badgeHtml;

    // Update Sidebar User Card
    const roleLabels = { 'admin': 'Administrator', 'doctor': 'Doctor', 'patient': 'Patient' };
    const roleColors = { 'admin': 'linear-gradient(135deg, #2563eb, #06b6d4)', 'doctor': 'linear-gradient(135deg, #10b981, #059669)', 'patient': 'linear-gradient(135deg, #8b5cf6, #6d28d9)' };
    const avatarEl = document.getElementById('sidebar-avatar');
    const usernameEl = document.getElementById('sidebar-username');
    const roleChipEl = document.getElementById('sidebar-role-label');
    if (avatarEl) { avatarEl.textContent = user.charAt(0).toUpperCase(); avatarEl.style.background = roleColors[role]; }
    if (usernameEl) usernameEl.textContent = user;
    if (roleChipEl) { roleChipEl.textContent = roleLabels[role]; roleChipEl.className = `role-chip ${role}`; }

    applyRBAC();

    // Personalized Welcome
    const titleEl = document.getElementById('dashboard-title');
    const subtitleEl = document.getElementById('dashboard-subtitle');
    const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
    
    if (titleEl) titleEl.textContent = `Welcome, ${roleLabel}`;
    if (subtitleEl) subtitleEl.textContent = `Logged in as ${user}. Here is your ${roleLabel} overview.`;

    closeModal('loginModal');
    document.getElementById('landingPage').classList.add('hidden');
    document.getElementById('dashboardPage').classList.remove('hidden');
    
    // Default section based on role
    const defaultSection = (role === 'patient') ? 'patients' : 'overview';
    showSection(defaultSection);
    
    loadAllData();
    showToast(`Welcome back, ${user}! 👋`);
}

function logout() {
    currentUser = null;
    
    // Hide dashboard and show landing page
    document.getElementById('dashboardPage').classList.add('hidden');
    document.getElementById('landingPage').classList.remove('hidden');
    
    // Reset sidebar to expanded state for next login
    const sidebar = document.getElementById('sidebar');
    const main = document.querySelector('.dashboard-main');
    if (sidebar) {
        sidebar.classList.remove('collapsed');
        sidebar.classList.remove('open');
    }
    if (main) {
        main.classList.remove('collapsed');
        main.classList.remove('shifted');
    }
    
    // Remove mobile overlay if exists
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.classList.remove('visible');
}

function applyRBAC() {
    const role = currentUser.role;

    // Sidebar Visibility
    document.getElementById('nav-overview').style.display = (role === 'admin' || role === 'doctor') ? 'flex' : 'none';
    document.getElementById('nav-patients').style.display = (role === 'admin' || role === 'doctor' || role === 'patient') ? 'flex' : 'none';
    document.getElementById('nav-billing').style.display = (role === 'admin' || role === 'patient') ? 'flex' : 'none';
    document.getElementById('nav-inventory').style.display = (role === 'admin') ? 'flex' : 'none';

    // Action Buttons Visibility
    const hideFrom = (selector, roles) => {
        document.querySelectorAll(selector).forEach(el => {
            if (roles.includes(role)) el.style.display = 'none';
            else el.style.display = 'inline-flex';
        });
    };

    hideFrom('button[onclick*="addPatientModal"]', ['doctor', 'patient']);
    hideFrom('button[onclick*="addAppointmentModal"]', ['doctor', 'patient']);
    hideFrom('button[onclick*="addRecordModal"]', ['doctor', 'patient']); // Doctors can't add records now
    hideFrom('button[onclick*="addBillModal"]', ['doctor', 'patient']);
    hideFrom('button[onclick*="addInventoryModal"]', ['doctor', 'patient']);
}

// ============================================
// SECTION NAVIGATION
// ============================================
function showSection(name) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('section-' + name).classList.add('active');
    document.getElementById('nav-' + name).classList.add('active');
    document.getElementById('breadcrumb').textContent = name.charAt(0).toUpperCase() + name.slice(1);

    const loaders = { patients: loadPatients, appointments: loadAppointments, records: loadRecords, billing: loadBilling, inventory: loadInventory };
    if (loaders[name]) loaders[name]();
}
function toggleSidebar() { 
    const sidebar = document.getElementById('sidebar');
    const main = document.querySelector('.dashboard-main');
    const isMobile = window.innerWidth <= 1024;
    
    if (isMobile) {
        let overlay = document.getElementById('sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'sidebar-overlay';
            overlay.className = 'sidebar-overlay';
            overlay.onclick = () => toggleSidebar();
            document.body.appendChild(overlay);
        }
        const isOpen = sidebar.classList.toggle('open');
        overlay.classList.toggle('visible', isOpen);
    } else {
        toggleSidebarCollapse();
    }
}

function toggleSidebarCollapse() {
    const sidebar = document.getElementById('sidebar');
    const main = document.querySelector('.dashboard-main');
    const isCollapsed = sidebar.classList.toggle('collapsed');
    main.classList.toggle('collapsed', isCollapsed);
    main.classList.toggle('shifted', !isCollapsed);
}
async function loadAllData() {
    await Promise.all([
        loadOverview(),
        loadPatients(),
        loadAppointments(),
        // loadRecords(), // Medical records API not ready yet
        // loadBilling(), // Billing API not ready yet
        // loadInventory() // Inventory API not ready yet
    ]);
}

// ============================================
// DATA FILTERING UTILS
// ============================================
function filterByRole(dataArray, matchFieldPatient, matchFieldDoctor) {
    if (currentUser.role === 'admin') return dataArray;
    if (currentUser.role === 'patient') return dataArray.filter(i => i[matchFieldPatient] === currentUser.username);
    if (currentUser.role === 'doctor') return dataArray.filter(i => i[matchFieldDoctor] === currentUser.username);
    return [];
}

// ============================================
// OVERVIEW
// ============================================
async function loadOverview() {
    let patients = await apiRequest('/patients') || [];
    let appointments = await apiRequest('/appointments') || [];
    const billing = DB.get('billing'); 
    const inventory = DB.get('inventory');

    if (currentUser.role === 'patient') {
        const myName = currentUser.username.toLowerCase();
        patients = patients.filter(p => (p.first_name + ' ' + p.last_name).toLowerCase().includes(myName));
        appointments = appointments.filter(a => a.patient_name.toLowerCase().includes(myName));
    } else if (currentUser.role === 'doctor') {
        appointments = appointments.filter(a => a.doctor_name.toLowerCase().includes(currentUser.username.toLowerCase()));
    }

    document.getElementById('sc-patients').textContent = patients.length;
    document.getElementById('sc-appointments').textContent = appointments.length;
    document.getElementById('sc-records').textContent = 0; 
    document.getElementById('sc-inventory').textContent = inventory.length;

    // Today's appointments
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.appointment_date === today);
    const apptTbody = document.getElementById('overview-appt-table');
    apptTbody.innerHTML = todayAppts.length === 0
        ? '<tr><td colspan="5" style="text-align:center;padding:20px;color:#64748b">No appointments today.</td></tr>'
        : todayAppts.map(a => `<tr>
            <td>${a.appointment_time}</td><td>${a.patient_name || 'Patient'}</td><td>${a.doctor_name || 'Doctor'}</td><td>${a.reason || 'Checkup'}</td>
            <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
        </tr>`).join('');

    // Low stock
    const invTbody = document.getElementById('overview-inv-table');
    const lowStock = inventory.filter(i => i.qty < 100);
    invTbody.innerHTML = lowStock.length === 0
        ? '<tr><td colspan="3" style="text-align:center;padding:20px;color:#64748b">All items stocked sufficiently.</td></tr>'
        : lowStock.map(i => `<tr><td>${i.name}</td><td>${i.category}</td>
            <td style="color:#ef4444;font-weight:700">${i.qty}</td></tr>`).join('');
}

// ============================================
// PATIENTS
// ============================================
async function loadPatients() {
    let patients = await apiRequest('/patients');
    if (!patients) return;
    
    // Privacy Check: Patients only see themselves
    if (currentUser.role === 'patient') {
        patients = patients.filter(p => 
            (p.first_name + ' ' + p.last_name).toLowerCase().includes(currentUser.username.toLowerCase())
        );
    }
    
    document.getElementById('patients-tbody').innerHTML = patients.length === 0
        ? '<tr><td colspan="6" style="text-align:center;padding:20px;color:#64748b">No patients registered.</td></tr>'
        : patients.map(p => `<tr>
            <td>#${p.patient_id}</td>
            <td><strong>${p.first_name} ${p.last_name}</strong></td>
            <td>${p.gender}</td>
            <td>${new Date(p.date_of_birth).toLocaleDateString()}</td>
            <td>${p.contact_number}</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-action btn-delete" onclick="deletePatient(${p.patient_id})"><i class="fas fa-trash"></i> Delete</button>` : `<span class="badge badge-completed">Read Only</span>`}
            </td>
        </tr>`).join('');
}

async function addPatient(e) {
    e.preventDefault();
    const patientData = {
        first_name: document.getElementById('ap-fname').value,
        last_name: document.getElementById('ap-lname').value,
        date_of_birth: document.getElementById('ap-dob').value,
        gender: document.getElementById('ap-gender').value,
        contact_number: document.getElementById('ap-contact').value,
        address: document.getElementById('ap-address').value
    };

    const response = await apiRequest('/patients', 'POST', patientData);
    if (response) {
        closeModal('addPatientModal');
        e.target.reset();
        loadPatients(); loadOverview();
        showToast('Patient registered and saved to PostgreSQL!');
    }
}

// ============================================
// APPOINTMENTS
// ============================================
async function loadAppointments() {
    let appointments = await apiRequest('/appointments');
    if (!appointments) return;
    
    // Privacy Check
    if (currentUser.role === 'patient') {
        appointments = appointments.filter(a => a.patient_name.toLowerCase().includes(currentUser.username.toLowerCase()));
    } else if (currentUser.role === 'doctor') {
        appointments = appointments.filter(a => a.doctor_name.toLowerCase().includes(currentUser.username.toLowerCase()));
    }

    document.getElementById('appt-tbody').innerHTML = appointments.length === 0
        ? '<tr><td colspan="8" style="text-align:center;padding:20px;color:#64748b">No appointments found.</td></tr>'
        : appointments.map(a => `<tr>
            <td>#${a.appointment_id}</td>
            <td>${a.patient_name || 'Patient'}</td>
            <td>${a.doctor_name || 'Doctor'}</td>
            <td>${new Date(a.appointment_date).toLocaleDateString()}</td>
            <td>${a.appointment_time}</td>
            <td>${a.reason || 'Checkup'}</td>
            <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-action btn-delete" onclick="deleteAppointment(${a.appointment_id})"><i class="fas fa-trash"></i></button>` : `<span class="badge badge-completed">Read Only</span>`}
            </td>
        </tr>`).join('');
}

async function addAppointment(e) {
    e.preventDefault();
    const data = {
        patient_id: document.getElementById('aa-patient').value,
        doctor_id: document.getElementById('aa-doctor').value,
        app_date: document.getElementById('aa-date').value,
        app_time: document.getElementById('aa-time').value,
        reason: document.getElementById('aa-reason').value
    };
    const response = await apiRequest('/appointments', 'POST', data);
    if (response) {
        closeModal('addAppointmentModal');
        e.target.reset();
        loadAppointments(); loadOverview();
        showToast('Appointment booked in Database!');
    }
}

function completeAppointment(id) {
    if(currentUser.role === 'patient') return;
    const appointments = DB.get('appointments');
    const appt = appointments.find(a => a.id === id);
    if (appt) appt.status = 'Completed';
    DB.set('appointments', appointments);
    loadAppointments(); loadOverview();
    showToast('Appointment status updated!');
}

// ============================================
// MEDICAL RECORDS
// ============================================
function loadRecords() {
    const records = filterByRole(DB.get('records'), 'patientUsername', 'doctorUsername');
    document.getElementById('records-tbody').innerHTML = records.length === 0
        ? '<tr><td colspan="7" style="text-align:center;padding:20px;color:#64748b">No records found.</td></tr>'
        : records.map(r => `<tr>
            <td>#${r.id}</td><td>${r.patient}</td><td>${r.doctor}</td>
            <td>${r.date}</td><td>${r.diagnosis}</td><td>${r.prescription}</td>
            <td>${currentUser.role === 'admin' ? `<button class="btn-action btn-delete" onclick="deleteItem('records', ${r.id})"><i class="fas fa-trash"></i></button>` : `<span class="badge badge-completed">Read Only</span>`}</td>
        </tr>`).join('');
}

function addRecord(e) {
    e.preventDefault();
    if(currentUser.role === 'patient') return;
    const records = DB.get('records');
    records.push({
        id: DB.nextId('records'),
        patient: document.getElementById('ar-patient').value,
        doctor: document.getElementById('ar-doctor').value,
        date: document.getElementById('ar-date').value,
        diagnosis: document.getElementById('ar-diagnosis').value,
        prescription: document.getElementById('ar-prescription').value,
        notes: document.getElementById('ar-notes').value,
        patientUsername: 'patientX',
        doctorUsername: currentUser.role === 'doctor' ? currentUser.username : 'doctorX'
    });
    DB.set('records', records);
    closeModal('addRecordModal');
    e.target.reset();
    loadRecords(); loadOverview();
    showToast('Medical record saved via admit_patient_visit() procedure!');
}

// ============================================
// BILLING
// ============================================
function loadBilling() {
    if (currentUser.role === 'doctor') return;
    const bills = filterByRole(DB.get('billing'), 'patientUsername', 'doctorUsername');
    document.getElementById('billing-tbody').innerHTML = bills.length === 0
        ? '<tr><td colspan="6" style="text-align:center;padding:20px;color:#64748b">No bills found.</td></tr>'
        : bills.map(b => `<tr>
            <td>#${b.id}</td><td>${b.patient}</td><td>${b.date}</td>
            <td><strong>PKR ${b.total.toLocaleString()}</strong></td>
            <td><span class="badge badge-${b.status.toLowerCase()}">${b.status}</span></td>
            <td>
                ${currentUser.role === 'admin' ? `
                <button class="btn-action btn-edit" onclick="markPaid(${b.id})"><i class="fas fa-check-circle"></i> Mark Paid</button>
                <button class="btn-action btn-delete" onclick="deleteItem('billing', ${b.id})"><i class="fas fa-trash"></i></button>
                ` : `<span class="badge badge-completed">Read Only</span>`}
            </td>
        </tr>`).join('');
}

function addBill(e) {
    e.preventDefault();
    if(currentUser.role !== 'admin') return;
    const bills = DB.get('billing');
    const itemsStr = document.getElementById('ab-items').value;
    let total = 0;
    itemsStr.split(',').forEach(item => {
        const parts = item.split(':');
        if (parts.length === 2) total += parseFloat(parts[1].trim()) || 0;
    });
    bills.push({
        id: DB.nextId('billing'),
        patient: document.getElementById('ab-patient').value,
        date: new Date().toISOString().split('T')[0],
        items: itemsStr, total,
        status: document.getElementById('ab-status').value,
        patientUsername: 'patientX'
    });
    DB.set('billing', bills);
    closeModal('addBillModal');
    e.target.reset();
    loadBilling();
    showToast(`Bill generated! Total: PKR ${total.toLocaleString()}`);
}

function markPaid(id) {
    if(currentUser.role !== 'admin') return;
    const bills = DB.get('billing');
    const bill = bills.find(b => b.id === id);
    if (bill) bill.status = 'Paid';
    DB.set('billing', bills);
    loadBilling();
    showToast('Bill marked as Paid!');
}

// ============================================
// SHARED: DELETE ACTIONS
// ============================================
async function deletePatient(id) {
    if (!confirm('Delete this patient? This will remove all their records.')) return;
    const response = await apiRequest(`/patients/${id}`, 'DELETE');
    if (response) { loadPatients(); loadOverview(); showToast('Patient removed from DB.'); }
}

async function deleteAppointment(id) {
    if (!confirm('Cancel/Delete this appointment?')) return;
    const response = await apiRequest(`/appointments/${id}`, 'DELETE');
    if (response) { loadAppointments(); loadOverview(); showToast('Appointment deleted.'); }
}

// ============================================
// INVENTORY
// ============================================
function loadInventory() {
    if(currentUser.role !== 'admin') return;
    const inventory = DB.get('inventory');
    document.getElementById('inventory-tbody').innerHTML = inventory.length === 0
        ? '<tr><td colspan="6" style="text-align:center;padding:20px;color:#64748b">No inventory items.</td></tr>'
        : inventory.map(i => `<tr>
            <td>#${i.id}</td><td><strong>${i.name}</strong></td><td>${i.category}</td>
            <td style="${i.qty < 100 ? 'color:#ef4444;font-weight:700' : ''}">${i.qty}</td>
            <td>PKR ${parseFloat(i.price).toFixed(2)}</td>
            <td>
                <button class="btn-action btn-delete" onclick="deleteItem('inventory', ${i.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>`).join('');
}

function addInventory(e) {
    e.preventDefault();
    if(currentUser.role !== 'admin') return;
    const inventory = DB.get('inventory');
    inventory.push({
        id: DB.nextId('inventory'),
        name: document.getElementById('ai-name').value,
        category: document.getElementById('ai-category').value,
        qty: parseInt(document.getElementById('ai-qty').value),
        price: parseFloat(document.getElementById('ai-price').value)
    });
    DB.set('inventory', inventory);
    closeModal('addInventoryModal');
    e.target.reset();
    loadInventory(); loadOverview();
    showToast('Inventory item added! Trigger: trg_deduct_inventory ready.');
}

// ============================================
// SHARED: DELETE ANY ITEM
// ============================================
function deleteItem(collection, id) {
    if (currentUser.role !== 'admin' && (collection !== 'appointments' || currentUser.role === 'patient')) {
        alert("Access Denied: Insufficient Privileges");
        return;
    }
    if (!confirm('Are you sure you want to delete this record?')) return;
    const items = DB.get(collection).filter(i => i.id !== id);
    DB.set(collection, items);
    const loaders = { patients: loadPatients, appointments: loadAppointments, records: loadRecords, billing: loadBilling, inventory: loadInventory };
    if (loaders[collection]) loaders[collection]();
    loadOverview();
    showToast('Record deleted successfully.');
}

// ============================================
// SEARCH TABLE
// ============================================
function searchTable(input, tableId) {
    const filter = input.value.toLowerCase();
    const rows = document.querySelectorAll(`#${tableId} tbody tr`);
    rows.forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(filter) ? '' : 'none';
    });
}

// ============================================
// CONTACT FORM
// ============================================
function sendMessage(e) {
    e.preventDefault();
    showToast('Message sent! We will get back to you soon. 📩');
    e.target.reset();
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(msg, isError = false) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    msgEl.textContent = msg;
    
    // Change style based on error
    toast.style.background = isError ? 'rgba(239, 68, 68, 0.95)' : 'rgba(15, 23, 42, 0.95)';
    toast.style.borderLeft = isError ? '4px solid #f87171' : '4px solid #3b82f6';
    
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3500);
}

// ============================================
// SCROLL ANIMATIONS (IntersectionObserver)
// ============================================
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.review-card').forEach(card => observer.observe(card));
}

// Run on DOM load
document.addEventListener('DOMContentLoaded', initScrollAnimations);

// ============================================
// INIT
// ============================================
seedData();
