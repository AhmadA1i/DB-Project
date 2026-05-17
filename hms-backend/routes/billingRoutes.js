const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');

router.get('/:billId/total', billingController.getTotalBill);

module.exports = router;
