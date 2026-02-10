const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  isbn: {
    type: String,
    required: [true, 'El ISBN es requerido'],
    unique: true,
    trim: true
  },
  titulo: {
    type: String,
    required: [true, 'El título es requerido'],
    trim: true,
    minlength: [3, 'El título debe tener al menos 3 caracteres']
  },
  autor: {
    type: String,
    required: [true, 'El autor es requerido'],
    trim: true
  },
  editorial: {
    type: String,
    required: [true, 'La editorial es requerida'],
    trim: true
  },
  anioPublicacion: {
    type: Number,
    required: [true, 'El año de publicación es requerido'],
    min: [1900, 'El año debe ser mayor a 1900'],
    max: [2026, 'El año no puede ser mayor a 2026']
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'La categoría es requerida']
  },
  cantidadDisponible: {
    type: Number,
    required: [true, 'La cantidad disponible es requerida'],
    min: [0, 'La cantidad no puede ser negativa'],
    default: 0
  },
  ubicacion: {
    type: String,
    required: [true, 'La ubicación es requerida'],
    trim: true
  },
  descripcion: {
    type: String,
    maxlength: [500, 'La descripción no puede exceder 500 caracteres']
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});


module.exports = mongoose.model('Book', bookSchema);