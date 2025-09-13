const express = require('express');
const router = express.Router();
const { getExpenses, addExpense, deleteExpense, updateExpense, addMultipleExpenses } = require('../controllers/expenseController');
const auth = require('../middleware/authMiddleware');

router.get('/', auth, getExpenses);
router.post('/', auth, addExpense);
router.delete('/:id', auth, deleteExpense);
router.put('/:id', auth, updateExpense);
router.post('/add-multiple', auth, addMultipleExpenses);

module.exports = router;