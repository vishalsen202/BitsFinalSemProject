const mongoose = require('mongoose');

const automaticExpenseSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    title: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    frequency: {
        type: String,
        required: true,
        enum: ['daily', 'monthly', 'quarterly', 'yearly']
    },
    startDate: {
        type: Date,
        required: true,
    }
}, { timestamps: true });

module.exports = mongoose.model('AutomaticExpense', automaticExpenseSchema);