const Multa = require('../models/Fine');
require('dotenv').config();

exports.getFine = async (req, res) => {
    try {
        const { estado, estudianteId } = req.query;
        let query = {};
        
        if (estado) query.estado = estado;
        if (estudianteId) query.estudianteId = estudianteId;

        const multas = await Multa.find(query)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate({
                path: 'devolucionId',
                populate: {
                    path: 'prestamoId',
                    populate: { path: 'libroId', select: 'titulo isbn' }
                }
            })
            .sort({ fechaCreacion: -1 });
        res.json(multas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getFineById = async (req, res) => {
    try {
        const multa = await Multa.findById(req.params.id)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate({
                path: 'devolucionId',
                populate: {
                    path: 'prestamoId',
                    populate: { path: 'libroId', select: 'titulo isbn autor' }
                }
            });
        if(!multa) return res.status(404).json({msg: 'Multa no encontrada'});
        res.json(multa);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.pagarFine = async (req, res) => {
    try {
        const multa = await Multa.findById(req.params.id);
        
        if (!multa) {
            return res.status(404).json({
                ok: false,
                errores: ['Multa no encontrada']
            });
        }
        
        if (multa.estado === 'pagada') {
            return res.status(400).json({
                ok: false,
                errores: ['Esta multa ya fue pagada']
            });
        }
        
        multa.estado = 'pagada';
        multa.fechaPago = req.body.fechaPago || new Date();
        await multa.save();
        
        res.json({ msg: 'Multa marcada como pagada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.condonarFine = async (req, res) => {
    try {
        const multa = await Multa.findById(req.params.id);
        
        if (!multa) {
            return res.status(404).json({
                ok: false,
                errores: ['Multa no encontrada']
            });
        }
        
        if (multa.estado !== 'pendiente') {
            return res.status(400).json({
                ok: false,
                errores: ['Solo se pueden condonar multas pendientes']
            });
        }
        
        multa.estado = 'condonada';
        await multa.save();
        
        res.json({ msg: 'Multa condonada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateFine = async (req, res) => {
    try {
        if (req.body.estado === 'pagada' && !req.body.fechaPago) {
            req.body.fechaPago = new Date();
        }
        
        const updatedMulta = await Multa.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        )
        .populate('estudianteId', 'matricula nombres apellidos')
        .populate({
            path: 'devolucionId',
            populate: {
                path: 'prestamoId',
                populate: { path: 'libroId', select: 'titulo isbn' }
            }
        });
        
        res.json(updatedMulta);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.deleteFine = async (req, res) => {
    try {
        await Multa.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Multa eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};