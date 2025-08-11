// src/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Store, Rating } = require('./models');

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    const adminEmail = 'admin@example.com';
    const existingAdmin = await User.findOne({ where: { email: adminEmail }});
    if (!existingAdmin) {
      const admin = await User.create({
        name: 'Administrator Account UserNameFullLen',
        email: adminEmail,
        address: 'Admin Address',
        password: await bcrypt.hash('Admin@123', 10), // must follow password rules
        role: 'admin'
      });
      console.log('Admin created:', admin.email);
    } else {
      console.log('Admin already exists');
    }

    // create a store owner
    let owner = await User.findOne({ where: { email: 'owner@example.com' }});
    if (!owner) {
      owner = await User.create({
        name: 'Store Owner FullNameLongEnough20Chars',
        email: 'owner@example.com',
        address: 'Owner Address',
        password: await bcrypt.hash('Owner@123', 10),
        role: 'owner'
      });
    }

    // sample stores
    const s1 = await Store.findOrCreate({ where: { name: 'Corner Coffee Shop' }, defaults: { email: 'coffee@example.com', address: '12 Coffee St', ownerId: owner.id }});
    const s2 = await Store.findOrCreate({ where: { name: 'Fresh Grocery' }, defaults: { email: 'grocery@example.com', address: '22 Market Rd', ownerId: owner.id }});

    // sample normal user
    let user = await User.findOne({ where: { email: 'user@example.com' }});
    if (!user) {
      user = await User.create({
        name: 'Normal User FullNameMustBeMin20Chars',
        email: 'user@example.com',
        address: 'User Address',
        password: await bcrypt.hash('User@1234', 10),
        role: 'user'
      });
    }

    // sample ratings
    const store1 = s1[0];
    const store2 = s2[0];

    const r1 = await Rating.findOne({ where: { userId: user.id, storeId: store1.id }});
    if (!r1) await Rating.create({ userId: user.id, storeId: store1.id, rating: 4 });

    const r2 = await Rating.findOne({ where: { userId: user.id, storeId: store2.id }});
    if (!r2) await Rating.create({ userId: user.id, storeId: store2.id, rating: 5 });

    console.log('Seed complete. Example accounts:');
    console.log('Admin -> admin@example.com / Admin@123');
    console.log('Owner -> owner@example.com / Owner@123');
    console.log('User -> user@example.com / User@1234');

    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
