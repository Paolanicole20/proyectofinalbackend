const express = require('express');
const router = express.Router();
const reservationsController = require('../controllers/reservationController'); 
const auth = require('../middlewares/authMiddleware');

router.get('/', auth, reservationsController.getReservations);
router.get('/:id', auth, reservationsController.getReservationById);
router.post('/', auth, reservationsController.createReservation);

router.put('/:id/cancel', auth, reservationsController.cancelarReservation);
router.put('/:id/complete', auth, reservationsController.completarReservation);

router.put('/:id', auth, reservationsController.updateReservation);
router.delete('/:id', auth, reservationsController.deleteReservation);

module.exports = router;