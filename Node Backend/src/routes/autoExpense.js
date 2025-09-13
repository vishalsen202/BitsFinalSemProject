const express = require('express');
const auth = require('../middleware/authMiddleware');
const { addAutoExpense, getAutoExpenses, deleteAutoExpense } = require('../controllers/autoExpenseController');
const router = express.Router();

router.post('/', auth, addAutoExpense);
router.get('/', auth, getAutoExpenses);
router.delete('/:id', auth, deleteAutoExpense);

module.exports = router;