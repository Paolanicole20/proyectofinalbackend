const mongoose = require('mongoose');

const studentsSchema = new mongoose.Schema({
  matricula: {
    type: String,
    required: [true, 'La matrícula es requerida'],
    unique: true,
    uppercase: true,
    trim: true,
    
    match: [/^EST-\d{4}-\d{3}$/, 'Formato de matrícula inválido (EST-YYYY-###)']
  },
  nombres: {
    type: String,
    required: [true, 'Los nombres son requeridos'],
    trim: true,
    minlength: [3, 'Los nombres deben tener al menos 3 caracteres']
  },
  apellidos: {
    type: String,
    required: [true, 'Los apellidos son requeridos'],
    trim: true,
    minlength: [3, 'Los apellidos deben tener al menos 3 caracteres']
  },
  correo: {
    type: String,
    required: [true, 'El correo es requerido'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Por favor ingrese un correo válido']
  },
  telefono: {
    type: String,
    required: [true, 'El teléfono es requerido'],
    
    match: [/^\d{4}-\d{4}$/, 'Formato de teléfono inválido (####-####)']
  },
  grado: {
    type: String,
    required: [true, 'El grado es requerido'],
    enum: ['1° Grado', '2° Grado', '3° Grado', '4° Grado', '5° Grado', '6° Grado']
  },
  seccion: {
    type: String,
    required: [true, 'La sección es requerida'],
    enum: ['A', 'B', 'C']
  },
  estado: {
    type: String,
    enum: ['activo', 'inactivo'],
    default: 'activo'
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});


module.exports = mongoose.model('Student', studentsSchema);