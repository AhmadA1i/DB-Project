DROP TABLE Bill_Item CASCADE CONSTRAINTS;
DROP TABLE Bill CASCADE CONSTRAINTS;
DROP TABLE Medical_Record CASCADE CONSTRAINTS;
DROP TABLE Appointment CASCADE CONSTRAINTS;
DROP TABLE Inventory CASCADE CONSTRAINTS;
DROP TABLE Admin CASCADE CONSTRAINTS;
DROP TABLE Doctor CASCADE CONSTRAINTS;
DROP TABLE Patient CASCADE CONSTRAINTS;

CREATE TABLE Patient (
    patient_id NUMBER PRIMARY KEY,
    first_name VARCHAR2(50) NOT NULL,
    last_name VARCHAR2(50) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR2(10) CHECK (gender IN ('Male', 'Female', 'Other')),
    contact_number VARCHAR2(15),
    address VARCHAR2(500),
    created_at DATE DEFAULT SYSDATE
);

-- Adding Doctor details
CREATE TABLE Doctor (
    doctor_id NUMBER PRIMARY KEY,
    first_name VARCHAR2(50) NOT NULL,
    last_name VARCHAR2(50) NOT NULL,
    specialization VARCHAR2(100) NOT NULL,
    contact_number VARCHAR2(15),
    email VARCHAR2(100) UNIQUE
);

-- Adding Admin details
CREATE TABLE Admin (
    admin_id NUMBER PRIMARY KEY,
    first_name VARCHAR2(50) NOT NULL,
    last_name VARCHAR2(50) NOT NULL,
    role VARCHAR2(50) DEFAULT 'General Admin',
    email VARCHAR2(100) UNIQUE NOT NULL
);

-- Linking Patients and Doctors via Appointments
CREATE TABLE Appointment (
    appointment_id NUMBER PRIMARY KEY,
    patient_id NUMBER NOT NULL REFERENCES Patient(patient_id) ON DELETE CASCADE,
    doctor_id NUMBER NOT NULL REFERENCES Doctor(doctor_id) ON DELETE CASCADE,
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR2(8) NOT NULL,
    status VARCHAR2(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed', 'Cancelled')),
    reason VARCHAR2(1000)
);

-- Medical Records for each visit
CREATE TABLE Medical_Record (
    record_id NUMBER PRIMARY KEY,
    patient_id NUMBER NOT NULL REFERENCES Patient(patient_id) ON DELETE CASCADE,
    doctor_id NUMBER NOT NULL REFERENCES Doctor(doctor_id) ON DELETE CASCADE,
    visit_date DATE DEFAULT SYSDATE NOT NULL,
    diagnosis VARCHAR2(2000) NOT NULL,
    prescription VARCHAR2(2000),
    notes VARCHAR2(2000)
);

-- Billing details
CREATE TABLE Bill (
    bill_id NUMBER PRIMARY KEY,
    patient_id NUMBER NOT NULL REFERENCES Patient(patient_id) ON DELETE CASCADE,
    issue_date DATE DEFAULT SYSDATE NOT NULL,
    total_amount NUMBER(10, 2) DEFAULT 0.00,
    status VARCHAR2(20) DEFAULT 'Unpaid' CHECK (status IN ('Unpaid', 'Paid', 'Partial'))
);

-- Stock and Inventory
CREATE TABLE Inventory (
    item_id NUMBER PRIMARY KEY,
    item_name VARCHAR2(100) NOT NULL,
    category VARCHAR2(50),
    quantity NUMBER NOT NULL CHECK (quantity >= 0),
    unit_price NUMBER(10, 2) NOT NULL
);

-- Individual items on a Bill
CREATE TABLE Bill_Item (
    bill_item_id NUMBER PRIMARY KEY,
    bill_id NUMBER NOT NULL REFERENCES Bill(bill_id) ON DELETE CASCADE,
    description VARCHAR2(200) NOT NULL,
    amount NUMBER(10, 2) NOT NULL
);

-- Adding some dummy data to test the system
INSERT INTO Admin (admin_id, first_name, last_name, role, email) VALUES (1, 'System', 'Administrator', 'Super Admin', 'admin@hospital.com');

-- Patient data
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (1, 'John', 'Doe', TO_DATE('1985-06-15', 'YYYY-MM-DD'), 'Male', '555-0101', '123 Elm St');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (2, 'Jane', 'Smith', TO_DATE('1990-11-20', 'YYYY-MM-DD'), 'Female', '555-0102', '456 Oak St');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (3, 'Ali', 'Khan', TO_DATE('1975-03-10', 'YYYY-MM-DD'), 'Male', '555-0103', '789 Pine Ave');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (4, 'Sara', 'Ahmed', TO_DATE('1992-08-25', 'YYYY-MM-DD'), 'Female', '555-0104', '321 Maple Dr');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (5, 'David', 'Miller', TO_DATE('2000-01-05', 'YYYY-MM-DD'), 'Male', '555-0105', '654 Birch Rd');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (6, 'Emily', 'Davis', TO_DATE('1988-12-12', 'YYYY-MM-DD'), 'Female', '555-0106', '987 Cedar Ln');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (7, 'Michael', 'Wilson', TO_DATE('1965-07-30', 'YYYY-MM-DD'), 'Male', '555-0107', '147 Walnut St');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (8, 'Ayesha', 'Tariq', TO_DATE('1995-04-18', 'YYYY-MM-DD'), 'Female', '555-0108', '258 Spruce Ct');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (9, 'Robert', 'Taylor', TO_DATE('1980-09-09', 'YYYY-MM-DD'), 'Male', '555-0109', '369 Ash Ave');
INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) VALUES (10, 'Fatima', 'Noor', TO_DATE('2005-02-14', 'YYYY-MM-DD'), 'Female', '555-0110', '741 Cherry Blvd');

-- Doctor data
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (1, 'Gregory', 'House', 'Diagnostic Medicine', '555-0201', 'house@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (2, 'Meredith', 'Grey', 'General Surgery', '555-0202', 'grey@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (3, 'Derek', 'Shepherd', 'Neurosurgery', '555-0203', 'shepherd@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (4, 'Cristina', 'Yang', 'Cardiothoracic Surgery', '555-0204', 'yang@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (5, 'Shaun', 'Murphy', 'Pediatric Surgery', '555-0205', 'murphy@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (6, 'Miranda', 'Bailey', 'General Surgery', '555-0206', 'bailey@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (7, 'Richard', 'Webber', 'General Surgery', '555-0207', 'webber@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (8, 'Allison', 'Cameron', 'Immunology', '555-0208', 'cameron@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (9, 'Robert', 'Chase', 'Intensive Care', '555-0209', 'chase@hospital.com');
INSERT INTO Doctor (doctor_id, first_name, last_name, specialization, contact_number, email) VALUES (10, 'Eric', 'Foreman', 'Neurology', '555-0210', 'foreman@hospital.com');

-- Inventory data
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (1, 'Paracetamol 500mg', 'Medication', 1000, 0.50);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (2, 'Surgical Mask', 'Equipment', 500, 1.00);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (3, 'Bandages', 'Supplies', 200, 5.00);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (4, 'Ibuprofen 400mg', 'Medication', 800, 0.75);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (5, 'Syringe 5ml', 'Equipment', 1500, 0.25);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (6, 'Antiseptic Liquid', 'Supplies', 100, 8.50);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (7, 'Amoxicillin 250mg', 'Medication', 600, 1.20);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (8, 'Surgical Gloves', 'Equipment', 2000, 0.40);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (9, 'Cotton Roll', 'Supplies', 300, 2.00);
INSERT INTO Inventory (item_id, item_name, category, quantity, unit_price) VALUES (10, 'Thermometer', 'Equipment', 50, 15.00);

-- Appointment data
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (1, 1, 1, SYSDATE - 5, '09:00:00', 'Persistent Headache', 'Completed');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (2, 2, 2, SYSDATE - 4, '10:30:00', 'Routine Checkup', 'Completed');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (3, 3, 3, SYSDATE - 3, '11:00:00', 'Back Pain', 'Completed');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (4, 4, 4, SYSDATE - 2, '14:00:00', 'Chest Pain', 'Completed');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (5, 5, 5, SYSDATE - 1, '15:30:00', 'Fever', 'Cancelled');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (6, 6, 6, SYSDATE + 1, '09:00:00', 'Follow up', 'Pending');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (7, 7, 7, SYSDATE + 2, '10:00:00', 'Abdominal Pain', 'Pending');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (8, 8, 8, SYSDATE + 3, '11:30:00', 'Allergy', 'Pending');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (9, 9, 9, SYSDATE + 4, '13:00:00', 'Breathing Issue', 'Pending');
INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES (10, 10, 10, SYSDATE + 5, '16:00:00', 'Migraine', 'Pending');

-- Bill data
INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (1, 1, SYSDATE - 5, 150.00, 'Paid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (1, 1, 'Consultation Fee', 100.00);
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (2, 1, 'Pharmacy Items', 50.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (2, 2, SYSDATE - 4, 200.00, 'Paid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (3, 2, 'Consultation Fee', 150.00);
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (4, 2, 'Blood Test', 50.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (3, 3, SYSDATE - 3, 300.00, 'Paid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (5, 3, 'Specialist Fee', 250.00);
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (6, 3, 'X-Ray', 50.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (4, 4, SYSDATE - 2, 500.00, 'Paid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (7, 4, 'Surgery Fee', 400.00);
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (8, 4, 'Medication', 100.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (5, 6, SYSDATE, 100.00, 'Unpaid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (9, 5, 'Consultation Fee', 100.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (6, 7, SYSDATE, 150.00, 'Unpaid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (10, 6, 'Consultation Fee', 150.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (7, 8, SYSDATE, 80.00, 'Unpaid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (11, 7, 'Allergy Test', 80.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (8, 9, SYSDATE, 200.00, 'Unpaid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (12, 8, 'ICU Visit', 200.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (9, 10, SYSDATE, 120.00, 'Unpaid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (13, 9, 'Consultation Fee', 120.00);

INSERT INTO Bill (bill_id, patient_id, issue_date, total_amount, status) VALUES (10, 10, SYSDATE, 50.00, 'Unpaid');
INSERT INTO Bill_Item (bill_item_id, bill_id, description, amount) VALUES (14, 10, 'Painkillers', 50.00);

COMMIT;
