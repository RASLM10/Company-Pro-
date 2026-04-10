const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    manager: { type: String, required: true },
    managerEmail: { type: String, required: false },
    managerPhone: { type: String, required: false },
    budget: { type: Number, required: true },
    location: { type: String, required: true },
    description: { type: String, required: false }
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
