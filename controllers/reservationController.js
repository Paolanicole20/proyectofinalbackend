const Reservacion = require('../models/Reservation');
const Estudiante = require('../models/Students');
const Libro = require('../models/Book');
require('dotenv').config();

exports.createReservation = async (req, res) => {
    try {
        const { estudianteId, libroId, fechaReservacion } = req.body;
        
        // 1. Verificar que el estudiante existe y está activo
        const estudiante = await Estudiante.findById(estudianteId);
        if (!estudiante) {
            return res.status(404).json({
                ok: false,
                errores: ['Estudiante no encontrado']
            });
        }
        
        if (estudiante.estado !== 'activo') {
            return res.status(400).json({
                ok: false,
                errores: ['El estudiante no está activo']
            });
        }
        
        // 2. Verificar que el libro existe
        const libro = await Libro.findById(libroId);
        if (!libro) {
            return res.status(404).json({
                ok: false,
                errores: ['Libro no encontrado']
            });
        }
        
        // 3. Regla de negocio: Solo se reserva si NO hay stock
        if (libro.cantidadDisponible > 0) {
            return res.status(400).json({
                ok: false,
                errores: ['El libro tiene ejemplares disponibles. No es necesario reservarlo.']
            });
        }
        
        // 4. Evitar duplicados activos del mismo libro para el mismo estudiante
        const reservacionExistente = await Reservacion.findOne({
            estudianteId,
            libroId,
            estado: { $in: ['pendiente', 'disponible'] }
        });
        
        if (reservacionExistente) {
            return res.status(400).json({
                ok: false,
                errores: ['Ya existe una reservación activa de este libro para este estudiante']
            });
        }
        
        // 5. Crear la reservación
        const newReservacion = new Reservacion({
            estudianteId,
            libroId,
            fechaReservacion: fechaReservacion || Date.now(),
            estado: 'pendiente'
        });
        await newReservacion.save();

        res.status(201).json({ 
            msg: 'Reservación creada exitosamente. Se notificará cuando el libro esté disponible.' 
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.getReservations = async (req, res) => {
    try {
        const { estado, estudianteId, libroId } = req.query;
        let query = {};
        
        if (estado) query.estado = estado;
        if (estudianteId) query.estudianteId = estudianteId;
        if (libroId) query.libroId = libroId;

        const reservaciones = await Reservacion.find(query)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate('libroId', 'isbn titulo autor')
            .sort({ fechaCreacion: -1 });
        res.json(reservaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getReservationById = async (req, res) => {
    try {
        const reservacion = await Reservacion.findById(req.params.id)
            .populate('estudianteId', 'matricula nombres apellidos correo')
            .populate('libroId', 'isbn titulo autor editorial');
        if(!reservacion) return res.status(404).json({msg: 'Reservación no encontrada'});
        res.json(reservacion);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.cancelarReservation = async (req, res) => {
    try {
        const reservacion = await Reservacion.findById(req.params.id);
        
        if (!reservacion) {
            return res.status(404).json({
                ok: false,
                errores: ['Reservación no encontrada']
            });
        }
        
        if (['completada', 'cancelada'].includes(reservacion.estado)) {
            return res.status(400).json({
                ok: false,
                errores: [`La reservación ya está ${reservacion.estado}`]
            });
        }
        
        reservacion.estado = 'cancelada';
        await reservacion.save();
        
        res.json({ msg: 'Reservación cancelada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.completarReservation = async (req, res) => {
    try {
        const reservacion = await Reservacion.findById(req.params.id);
        
        if (!reservacion) {
            return res.status(404).json({
                ok: false,
                errores: ['Reservación no encontrada']
            });
        }
        
        // Solo se completa si el libro ya fue devuelto por otro usuario
        if (reservacion.estado !== 'disponible') {
            return res.status(400).json({
                ok: false,
                errores: ['La reservación debe estar en estado "disponible" para completarla']
            });
        }
        
        reservacion.estado = 'completada';
        await reservacion.save();
        
        res.json({ msg: 'Reservación completada. Proceda a registrar el préstamo.' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateReservation = async (req, res) => {
    try {
        const updatedReservation = await Reservacion.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        )
        .populate('estudianteId', 'matricula nombres apellidos correo')
        .populate('libroId', 'isbn titulo autor');
        
        res.json(updatedReservation);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.deleteReservation = async (req, res) => {
    try {
        await Reservacion.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Reservación eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};