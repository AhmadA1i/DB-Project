const db = require('../config/db');

// Get all patients
exports.getAllPatients = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM Patient ORDER BY patient_id DESC');
        res.status(200).json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error while fetching patients' });
    }
};

// Add a new patient
exports.registerPatient = async (req, res) => {
    const { first_name, last_name, date_of_birth, gender, contact_number, address } = req.body;
    try {
        // Generate new ID manually since we removed sequences
        const idRes = await db.query('SELECT NVL(MAX(patient_id), 0) + 1 AS NEW_ID FROM Patient');
        const patient_id = idRes.rows[0].new_id;

        // Insert into Oracle
        await db.query(
            `INSERT INTO Patient (patient_id, first_name, last_name, date_of_birth, gender, contact_number, address) 
             VALUES (:1, :2, :3, TO_DATE(:4, 'YYYY-MM-DD'), :5, :6, :7)`,
            [patient_id, first_name, last_name, date_of_birth, gender, contact_number, address]
        );
        res.status(201).json({ message: 'Patient registered successfully', data: { patient_id, first_name, last_name } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to register patient' });
    }
};
