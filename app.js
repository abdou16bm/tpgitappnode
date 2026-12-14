
const express = require('express');
const path = require('path');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Import routes
const fournisseurRoutes = require('./fournisseur/fournisseur.routes');
const router = require('./routes');

// Register routes
app.use('/fournisseurs', fournisseurRoutes);
app.use('/', router);

// Start server
app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
