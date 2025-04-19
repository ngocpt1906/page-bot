db = db.getSiblingDB('admin');

// Create admin user
db.createUser({
  user: 'admin',
  pwd: 'admin',
  roles: [
    { role: 'userAdminAnyDatabase', db: 'admin' },
    { role: 'readWriteAnyDatabase', db: 'admin' }
  ]
});

// Switch to page-bot database
db = db.getSiblingDB('page-bot');

// Create vtc_user user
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

print('MongoDB initialization completed'); 