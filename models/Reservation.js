const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  estudianteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student', 
    required: [true, 'El estudiante es requerido']
  },
  libroId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book', 
    required: [true, 'El libro es requerido']
  },
  fechaReservacion: {
    type: Date,
    required: [true, 'La fecha de reservación es requerida'],
    default: Date.now
  },
  estado: {
    type: String,
    enum: ['pendiente', 'disponible', 'completada', 'cancelada'],
    default: 'pendiente'
  },
  fechaNotificacion: {
    type: Date
  },
  fechaVencimiento: {
    type: Date
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});


module.exports = mongoose.model('Reservation', reservationSchema);