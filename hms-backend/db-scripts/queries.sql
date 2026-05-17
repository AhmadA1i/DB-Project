SELECT specialization, COUNT(*) as total_doctors
FROM Doctor
WHERE specialization IS NOT NULL
GROUP BY specialization
HAVING COUNT(*) > 1
ORDER BY total_doctors DESC;

SELECT a.appointment_id, p.first_name AS patient, d.first_name AS doctor, a.appointment_date
FROM Appointment a
INNER JOIN Patient p ON a.patient_id = p.patient_id
INNER JOIN Doctor d ON a.doctor_id = d.doctor_id;

SELECT p.first_name, p.last_name, b.total_amount, b.status
FROM Patient p
LEFT JOIN Bill b ON p.patient_id = b.patient_id;

SELECT a.appointment_date, d.first_name, d.specialization
FROM Appointment a
RIGHT JOIN Doctor d ON a.doctor_id = d.doctor_id;

SELECT p.first_name, a.appointment_date, a.reason
FROM Patient p
FULL OUTER JOIN Appointment a ON p.patient_id = a.patient_id;

SELECT first_name, last_name 
FROM Patient 
WHERE patient_id IN (
    SELECT patient_id FROM Bill WHERE status = 'Unpaid'
);

SELECT b1.bill_id, b1.description, b1.amount
FROM Bill_Item b1
WHERE b1.amount = (
    SELECT MAX(amount) 
    FROM Bill_Item b2 
    WHERE b2.bill_id = b1.bill_id
);

SELECT 
    COUNT(b.patient_id) AS total_patients,
    MAX(d.doc_count) AS total_doctors,
    SUM(b.total_amount) AS total_revenue,
    AVG(b.total_amount) AS average_bill,
    MIN(b.total_amount) AS lowest_bill,
    MAX(b.total_amount) AS highest_bill
FROM Bill b
CROSS JOIN (SELECT COUNT(*) AS doc_count FROM Doctor) d
WHERE b.status = 'Paid';
