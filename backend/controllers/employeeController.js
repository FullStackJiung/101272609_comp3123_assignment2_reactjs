const Employee = require('../models/Employee');
const { savePicture, removePicture } = require('../middleware/upload');

function employeeData(body) {
    const data = {};
    for (const key of ['first_name','last_name','email','position','department','date_of_joining']) {
        if (typeof body[key] !== 'string' || !body[key].trim()) return null;
        data[key] = body[key].trim();
    }
    data.salary = Number(body.salary);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || !Number.isFinite(data.salary) || data.salary <= 0 || isNaN(Date.parse(data.date_of_joining))) return null;
    return data;
}
async function addEmployee(req, res, next) {
    let photo;
    try {
        const data = employeeData(req.body || {});
        if (!data) return res.status(400).json({ message: 'Invalid employee information' });
        photo = savePicture(req.file);
        const employee = await Employee.create({ ...data, user: req.userId, profile_picture: photo });
        res.status(201).json({ message: 'Employee created successfully', employee });
    } catch (err) { removePicture(photo); next(err); }
}
async function getEmployees(req, res, next) {
    try { res.json(await Employee.find({ user: req.userId })); } catch (err) { next(err); }
}
async function searchEmployees(req, res, next) {
    try {
        const filter = { user: req.userId };
        for (const key of ['department', 'position']) {
            const value = req.query[key];
            if (value === undefined) continue;
            if (typeof value !== 'string' || !value.trim() || value.length > 100) return res.status(400).json({ message: 'Invalid search text' });
            filter[key] = { $regex: value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
        }
        if (!filter.department && !filter.position) return res.status(400).json({ message: 'Enter department or position' });
        res.json(await Employee.find(filter));
    } catch (err) { next(err); }
}
async function getEmployee(req, res, next) {
    try {
        const employee = await Employee.findOne({ _id: req.params.eid, user: req.userId });
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.json(employee);
    } catch (err) { next(err); }
}
async function updateEmployee(req, res, next) {
    let photo;
    try {
        const employee = await Employee.findOne({ _id: req.params.eid, user: req.userId });
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        const data = employeeData(req.body || {});
        if (!data) return res.status(400).json({ message: 'Invalid employee information' });
        const old = employee.profile_picture;
        photo = savePicture(req.file);
        Object.assign(employee, data);
        if (photo) employee.profile_picture = photo;
        await employee.save();
        if (photo) removePicture(old);
        res.json(employee);
    } catch (err) { removePicture(photo); next(err); }
}
async function deleteEmployee(req, res, next) {
    try {
        const employee = await Employee.findOneAndDelete({ _id: req.query.eid, user: req.userId });
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        removePicture(employee.profile_picture);
        res.status(204).send();
    } catch (err) { next(err); }
}
module.exports = { addEmployee, getEmployees, searchEmployees, getEmployee, updateEmployee, deleteEmployee };
