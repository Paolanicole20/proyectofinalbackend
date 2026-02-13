const Multa = require('../models/Fine');
require('dotenv').config();


// 1. CREAR UNA MULTA (Manual)

exports.createFine = async (req, res) => {
    try {
        const { estudianteId, prestamoId, monto, estado } = req.body;

        const nuevaMulta = new Multa({
            estudianteId,
            prestamoId,
            monto,
            estado: estado || 'pendiente'
        });

        await nuevaMulta.save();
        
        res.status(201).json({
            ok: true,
            msg: 'Multa creada exitosamente',
            nuevaMulta
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            msg: 'Error al crear la multa',
            error: error.message
        });
    }
};


// 2. OBTENER TODAS LAS MULTAS

exports.getFine = async (req, res) => {
    try {
        const { estado, estudianteId } = req.query;
        let query = {};
        
        if (estado) query.estado = estado;
        if (estudianteId) query.estudianteId = estudianteId;

        const multas = await Multa.find(query)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate({
                path: 'prestamoId',
                populate: { path: 'libroId', select: 'titulo isbn' }
            })
            .sort({ fechaRegistro: -1 });

        res.json(multas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// 3. OBTENER MULTA POR ID

exports.getFineById = async (req, res) => {
    try {
        const multa = await Multa.findById(req.params.id)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate({
                path: 'prestamoId',
                populate: { path: 'libroId', select: 'titulo isbn autor' }
            });

        if(!multa) return res.status(404).json({msg: 'Multa no encontrada'});
        res.json(multa);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// 4. MARCAR MULTA COMO PAGADA

exports.pagarFine = async (req, res) => {
    try {
        const multa = await Multa.findById(req.params.id);
        
        if (!multa) {
            return res.status(404).json({
                ok: false,
                errores: ['Multa no encontrada']
            });
        }
        
        if (multa.estado === 'pagado') {
            return res.status(400).json({
                ok: false,
                errores: ['Esta multa ya fue pagada']
            });
        }
        
        multa.estado = 'pagado';
        
        multa.fechaPago = new Date(); 
        await multa.save();
        
        res.json({ msg: 'Multa marcada como pagada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// 5. CONDONAR MULTA (Solo ADMIN)

exports.condonarFine = async (req, res) => {
    try {
        const multa = await Multa.findById(req.params.id);
        
        if (!multa) {
            return res.status(404).json({
                ok: false,
                errores: ['Multa no encontrada']
            });
        }
        
        // Condonar es perdonar la deuda, la marcamos como pagada con monto 0 o similar
        multa.estado = 'pagado';
        multa.monto = 0; 
        await multa.save();
        
        res.json({ msg: 'Multa condonada exitosamente (Deuda saldada en 0)' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// 6. ACTUALIZAR MULTA

exports.updateFine = async (req, res) => {
    try {
        const updatedMulta = await Multa.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        ).populate('estudianteId', 'matricula nombres apellidos');
        
        res.json(updatedMulta);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// 7. ELIMINAR MULTA

exports.deleteFine = async (req, res) => {
    try {
        await Multa.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Multa eliminada del sistema' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};