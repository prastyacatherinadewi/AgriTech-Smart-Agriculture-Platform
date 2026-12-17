import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { User } from "../models/User.js";
async function run() {
  await connectDatabase();
  let name = process.env.ADMIN_NAME?.trim() || "";
  let email = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  let username = process.env.ADMIN_USERNAME?.trim().toLowerCase() || "";
  let password = process.env.ADMIN_PASSWORD?.trim() || "";
  if (!email || !username || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      name = name || (await rl.question("Admin full name: ")).trim();
      email = email || (await rl.question("Admin email: ")).trim().toLowerCase();
      username = username || (await rl.question("Admin username: ")).trim().toLowerCase();
      password = password || (await rl.question("Admin password (min 8 chars): ")).trim();
    } finally {
      rl.close();
    }
  }
  if (!name || !email || !username || password.length < 8) {
    console.error("Valid name, email, username, and password (min 8 chars) are required.");
    process.exitCode = 1;
    await disconnectDatabase();
    return;
  }
  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    console.error("A user with this email or username already exists.");
    process.exitCode = 1;
    await disconnectDatabase();
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name,
    email,
    username,
    password: passwordHash,
    role: "admin",
    region: "Kota Bandung, Jawa Barat",
    organization: "AgriTech Operations",
    isActive: true
  });
  console.log(`Admin account created successfully: ${admin.email} (${admin.username})`);
  await disconnectDatabase();
}
run().catch(async (err) => {
  console.error("Failed to provision admin:", err);
  await disconnectDatabase();
  process.exit(1);
});
