const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const apiRoutes = require('./routes/api');
const Employee = require('./models/Employee');
const Department = require('./models/Department');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '')));

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/company_pro').then(async () => {
    console.log('MongoDB connected successfully');
    await seedDatabase();
}).catch((err) => {
    console.error('MongoDB connection error:', err);
});

// Seed Initial Data
async function seedDatabase() {
    try {
        const empCount = await Employee.countDocuments();
        const deptCount = await Department.countDocuments();

        if (deptCount === 0) {
            await Department.insertMany([
                { id: 'DEPT001', name: 'Engineering', manager: 'John Doe', managerEmail: 'john.doe@company.com', managerPhone: '+91 9876543210', budget: 5000000, location: 'Building A, Floor 3', description: 'Software development' },
                { id: 'DEPT002', name: 'Marketing', manager: 'Jane Smith', managerEmail: 'jane.smith@company.com', managerPhone: '+91 9876543220', budget: 3000000, location: 'Building B, Floor 2', description: 'Brand management' },
                { id: 'DEPT003', name: 'Sales', manager: 'Mike Johnson', managerEmail: 'mike.johnson@company.com', managerPhone: '+91 9876543230', budget: 2500000, location: 'Building A, Floor 1', description: 'Sales operations' },
                { id: 'DEPT004', name: 'HR', manager: 'Sarah Williams', managerEmail: 'sarah.williams@company.com', managerPhone: '+91 9876543240', budget: 1500000, location: 'Building B, Floor 1', description: 'Human resources' },
                { id: 'DEPT005', name: 'Finance', manager: 'Robert Brown', managerEmail: 'robert.brown@company.com', managerPhone: '+91 9876543250', budget: 2000000, location: 'Building A, Floor 2', description: 'Financial planning' }
            ]);
            console.log('Inserted default departments');
        }

        if (empCount === 0) {
            await Employee.insertMany([
                { id: 'EMP001', name: 'John Doe', email: 'john.doe@company.com', phone: '+91 9876543210', department: 'Engineering', position: 'Senior Developer', salary: 85000, joiningDate: '2022-01-15', status: 'active', address: '123 Main Street', bloodGroup: 'O+', education: 'B.Tech' },
                { id: 'EMP002', name: 'Jane Smith', email: 'jane.smith@company.com', phone: '+91 9876543220', department: 'Marketing', position: 'Marketing Manager', salary: 75000, joiningDate: '2022-03-20', status: 'active', address: '456 Park Avenue', bloodGroup: 'A+', education: 'MBA' },
                { id: 'EMP003', name: 'Mike Johnson', email: 'mike.johnson@company.com', phone: '+91 9876543230', department: 'Sales', position: 'Sales Executive', salary: 65000, joiningDate: '2022-05-10', status: 'active', address: '789 Lake View', bloodGroup: 'B+', education: 'BBA' },
                { id: 'EMP004', name: 'Sarah Williams', email: 'sarah.williams@company.com', phone: '+91 9876543240', department: 'HR', position: 'HR Specialist', salary: 60000, joiningDate: '2022-07-01', status: 'active', address: '321 Garden Road', bloodGroup: 'AB+', education: 'MBA HR' },
                { id: 'EMP005', name: 'Robert Brown', email: 'robert.brown@company.com', phone: '+91 9876543250', department: 'Finance', position: 'Accountant', salary: 70000, joiningDate: '2021-12-15', status: 'on-leave', address: '654 Hill Station', bloodGroup: 'O-', education: 'B.Com, CA' }
            ]);
            console.log('Inserted default employees');
        }
    } catch (err) {
        console.error('Seed error:', err);
    }
}

app.use('/api', apiRoutes);

app.use((req, res, next) => {
    if (req.url.startsWith('/api')) {
        return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
