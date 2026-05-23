import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  title: {
    type: String,
    required: true
  },

  amount: {
    type: Number,
    required: true
  },

  category: {
    type: String,
    required: true
  },

  description: {
    type: String,
    default: ""
  },

  expenseTime: {
    type: String,
    required: true
  },

  expenseDate: {
    type: Date,
    required: true
  }

}, {
  timestamps: true
});

expenseSchema.index(
  {
    user: 1,
    expenseDate: 1,
    expenseTime: 1
  },
  {
    unique: true
  }
);

export default mongoose.model(
  "Expense",
  expenseSchema
);