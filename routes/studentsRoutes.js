const express = require('express');
const router = express.Router();
const studentsController = require('../controllers/studentsController');
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, studentsController.getStudents);
router.get('/:id', auth, studentsController.getStudentsById);
router.get('/matricula/:matricula', auth, studentsController.getStudentsByMatricula);
router.post('/', auth, studentsController.createStudents);
router.put('/:id', auth, studentsController.updateStudents);
router.delete('/:id', auth, studentsController.deleteStudents);

module.exports = router;