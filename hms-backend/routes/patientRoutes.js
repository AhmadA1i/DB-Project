const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');

router.get('/', patientController.getAllPatients);
router.post('/', patientController.registerPatient);
router.delete('/:id', async (req, res) => {
    // Basic inline delete for now if not in controller
    const { id } = req.params;
    try {
        const db = require('../config/db');
        await db.query('DELETE FROM Patient WHERE patient_id = :1', [id]);
        res.status(200).json({ message: 'Patient deleted' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
