const express = require('express');
const router = express.Router();


const returnsController = require('../controllers/returnController'); 

const auth = require('../middlewares/authMiddleware');

router.get('/', auth, returnsController.getReturns);
router.get('/:id', auth, returnsController.getReturnById);
router.post('/', auth, returnsController.createReturn);
router.put('/:id', auth, returnsController.updateReturn);
router.delete('/:id', auth, returnsController.deleteReturn);

module.exports = router;