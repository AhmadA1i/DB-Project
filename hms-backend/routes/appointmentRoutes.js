const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');

router.get('/', async (req, res) => {
    try {
        const db = require('../config/db');
        const result = await db.query(`
            SELECT a.*, p.first_name || ' ' || p.last_name as patient_name 
            FROM Appointment a
            LEFT JOIN Patient p ON a.patient_id = p.patient_id
            ORDER BY appointment_date DESC, appointment_time DESC
        `);
        res.status(200).json(result.rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', appointmentController.bookAppointment);

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const db = require('../config/db');
        await db.query('DELETE FROM Appointment WHERE appointment_id = :1', [id]);
        res.status(200).json({ message: 'Appointment deleted' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;