const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/categoryController'); 
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/checkRoleMiddleware');


router.get('/', auth, categoryController.getCategory);

router.get('/:id', auth, categoryController.getCategoryById);
router.post('/', auth, checkRole('ADMIN_ROLE'), categoryController.createCategory);
router.put('/:id', auth, checkRole('ADMIN_ROLE'), categoryController.updateCategory);
router.delete('/:id', auth, checkRole('ADMIN_ROLE'), categoryController.deleteCategory);

module.exports = router;