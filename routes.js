const express = require('express');
const router = express.Router();
const employees = require('./data/employees.json');
const fs = require('fs');

router.get('/',(req,res)=>{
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

router.get('/employees/list', (req, res) => {
    res.render('employees/list', {
        employees: employees
    });
});

// Display insertion form
router.get('/employees/add', (req, res) => {
    res.render('employees/add');
});

// Insert new employee
router.post('/employees/insert', (req, res) => {

    const newEmployee = {
        id: employees.length + 1,
        name: req.body.name,
        salary: Number(req.body.salary),
        poste: req.body.poste,
        departement: req.body.departement
    };

    employees.push(newEmployee);

    fs.writeFileSync(
        './data/employees.json',
        JSON.stringify(employees, null, 2)
    );

    res.redirect('/employees/list');
});


module.exports = router;
