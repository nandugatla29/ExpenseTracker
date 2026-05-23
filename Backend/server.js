import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

import authRoutes from "./routes/auth.js";
import expenseRoutes from "./routes/expenses.js";
import adminRoutes from "./routes/admin.js";
import userRoutes from "./routes/users.js";

import User from "./models/User.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);

const createDefaultAdmin = async () => {
  const adminName = process.env.ADMIN_NAME || "Admin";
  const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";

  if (!adminEmail || !adminPassword) {
    console.warn("Admin credentials missing");
    return;
  }

  const existingAdmin = await User.findOne({
    email: adminEmail
  });

  if (existingAdmin) {

    if (existingAdmin.role !== "admin") {
      existingAdmin.role = "admin";
      await existingAdmin.save();

      console.log(`Updated user to admin: ${adminEmail}`);
    } else {
      console.log(`Admin already exists`);
    }

    return;
  }

  const hashedPassword = await bcrypt.hash(
    adminPassword,
    10
  );

  await User.create({
    name: adminName,
    email: adminEmail,
    password: hashedPassword,
    role: "admin"
  });

  console.log(`Default admin created`);
};

mongoose.connect(process.env.Mongo_URL)
.then(async () => {

  console.log("MongoDB Connected");

  await createDefaultAdmin();

})
.catch((err) => {

  console.log("MongoDB Error:", err);

});

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});