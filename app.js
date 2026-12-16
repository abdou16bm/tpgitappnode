
const express = require('express');
const path = require('path');
const port = 4000;

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.static('public'));

const router = require('./routes');

app.use('/', router);

app.listen(port, () => {
    console.log('http://localhost:'+port);
});
