const Expense = require("../models/Expense");

// Get all expenses for the logged-in user
exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Add a new expense
exports.addExpense = async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    const normalizedDate = new Date(new Date(date).toISOString().split("T")[0]);

    const expense = new Expense({
      user: req.user.id,
      title,
      amount,
      category,
      date: normalizedDate,
    });

    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ error: "Failed to add expense" });
  }
};

// Delete an expense by ID
exports.deleteExpense = async (req, res) => {
  try {
    const result = await Expense.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ error: "Expense not found" });
    res.json({ message: "Expense deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
};

// Update an expense by ID
exports.updateExpense = async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const normalizedDate = new Date(new Date(date).toISOString().split("T")[0]);
    expense.title = title;
    expense.amount = amount;
    expense.category = category;
    expense.date = normalizedDate;

    await expense.save();
    res.json(expense);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Failed to update expense" });
  }
};

exports.addMultipleExpenses = async (req, res) => {
  try {
    const { expenses } = req.body;
    const userId = req.user.id;
    const newExpenses = [];
    const today = new Date();

    for (const expense of expenses) {
      const { title, amount, category, frequency, startDate } = expense; 
      let currentDate = new Date(startDate); 

      while (currentDate <= today) {
        newExpenses.push({
          user: userId,
          title,
          amount,
          category,
          date: new Date(currentDate), 
        });

        if (frequency === "daily") {
          currentDate.setDate(currentDate.getDate() + 1);
        } else if (frequency === "monthly") {
          currentDate.setMonth(currentDate.getMonth() + 1);
        } else if (frequency === "quarterly") {
          currentDate.setMonth(currentDate.getMonth() + 3);
        } else if (frequency === "yearly") {
          currentDate.setFullYear(currentDate.getFullYear() + 1);
        }
      }
    }

    if (newExpenses.length > 0) {
      await Expense.insertMany(newExpenses);
    }
    res.status(201).json({ message: "Automatic expenses added successfully" });
  } catch (error) {
    console.error("Error adding automatic expenses:", error);
    res.status(500).json({ error: "Failed to add automatic expenses" });
  }
};
