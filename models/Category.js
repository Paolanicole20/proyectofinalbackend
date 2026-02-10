const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  codigo: {
    type: String,
    required: [true, 'El código es requerido'],
    unique: true,
    uppercase: true,
    trim: true,
    
    match: [/^CAT-\d{3}$/, 'Formato de código inválido (CAT-###)']
  },
  nombre: {
    type: String,
    required: [true, 'El nombre es requerido'],
    unique: true,
    trim: true,
    minlength: [3, 'El nombre debe tener al menos 3 caracteres']
  },
  descripcion: {
    type: String,
    maxlength: [300, 'La descripción no puede exceder 300 caracteres']
  },
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});


module.exports = mongoose.model('Category', categorySchema);