const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all doctors
router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM Doctor ORDER BY last_name ASC');
        res.status(200).json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
