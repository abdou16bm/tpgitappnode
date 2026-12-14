const express = require('express');
const router = express.Router();
const employees = require('./data/employees.json');


router.get('/',(req,res)=>{
    res.render('index');
});


router.get('/employees/list', (req, res) => {
    res.render('employees/list', {
        employees: employees
    });
});


module.exports = router;
