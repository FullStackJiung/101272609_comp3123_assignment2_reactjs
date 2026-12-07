const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();


const checkId = (req, res, next) => {
    const id = req.params.eid || req.query.eid;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            message: 'Invalid employee ID'
        });
    }

    next();
};


const auth = require('../middleware/auth');

const {
    searchEmployees,
    addEmployee,
    getEmployees,
    getEmployee,
    updateEmployee,
    deleteEmployee
} = require('../controllers/employeeController');

const { picture } = require('../middleware/upload');
router.get('/employees/search', auth, searchEmployees);
router.get('/employees', auth, getEmployees);
router.post('/employees', auth, picture, addEmployee);
router.get('/employees/:eid', auth, checkId, getEmployee);
router.put('/employees/:eid', auth, checkId, picture, updateEmployee);
router.delete('/employees', auth, checkId, deleteEmployee);

module.exports = router;
