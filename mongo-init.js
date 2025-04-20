db = db.getSiblingDB('admin');

// Try to create admin user if it doesn't exist
try {
  db.createUser({
    user: 'admin',
    pwd: 'password',
    roles: [
      { role: 'userAdminAnyDatabase', db: 'admin' },
      { role: 'readWriteAnyDatabase', db: 'admin' }
    ]
  });
} catch (err) {
  // If user already exists, authenticate as admin
  print('Admin user already exists, authenticating...');
}

db.auth('admin', 'password');

// Switch to page-bot database
db = db.getSiblingDB('page-bot');

// Create page_bot user
try {
  db.createUser({
    user: 'page_bot',
    pwd: 'password',
    roles: [
      {
        role: 'readWrite',
        db: 'page-bot'
      }
    ]
  });
  print('Successfully created page_bot user');
} catch (err) {
  print('Error creating page_bot user:', err.message);
}

print('MongoDB initialization completed');