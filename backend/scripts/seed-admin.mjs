import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      process.env[match[1].trim()] = match[2].trim();
    }
  }
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is missing in backend/.env');
  process.exit(1);
}

const adminEmail = process.env.ADMIN_EMAIL || 'admin@relovo.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

await mongoose.connect(uri);

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    passwordHash: String,
    role: String,
    status: String,
    location: String,
  },
  { timestamps: true },
);

const User = mongoose.model('User', userSchema);
const existing = await User.findOne({ email: adminEmail });

if (existing) {
  existing.role = 'admin';
  existing.status = 'active';
  await existing.save();
  console.log(`Updated existing user ${adminEmail} to admin role.`);
} else {
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await User.create({
    name: 'RELOVO Admin',
    email: adminEmail,
    passwordHash,
    role: 'admin',
    status: 'active',
    location: 'HQ',
  });
  console.log(`Created admin user: ${adminEmail}`);
}

await mongoose.disconnect();
