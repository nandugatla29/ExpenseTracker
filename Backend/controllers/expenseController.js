import Expense from "../models/Expense.js";

// ADD EXPENSE
export const addExpense = async (
  req,
  res
) => {

  try {

    const {
      title,
      amount,
      category,
      description,
      expenseTime,
      expenseDate
    } = req.body;

    const userId = req.user.id;

    // Validation
    if (
      !title ||
      !amount ||
      !category ||
      !expenseTime ||
      !expenseDate
    ) {

      return res.status(400).json({
        message:
          "Please provide all required fields"
      });

    }

    // Allow only hourly intervals
    const validTimeRegex =
      /^(0?[1-9]|1[0-2]):00$/;

    if (
      !validTimeRegex.test(expenseTime)
    ) {

      return res.status(400).json({
        message:
          "Only 1-hour interval times are allowed"
      });

    }

    // Prevent duplicate entries
    const existingEntry =
      await Expense.findOne({
        user: userId,
        expenseDate,
        expenseTime
      });

    if (existingEntry) {

      return res.status(400).json({
        message:
          "Expense already added for this hour"
      });

    }

    // Create expense
    const expense =
      await Expense.create({

        user: userId,
        title,
        amount,
        category,
        description:
          description || "",

        expenseTime,
        expenseDate

      });

    res.status(201).json({
      message:
        "Expense added successfully",
      expense
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// GET USER EXPENSES
export const getUserExpenses = async (
  req,
  res
) => {

  try {

    const userId = req.user.id;

    const expenses =
      await Expense.find({
        user: userId
      }).sort({
        expenseDate: -1,
        expenseTime: -1
      });

    const totalAmount =
      expenses.reduce(
        (sum, exp) =>
          sum + exp.amount,
        0
      );

    res.status(200).json({
      message:
        "User expenses retrieved successfully",

      totalExpenses:
        expenses.length,

      totalAmount,

      expenses
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// UPDATE EXPENSE
export const updateExpense = async (
  req,
  res
) => {

  try {

    const { id } = req.params;

    const {
      title,
      amount,
      category,
      description
    } = req.body;

    const userId = req.user.id;

    const expense =
      await Expense.findById(id);

    if (!expense) {

      return res.status(404).json({
        message:
          "Expense not found"
      });

    }

    // Ownership check
    if (
      expense.user.toString() !==
      userId
    ) {

      return res.status(403).json({
        message:
          "You can only update your own expenses"
      });

    }

    if (title)
      expense.title = title;

    if (amount)
      expense.amount = amount;

    if (category)
      expense.category = category;

    if (
      description !== undefined
    ) {

      expense.description =
        description;

    }

    await expense.save();

    res.status(200).json({
      message:
        "Expense updated successfully",
      expense
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// DELETE EXPENSE
export const deleteExpense = async (
  req,
  res
) => {

  try {

    const { id } = req.params;

    const userId = req.user.id;

    const expense =
      await Expense.findById(id);

    if (!expense) {

      return res.status(404).json({
        message:
          "Expense not found"
      });

    }

    // Ownership check
    if (
      expense.user.toString() !==
      userId
    ) {

      return res.status(403).json({
        message:
          "You can only delete your own expenses"
      });

    }

    await Expense.deleteOne({
      _id: id
    });

    res.status(200).json({
      message:
        "Expense deleted successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};