const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const User = require("./models/User");

dotenv.config();

const createOrUpdateManager = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "manager@apms.com";
    const password = "Manager@123";

    const hashedPassword = await bcrypt.hash(password, 10);

    const existingManager = await User.findOne({
      role: "manager",
    });

    if (existingManager) {
      existingManager.email = email;
      existingManager.password = hashedPassword;
      existingManager.name = "APMS Manager";
      existingManager.role = "manager";

      await existingManager.save();

      console.log("Manager account updated successfully");
      console.log("Email:", email);

      process.exit();
    }

    const manager = await User.create({
      name: "APMS Manager",
      email,
      password: hashedPassword,
      role: "manager",
    });

    console.log("Manager created successfully");
    console.log("Email:", manager.email);

    process.exit();
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
};

createOrUpdateManager();
