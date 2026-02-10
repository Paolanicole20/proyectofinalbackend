const Loan = require('../models/Loan');
const Student = require('../models/Students'); 
const Book = require('../models/Book');
const Fine = require('../models/Fine'); 

exports.createLoan = async (req, res) => {
    try {
        const { estudianteId, libroId, fechaPrestamo, fechaDevolucionEsperada } = req.body;
        
        const student = await Student.findById(estudianteId);
        if (!student || student.estado !== 'activo') {
            return res.status(400).json({ ok: false, errores: ['Estudiante no encontrado o inactivo'] });
        }
        
        const book = await Book.findById(libroId);
        if (!book || book.cantidadDisponible <= 0) {
            return res.status(400).json({ ok: false, errores: ['Libro no disponible'] });
        }
        
        const newLoan = new Loan({
            estudianteId,
            libroId,
            fechaPrestamo: fechaPrestamo || Date.now(),
            fechaDevolucionEsperada,
            estado: 'activo'
        });
        await newLoan.save();
        
        // Descontar stock
        book.cantidadDisponible -= 1;
        await book.save();

        res.status(201).json({ msg: 'Préstamo registrado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cambiado a getLoans (plural) para coincidir con el router
exports.getLoans = async (req, res) => {
    try {
        const { estado, estudianteId, libroId } = req.query;
        let query = {};
        if (estado) query.estado = estado;
        if (estudianteId) query.estudianteId = estudianteId;
        if (libroId) query.libroId = libroId;

        const prestamos = await Loan.find(query)
            .populate('estudianteId', 'matricula nombres apellidos')
            .populate('libroId', 'isbn titulo autor')
            .sort({ fechaRegistro: -1 });
        res.json(prestamos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getLoanById = async (req, res) => {
    try {
        const prestamo = await Loan.findById(req.params.id)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate('libroId', 'isbn titulo autor editorial');
        if(!prestamo) return res.status(404).json({msg: 'Préstamo no encontrado'});
        res.json(prestamo);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateLoan = async (req, res) => {
    try {
        const updatedLoan = await Loan.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate('estudianteId', 'matricula nombres apellidos')
            .populate('libroId', 'isbn titulo autor');
        res.json(updatedLoan);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteLoan = async (req, res) => {
    try {
        const prestamo = await Loan.findById(req.params.id);
        if (!prestamo) return res.status(404).json({msg: 'No encontrado'});
        
        if (prestamo.estado === 'activo') {
            await Book.findByIdAndUpdate(prestamo.libroId, { $inc: { cantidadDisponible: 1 } });
        }
        
        await Loan.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Préstamo eliminado y stock actualizado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};