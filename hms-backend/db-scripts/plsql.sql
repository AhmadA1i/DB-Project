-- register a new patient
CREATE OR REPLACE PROCEDURE RegisterPatient(
    p_first_name IN VARCHAR2,
    p_last_name IN VARCHAR2,
    p_dob IN DATE,
    p_gender IN VARCHAR2,
    p_contact IN VARCHAR2,
    p_address IN VARCHAR2,
    p_new_patient_id OUT NUMBER
)
IS
BEGIN
    SELECT NVL(MAX(patient_id), 0) + 1 INTO p_new_patient_id FROM Patient;

    INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address)
    VALUES (p_new_patient_id, p_first_name, p_last_name, p_dob, p_gender, p_contact, p_address);
    
    DBMS_OUTPUT.PUT_LINE('Patient ' || p_first_name || ' ' || p_last_name || ' registered successfully with ID: ' || p_new_patient_id);
END;
/

--  book an appointment using just their names 
CREATE OR REPLACE PROCEDURE BookAppointment(
    p_patient_name IN VARCHAR2,
    p_doctor_name IN VARCHAR2,
    p_app_date IN DATE,
    p_app_time IN VARCHAR2,
    p_reason IN VARCHAR2
)
IS
    v_p_id NUMBER;
    v_d_id NUMBER;
    v_new_id NUMBER;
BEGIN
    BEGIN
        SELECT patient_id INTO v_p_id FROM Patient 
        WHERE (first_name || ' ' || last_name) = p_patient_name AND ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            v_p_id := NULL;
    END;
    
    BEGIN
        SELECT doctor_id INTO v_d_id FROM Doctor 
        WHERE (first_name || ' ' || last_name) = p_doctor_name AND ROWNUM = 1;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            v_d_id := NULL;
    END;

    IF v_p_id IS NULL OR v_d_id IS NULL THEN
        RAISE_APPLICATION_ERROR(-20001, 'Patient or Doctor name not found.');
    END IF;

    -- new ID 
    SELECT NVL(MAX(appointment_id), 0) + 1 INTO v_new_id FROM Appointment;

    INSERT INTO Appointment (appointment_id, patient_id, doctor_id, appointment_date, appointment_time, reason, status)
    VALUES (v_new_id, v_p_id, v_d_id, p_app_date, p_app_time, p_reason, 'Pending');
    
    DBMS_OUTPUT.PUT_LINE('Appointment booked for ' || p_patient_name || ' with ' || p_doctor_name);
END;
/

-- calculate the total bill 
CREATE OR REPLACE FUNCTION CalculateTotalBillAmount(p_bill_id IN NUMBER)
RETURN NUMBER
IS
    v_total NUMBER(10, 2);
BEGIN
    SELECT NVL(SUM(amount), 0) INTO v_total
    FROM Bill_Item
    WHERE bill_id = p_bill_id;

    UPDATE Bill
    SET total_amount = v_total
    WHERE bill_id = p_bill_id;

    RETURN v_total;
END;
/

DECLARE
    v_target_doctor_id NUMBER := 1; 
    
    CURSOR cur_pending_appointments IS 
        SELECT a.appointment_time, p.first_name, p.last_name, a.reason
        FROM Appointment a
        JOIN Patient p ON a.patient_id = p.patient_id
        WHERE a.doctor_id = v_target_doctor_id 
          AND TRUNC(a.appointment_date) = TRUNC(SYSDATE)
          AND a.status = 'Pending'
        ORDER BY a.appointment_time;
BEGIN
    DBMS_OUTPUT.PUT_LINE('--- PENDING APPOINTMENTS TODAY FOR DOCTOR ' || v_target_doctor_id || ' ---');
    
    FOR rec IN cur_pending_appointments LOOP
        DBMS_OUTPUT.PUT_LINE('Time: ' || rec.appointment_time || ' | Patient: ' || rec.first_name || ' ' || rec.last_name || ' | Reason: ' || rec.reason);
    END LOOP;
    
    DBMS_OUTPUT.PUT_LINE('---------------------------------------------------');
END;
/

CREATE OR REPLACE FUNCTION GetDoctorCompletedAppointments(p_doctor_id IN NUMBER)
RETURN NUMBER
IS
    v_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM Appointment
    WHERE doctor_id = p_doctor_id AND status = 'Completed';
    
    RETURN v_count;
END;
/

-- Triggers to enforce business rules

CREATE OR REPLACE TRIGGER trg_check_appointment_date
BEFORE INSERT OR UPDATE ON Appointment
FOR EACH ROW
BEGIN
    IF :NEW.appointment_date < TRUNC(SYSDATE) THEN
        RAISE_APPLICATION_ERROR(-20003, 'Cannot book an appointment in the past.');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_validate_bill_status
BEFORE UPDATE ON Bill
FOR EACH ROW
BEGIN
    IF :OLD.status = 'Paid' AND :NEW.status = 'Unpaid' THEN
        RAISE_APPLICATION_ERROR(-20004, 'A paid bill cannot be marked as unpaid.');
    END IF;
END;
/
