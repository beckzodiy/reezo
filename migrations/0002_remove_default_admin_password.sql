-- The main admin's password is the ADMIN_PASSWORD secret, never a database value.
UPDATE users SET passwordHash = '', plainPassword = NULL WHERE id = 'admin-1';
