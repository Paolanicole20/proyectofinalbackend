const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema({
  prestamoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Loan', 
    required: [true, 'El préstamo es requerido']
  },
  fechaDevolucionReal: {
    type: Date,
    required: [true, 'La fecha de devolución real es requerida'],
    default: Date.now
  },
  diasRetraso: {
    type: Number,
    default: 0,
    min: 0
  },
  estadoLibro: {
    type: String,
    required: [true, 'El estado del libro es requerido'],
    enum: ['excelente', 'bueno', 'regular', 'dañado']
  },
  observaciones: {
    type: String,
    maxlength: [500, 'Las observaciones no pueden exceder 500 caracteres']
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});


module.exports = mongoose.model('Return', returnSchema);