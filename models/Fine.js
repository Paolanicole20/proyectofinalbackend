const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema({
    estudianteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Students', 
        required: true
    },
    prestamoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Loan',
        required: true
    },
    monto: {
        type: Number,
        required: true
    },
    estado: {
        type: String,
        enum: ['pendiente', 'pagado'],
        default: 'pendiente'
    },
    fechaRegistro: {
        type: Date,
        default: Date.now
    }
});


module.exports = mongoose.model('Fine', fineSchema);