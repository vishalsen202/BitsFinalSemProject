const AutomaticExpense = require('../models/AutoExpense');

exports.addAutoExpense = async (req, res) => {
    try {
        const { title, category, amount, frequency, startDate } = req.body;
        const newAutoExpense = new AutomaticExpense({
            user: req.user.id,
            title,
            category,
            amount,
            frequency,
            startDate
        });
        await newAutoExpense.save();
        res.status(201).json(newAutoExpense);
    } catch (error) {
        console.error('Error adding automatic expense:', error);
        res.status(500).json({ error: 'Failed to add automatic expense' });
    }
};

exports.getAutoExpenses = async (req, res) => {
    try {
        const autoExpenses = await AutomaticExpense.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(autoExpenses);
    } catch (error) {
        console.error('Error fetching automatic expenses:', error);
        res.status(500).json({ error: 'Failed to fetch automatic expenses' });
    }
};

exports.deleteAutoExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedExpense = await AutomaticExpense.findByIdAndDelete(id);
        if (!deletedExpense) {
            return res.status(404).json({ error: 'Automatic expense not found' });
        }
        res.status(200).json({ message: 'Automatic expense deleted successfully' });
    } catch (error) {
        console.error('Error deleting automatic expense:', error);
        res.status(500).json({ error: 'Failed to delete automatic expense' });
    }
};