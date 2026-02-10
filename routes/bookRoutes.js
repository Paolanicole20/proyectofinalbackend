const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/checkRoleMiddleware');


router.get('/', auth, bookController.getBooks); 
router.get('/:id', auth, bookController.getBookById);
router.post('/', auth, checkRole('ADMIN_ROLE'), bookController.createBook);
router.put('/:id', auth, checkRole('ADMIN_ROLE'), bookController.updateBook);
router.delete('/:id', auth, checkRole('ADMIN_ROLE'), bookController.deleteBook);

module.exports = router;