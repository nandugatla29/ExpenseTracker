import User from "../models/User.js";
import Expense from "../models/Expense.js";
import bcrypt from "bcrypt";

// GET PROFILE
export const getProfile = async (
  req,
  res
) => {

  try {

    const userId = req.user.id;

    const user =
      await User.findById(userId)
      .select("-password");

    const expenses =
      await Expense.find({
        user: userId
      });

    const totalExpenses =
      expenses.reduce(
        (sum, exp) =>
          sum + exp.amount,
        0
      );

    res.status(200).json({
      ...user._doc,
      totalExpenses
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// CHANGE PASSWORD
export const changePassword = async (
  req,
  res
) => {

  try {

    const { newPassword } =
      req.body;

    const userId =
      req.user.id;

    const hashedPassword =
      await bcrypt.hash(
        newPassword,
        10
      );

    await User.findByIdAndUpdate(
      userId,
      {
        password:
          hashedPassword
      }
    );

    res.status(200).json({
      message:
        "Password updated successfully"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};