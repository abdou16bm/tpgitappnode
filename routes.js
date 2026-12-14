
const express = require('express');
const router = express.Router();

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

// LIST
router.get('/vacations', (req, res) => {
    const vacations = getVacations();
    const employees = getEmployees();

    res.render('employeesVacation/list', {
        vacations,
        employees
    });
});

// ADD PAGE
router.get('/vacations/add', (req, res) => {
    res.render('employeesVacation/add', {
        employees: getEmployees()
    });
});

// ADD
router.post('/vacations/add', (req, res) => {
    const vacations = getVacations();

    vacations.push({
        id: Date.now(),
        employeeId: Number(req.body.employeeId),
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        reason: req.body.reason
    });

    saveVacations(vacations);
    res.redirect('/vacations');
});

// DETAIL
router.get('/vacations/detail/:id', (req, res) => {
    const vacations = getVacations();
    const employees = getEmployees();

    const vacation = vacations.find(v => v.id == req.params.id);

    if (!vacation) {
        return res.status(404).send('Vacation not found');
    }

    const employee = employees.find(e => e.id === vacation.employeeId);

    res.render('employeesVacation/detail', {
        vacation,
        employee
    });
});

// EDIT PAGE
router.get('/vacations/edit/:id', (req, res) => {
    const vacations = getVacations();
    const employees = getEmployees();

    const vacation = vacations.find(v => v.id == req.params.id);

    if (!vacation) {
        return res.status(404).send('Vacation not found');
    }

    res.render('employeesVacation/edit', {
        vacation,
        employees
    });
});

// UPDATE
router.post('/vacations/edit/:id', (req, res) => {
    const vacations = getVacations();

    const index = vacations.findIndex(v => v.id == req.params.id);

    if (index === -1) {
        return res.status(404).send('Vacation not found');
    }

    vacations[index] = {
        ...vacations[index],
        employeeId: Number(req.body.employeeId),
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        reason: req.body.reason
    };

    saveVacations(vacations);
    res.redirect('/vacations');
});

module.exports = router;
