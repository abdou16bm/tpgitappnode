
const express = require('express');
const path = require('path');

const app = express();

<<<<<<< HEAD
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
=======
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.static('public'));

const router = require('./routes');

app.use('/', router);

app.listen(3000, () => {
    console.log('http://localhost:3000');
>>>>>>> 73132ba75b5886fd7ff6090f567c1cedffbebd85
});
