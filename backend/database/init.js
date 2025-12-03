const db = require('./db');

// Initialize database - DROP existing tables and recreate fresh
const initDB = () => {
  console.log('🔄 Resetting database...');
  
  // Drop existing tables in correct order (due to foreign keys)
  db.serialize(() => {
    db.run('DROP TABLE IF EXISTS transactions', (err) => {
      if (err) console.error('Error dropping transactions:', err.message);
      else console.log('✓ Dropped transactions table');
    });
    
    db.run('DROP TABLE IF EXISTS listings', (err) => {
      if (err) console.error('Error dropping listings:', err.message);
      else console.log('✓ Dropped listings table');
    });
    
    db.run('DROP TABLE IF EXISTS users', (err) => {
      if (err) console.error('Error dropping users:', err.message);
      else console.log('✓ Dropped users table');
    });

    // Create Users table
    db.run(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        wallet_address TEXT UNIQUE NOT NULL,
        user_type TEXT NOT NULL DEFAULT 'both',
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating users table:', err.message);
      else console.log('✓ Created users table');
    });

    // Create Listings table
    db.run(`
      CREATE TABLE listings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        provider_id INTEGER NOT NULL,
        provider_wallet TEXT NOT NULL,
        energy_amount REAL NOT NULL,
        price_per_kwh REAL NOT NULL,
        total_price REAL NOT NULL,
        duration_hours INTEGER NOT NULL,
        energy_source TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL,
        FOREIGN KEY (provider_id) REFERENCES users (id)
      )
    `, (err) => {
      if (err) console.error('Error creating listings table:', err.message);
      else console.log('✓ Created listings table');
    });

    // Create Transactions table
    db.run(`
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        listing_id INTEGER NOT NULL,
        buyer_id INTEGER NOT NULL,
        buyer_wallet TEXT NOT NULL,
        provider_wallet TEXT NOT NULL,
        energy_amount REAL NOT NULL,
        price_paid REAL NOT NULL,
        tx_hash TEXT UNIQUE NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        confirmed_at DATETIME,
        FOREIGN KEY (listing_id) REFERENCES listings (id),
        FOREIGN KEY (buyer_id) REFERENCES users (id)
      )
    `, (err) => {
      if (err) console.error('Error creating transactions table:', err.message);
      else console.log('✓ Created transactions table');
    });

    // Insert the two specified users - both can buy and sell
    const users = [
      ['User One', '0xd60cff39dcd0c622fc7486cf98c49f846b485987', 'both', 'user1@energy.com'],
      ['User Two', '0x36AbCC61b58C395E1dCEDE5c199563DEe92FA860', 'both', 'user2@energy.com']
    ];

    users.forEach((user, index) => {
      db.run(
        'INSERT INTO users (name, wallet_address, user_type, email) VALUES (?, ?, ?, ?)',
        user,
        function(err) {
          if (err) console.error(`Error inserting user ${index + 1}:`, err.message);
          else console.log(`✓ Inserted user: ${user[0]} (${user[1]})`);
        }
      );
    });

    console.log('\n📋 Database initialized with 2 users who can both buy and sell!');
    console.log('   User 1: 0xd60cff39dcd0c622fc7486cf98c49f846b485987');
    console.log('   User 2: 0x36AbCC61b58C395E1dCEDE5c199563DEe92FA860\n');
  });
};

initDB();

// Close database connection after initialization
setTimeout(() => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('✅ Database connection closed');
    }
  });
}, 2000);
