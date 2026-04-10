const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const Department = require('../models/Department');

// ================= EMPLOYEES =================

// Get all employees
router.get('/employees', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a new employee
router.post('/employees', async (req, res) => {
    try {
        const newEmp = new Employee(req.body);
        const savedEmp = await newEmp.save();
        res.status(201).json(savedEmp);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Update an employee
router.put('/employees/:id', async (req, res) => {
    try {
        const updatedEmp = await Employee.findOneAndUpdate(
            { id: req.params.id }, 
            req.body, 
            { new: true }
        );
        if (!updatedEmp) return res.status(404).json({ message: 'Employee not found' });
        res.json(updatedEmp);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete an employee
router.delete('/employees/:id', async (req, res) => {
    try {
        const deletedEmp = await Employee.findOneAndDelete({ id: req.params.id });
        if (!deletedEmp) return res.status(404).json({ message: 'Employee not found' });
        res.json({ message: 'Employee deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ================= DEPARTMENTS =================

// Get all departments
router.get('/departments', async (req, res) => {
    try {
        const departments = await Department.find();
        res.json(departments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a new department
router.post('/departments', async (req, res) => {
    try {
        const newDept = new Department(req.body);
        const savedDept = await newDept.save();
        res.status(201).json(savedDept);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Update a department
router.put('/departments/:id', async (req, res) => {
    try {
        const updatedDept = await Department.findOneAndUpdate(
            { id: req.params.id }, 
            req.body, 
            { new: true }
        );
        if (!updatedDept) return res.status(404).json({ message: 'Department not found' });
        res.json(updatedDept);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete a department
router.delete('/departments/:id', async (req, res) => {
    try {
        const deletedDept = await Department.findOneAndDelete({ id: req.params.id });
        if (!deletedDept) return res.status(404).json({ message: 'Department not found' });
        res.json({ message: 'Department deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
