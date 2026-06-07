// Usage: node seed-admin.js <email> [password]
// If user with that email already exists, they will be promoted to admin.
// If not, a new admin user will be created with the given password.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const [email, password] = process.argv.slice(2);

if (!email) {
  console.error('Usage: node seed-admin.js <email> [password]');
  process.exit(1);
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  let user = await User.findOne({ email });

  if (user) {
    user.isAdmin = true;
    await user.save();
    console.log(`✓ ${email} promoted to admin`);
  } else {
    if (!password) {
      console.error('User not found. Provide a password to create them: node seed-admin.js <email> <password>');
      process.exit(1);
    }
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name: 'Admin', email, password: hashed, isAdmin: true });
    console.log(`✓ Admin user created: ${email}`);
  }

  await mongoose.connection.close();
}

run().catch((err) => { console.error(err); process.exit(1); });
