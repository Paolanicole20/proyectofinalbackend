const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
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
  fechaPrestamo: {
    type: Date,
    required: [true, 'La fecha de préstamo es requerida'],
    default: Date.now
  },
  fechaDevolucionEsperada: {
    type: Date,
    required: [true, 'La fecha de devolución esperada es requerida']
  },
  estado: {
    type: String,
    enum: ['activo', 'devuelto'],
    default: 'activo'
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});


// Middleware PRE-SAVE 
loanSchema.pre('save', async function() {
  
  if (this.isNew) {
    const maxDias = 15;
    
    // Convertimos a objeto Date para asegurar que el cálculo sea correcto
    const inicio = new Date(this.fechaPrestamo);
    const fin = new Date(this.fechaDevolucionEsperada);
    
    const diffTime = Math.abs(fin - inicio);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > maxDias) {
      
      throw new Error('La fecha de devolución no puede ser mayor a 15 días');
    }
  }
  
});

module.exports = mongoose.model('Loan', loanSchema);