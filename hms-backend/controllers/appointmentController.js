const db = require('../config/db');

// Book Appointment using a PL/SQL Stored Procedure
exports.bookAppointment = async (req, res) => {
    const { patient_id, doctor_id, app_date, app_time, reason } = req.body;
    try {
        // Call Oracle stored procedure
        await db.query(
            `BEGIN BookAppointment(:1, :2, TO_DATE(:3, 'YYYY-MM-DD'), :4, :5); END;`,
            [patient_id, doctor_id, app_date, app_time, reason]
        );
        res.status(200).json({ message: 'Appointment successfully booked via Stored Procedure.' });
    } catch (err) {
        console.error(err.message);
        res.status(400).json({ error: err.message }); 
    }
};
