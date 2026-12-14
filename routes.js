
const express = require('express');
const router = express.Router();
const employees = require('./data/employees.json');
const fs = require('fs');
const path = require('path');

const employeesPath = path.join(__dirname, 'data', 'employees.json');
const vacationPath = path.join(__dirname, 'data', 'employeesVacation.json');

function getEmployees() {
    return JSON.parse(fs.readFileSync(employeesPath, 'utf8'));
}

function getVacations() {
    return JSON.parse(fs.readFileSync(vacationPath, 'utf8'));
}

function saveVacations(data) {
    fs.writeFileSync(vacationPath, JSON.stringify(data, null, 2));
}

// HOME
router.get('/', (req, res) => {
    res.render('index');
});
router.get('/clientadd',(req,res)=>{
    res.render('./client/clientadd');
});

router.get('/clientedit',(req,res)=>{
    res.render('./client/clientedit');
});

router.get('/clientlist',(req,res)=>{
    res.render('./client/clientlist');
});

router.get('/achat/sortie/',(req,res)=>{
    res.render('achat/sortie')
});


module.exports = router;
