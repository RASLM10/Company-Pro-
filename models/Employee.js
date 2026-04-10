const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: false },
    department: { type: String, required: true },
    position: { type: String, required: true },
    salary: { type: Number, required: true },
    joiningDate: { type: String, required: true },
    status: { type: String, required: true, default: 'active' },
    address: { type: String, required: false },
    emergencyContact: { type: String, required: false },
    bloodGroup: { type: String, required: false },
    education: { type: String, required: false }
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);
