const express = require('express');
const router = express.Router();
const finesController = require('../controllers/fineController');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/checkRoleMiddleware');

router.post('/', auth, finesController.createFine);
router.get('/', auth, finesController.getFine); 
router.get('/:id', auth, finesController.getFineById);
router.put('/:id/pay', auth, finesController.pagarFine); 
router.put('/:id/waive', auth, checkRole(['ADMIN_ROLE']), finesController.condonarFine); // Antes decia waiveFine


router.put('/:id', auth, checkRole(['ADMIN_ROLE']), finesController.updateFine);
router.delete('/:id', auth, checkRole(['ADMIN_ROLE']), finesController.deleteFine);

module.exports = router;