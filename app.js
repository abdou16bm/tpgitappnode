const express = require('express');
const app = express();
const fournisseurRoutes = require("./fournisseur/fournisseur.routes");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views','./views');
app.use(express.static('public'));
app.use(express.json());
app.use("/fournisseurs", fournisseurRoutes);
const router = require('./routes');
app.use('/', router);
app.listen(3000, () => {
    console.log('http://localhost:3000');
})
