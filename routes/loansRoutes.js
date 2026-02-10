const express = require('express');
const router = express.Router();


const loanController = require('../controllers/loanController'); 

const auth = require('../middlewares/authMiddleware');

router.get('/', auth, loanController.getLoans);
router.get('/:id', auth, loanController.getLoanById);
router.post('/', auth, loanController.createLoan);
router.put('/:id', auth, loanController.updateLoan);
router.delete('/:id', auth, loanController.deleteLoan);

module.exports = router;