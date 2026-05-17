const db = require('../config/db');

// Get total bill amount using a PL/SQL Function
exports.getTotalBill = async (req, res) => {
    const { billId } = req.params;
    try {
        // In Oracle, functions returning a value are called using SELECT ... FROM DUAL
        const result = await db.query(
            `SELECT CalculateTotalBillAmount(:1) AS TOTAL_AMOUNT FROM DUAL`,
            [billId]
        );
        res.status(200).json({ total: result.rows[0].total_amount });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to calculate bill via Function.' });
    }
};
