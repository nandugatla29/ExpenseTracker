import User from "../models/User.js";
import Expense from "../models/Expense.js";

// GET ALL USERS
export const getAllUsers = async (
  req,
  res
) => {

  try {

    const users =
      await User.find({
        role: "user"
      }).select("-password");

    res.status(200).json({
      message:
        "All users retrieved",
      users
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// DAILY REPORT
export const getDailyReport = async (
  req,
  res
) => {

  try {

    const { expenseDate } =
      req.query;

    const targetDate =
      expenseDate
      ? expenseDate
      : new Date()
          .toISOString()
          .split("T")[0];

    const expenses =
      await Expense.find({
        expenseDate: targetDate
      }).populate(
        "user",
        "name email"
      );

    const report = {};

    expenses.forEach(
      (expense) => {

      const userName =
        expense.user.name;

      if (!report[userName]) {

        report[userName] = {

          userId:
            expense.user._id,

          name:
            expense.user.name,

          email:
            expense.user.email,

          expenseDate:
            targetDate,

          totalExpenses: 0,

          expenses: []

        };

      }

      report[userName]
        .totalExpenses +=
          expense.amount;

      report[userName]
        .expenses.push({

        title:
          expense.title,

        amount:
          expense.amount,

        time:
          expense.expenseTime,

        category:
          expense.category

      });

    });

    res.status(200).json({

      message:
        "Daily report retrieved",

      report:
        Object.values(report)

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// MONTHLY REPORT
export const getMonthlyReport = async (
  req,
  res
) => {

  try {

    const { month, year } =
      req.query;

    const now = new Date();

    const targetMonth =
      month
      ? parseInt(month)
      : now.getMonth() + 1;

    const targetYear =
      year
      ? parseInt(year)
      : now.getFullYear();

    const expenses =
      await Expense.find()
      .populate(
        "user",
        "name email baseSalary"
      );

    const filteredExpenses =
      expenses.filter(
        (expense) => {

        const expDate =
          new Date(
            expense.expenseDate
          );

        return (
          expDate.getMonth() + 1
            === targetMonth &&

          expDate.getFullYear()
            === targetYear
        );

      });

    const report = {};

    filteredExpenses.forEach(
      (expense) => {

      const userId =
        expense.user._id.toString();

      if (!report[userId]) {

        report[userId] = {

          userId:
            expense.user._id,

          name:
            expense.user.name,

          email:
            expense.user.email,

          baseSalary:
            expense.user.baseSalary,

          monthlyExpenses: 0,

          expenseCount: 0,

          expenses: []

        };

      }

      report[userId]
        .monthlyExpenses +=
          expense.amount;

      report[userId]
        .expenseCount += 1;

      report[userId]
        .expenses.push({

        title:
          expense.title,

        amount:
          expense.amount,

        expenseDate:
          expense.expenseDate,

        category:
          expense.category

      });

    });

    const reportArray =
      Object.values(report)
      .map((user) => {

      const incentive =
        user.monthlyExpenses >
        user.baseSalary

        ? (
          user.monthlyExpenses -
          user.baseSalary
        ) / 2

        : 0;

      const finalSalary =
        user.baseSalary +
        incentive;

      return {

        ...user,

        incentive:
          incentive.toFixed(2),

        finalSalary:
          finalSalary.toFixed(2)

      };

    });

    res.status(200).json({

      message:
        "Monthly report retrieved",

      month:
        targetMonth,

      year:
        targetYear,

      report:
        reportArray

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// SALARY CALCULATION
export const getSalaryCalculation =
async (req, res) => {

  try {

    const {
      userId,
      month,
      year
    } = req.query;

    const now = new Date();

    const targetMonth =
      month
      ? parseInt(month)
      : now.getMonth() + 1;

    const targetYear =
      year
      ? parseInt(year)
      : now.getFullYear();

    const user =
      await User.findById(userId)
      .select("-password");

    if (!user) {

      return res.status(404).json({
        message:
          "User not found"
      });

    }

    const expenses =
      await Expense.find({
        user: userId
      });

    const filteredExpenses =
      expenses.filter(
        (expense) => {

        const expDate =
          new Date(
            expense.expenseDate
          );

        return (

          expDate.getMonth() + 1
            === targetMonth &&

          expDate.getFullYear()
            === targetYear

        );

      });

    const totalExpenses =
      filteredExpenses.reduce(

      (sum, exp) =>
        sum + exp.amount,

      0

    );

    const incentive =
      totalExpenses >
      user.baseSalary

      ? (
        totalExpenses -
        user.baseSalary
      ) / 2

      : 0;

    const finalSalary =
      user.baseSalary +
      incentive;

    res.status(200).json({

      message:
        "Salary calculation retrieved",

      user: {

        id: user._id,
        name: user.name,
        email: user.email

      },

      month:
        targetMonth,

      year:
        targetYear,

      salary: {

        baseSalary:
          user.baseSalary,

        totalExpenses,

        incentive:
          incentive.toFixed(2),

        finalSalary:
          finalSalary.toFixed(2)

      }

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};