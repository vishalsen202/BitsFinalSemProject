const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

const {
    changePassword,
    getAllUserCategories,
    updateUserCategories,
    deleteAccount
} = require('../controllers/userController');

router.put('/change-password', auth, changePassword);

router.get('/categories', auth, getAllUserCategories);
router.put('/categories', auth, updateUserCategories);

router.delete('/delete-account', auth, deleteAccount);

module.exports = router;
