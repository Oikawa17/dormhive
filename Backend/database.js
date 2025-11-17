// backend/database.js
const knex = require('knex');

const dbConfig = {
  host: '127.0.0.1', // This is 'localhost'
  user: 'root',      // Default XAMPP user
  password: '',      // Default XAMPP password
  database: 'dormhive'
};

const knexConfig = {
  client: 'mysql2',
  connection: dbConfig,
};

// Main Knex instance
const db = knex(knexConfig);

// Function to create database and tables
async function setupDatabase() {
  let tempKnex;
  try {
    // Connect to MySQL *without* selecting a database
    tempKnex = knex({
      client: 'mysql2',
      connection: {
        host: dbConfig.host,
        user: dbConfig.user,
        password: dbConfig.password,
      },
    });

    // Create the database if it doesn't exist
    await tempKnex.raw(`CREATE DATABASE IF NOT EXISTS ??`, [dbConfig.database]);
    console.log(`Database '${dbConfig.database}' ensured.`);
  } catch (error) {
    console.error('Error creating database:', error);
  } finally {
    if (tempKnex) {
      await tempKnex.destroy();
    }
  }

  // Now, connect to the 'dormhive' database and create tables
  try {
    // Check if users table exists
    const usersTableExists = await db.schema.hasTable('users');
    if (!usersTableExists) {
      await db.schema.createTable('users', (table) => {
        table.increments('id').primary();
        table.string('email').unique().notNullable();
        table.string('password').notNullable();
        table.string('firstName').notNullable();
        table.string('lastName').notNullable();
        table.string('phone').notNullable();
        table.string('role').notNullable(); // 'tenant' or 'owner'
        table.string('otp').defaultTo('123456'); // Default OTP for prototype
        table.boolean('isVerified').defaultTo(true); // Default to true for prototype
      });
      console.log("Table 'users' created successfully.");
    }

    // Check if properties table exists
    const propertiesTableExists = await db.schema.hasTable('properties');
    if (!propertiesTableExists) {
      await db.schema.createTable('properties', (table) => {
        table.increments('id').primary();
        table.integer('ownerId').unsigned().notNullable();
        table.foreign('ownerId').references('users.id');
        table.string('propertyName').notNullable();
        table.string('address').notNullable();
        table.text('description');
        table.text('roomsAndRates'); // Storing as simple text for prototype
        table.text('amenities'); // Storing as simple text for prototype
      });
      console.log("Table 'properties' created successfully.");
    }
  } catch (error) {
    console.error('Error setting up tables:', error);
  }
}

module.exports = { knex: db, setupDatabase };
