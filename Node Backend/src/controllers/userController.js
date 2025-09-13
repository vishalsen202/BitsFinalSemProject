const User = require('../models/User');
const bcrypt = require('bcrypt');
const Expense = require('../models/Expense');

const createCategoryObject = (name, isStandard = false) => ({
    name: name,
    isStandard: isStandard
});

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user.id);

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Current password is incorrect' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;

        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getAllUserCategories = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user.categories || []);
    } catch (error) {
        console.error('Error fetching user categories:', error);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.updateUserCategories = async (req, res) => {
    try {
        const { categories: updatedCategories } = req.body; 

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const existingStandardCategories = user.categories.filter(cat => cat.isStandard);
        const finalCategoriesMap = new Map();
        existingStandardCategories.forEach(cat => finalCategoriesMap.set(cat.name, createCategoryObject(cat.name, true)));
        updatedCategories.forEach(incomingCat => {
            const trimmedName = incomingCat.name.trim();
            if (trimmedName) {
                if (finalCategoriesMap.has(trimmedName)) {
                    const existingEntry = finalCategoriesMap.get(trimmedName);
                    if (!existingEntry.isStandard) {
                        finalCategoriesMap.set(trimmedName, createCategoryObject(trimmedName, false));
                    }
                } else {
                    finalCategoriesMap.set(trimmedName, createCategoryObject(trimmedName, false));
                }
            }
        });
        user.categories = Array.from(finalCategoriesMap.values());
        await user.save();
        res.json(user.categories);
    } catch (error) {
        console.error('Error updating user categories:', error);
        res.status(500).json({ error: 'Server error' });
    }
};


exports.deleteAccount = async (req, res) => {
    try {
        const userId = req.user.id;
        const { email } = req.body;

        const user = await User.findById(userId);
        if (!user || user.email !== email) return res.status(400).json({ error: 'Email verification failed' });

        await Expense.deleteMany({ user: userId });
        await User.findByIdAndDelete(userId);

        res.json({ message: 'Account deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Account deletion failed' });
    }
};