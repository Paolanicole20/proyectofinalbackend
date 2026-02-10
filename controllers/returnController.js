const Devolucion = require('../models/Return');
const Prestamo = require('../models/Loan');
const Libro = require('../models/Book');
const Multa = require('../models/Fine');
const Reservacion = require('../models/Reservation');
require('dotenv').config();

exports.createReturn = async (req, res) => {
    try {
        const { prestamoId, fechaDevolucionReal, estadoLibro, observaciones } = req.body;
        
        // 1. Verificar que el préstamo existe y está activo
        const prestamo = await Prestamo.findById(prestamoId)
            .populate('estudianteId')
            .populate('libroId');
        
        if (!prestamo) {
            return res.status(404).json({
                ok: false,
                errores: ['Préstamo no encontrado']
            });
        }
        
        if (prestamo.estado !== 'activo') {
            return res.status(400).json({
                ok: false,
                errores: ['Este préstamo ya fue devuelto']
            });
        }
        
        // 2. Calcular días de retraso
        const fechaDevReal = new Date(fechaDevolucionReal);
        const fechaDevEsperada = new Date(prestamo.fechaDevolucionEsperada);
        const diffTime = fechaDevReal - fechaDevEsperada;
        const diasRetraso = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
        
        // 3. Crear el registro de devolución
        const newDevolucion = new Devolucion({
            prestamoId,
            fechaDevolucionReal: fechaDevReal,
            diasRetraso,
            estadoLibro,
            observaciones
        });
        await newDevolucion.save();
        
        // 4. Actualizar estado del préstamo a 'devuelto'
        prestamo.estado = 'devuelto';
        await prestamo.save();
        
        // 5. Devolver el libro al inventario (+1)
        const libro = await Libro.findById(prestamo.libroId);
        libro.cantidadDisponible += 1;
        await libro.save();
        
        // 6. Si hay retraso, generar multa automáticamente ($1.00 por día)
        if (diasRetraso > 0) {
            const montoPorDia = 1.00;
            const montoTotal = diasRetraso * montoPorDia;
            
            const newMulta = new Multa({
                devolucionId: newDevolucion._id,
                estudianteId: prestamo.estudianteId._id,
                diasRetraso,
                montoPorDia,
                montoTotal,
                estado: 'pendiente'
            });
            await newMulta.save();
        }
        
        // 7. Sistema de Reservaciones: Notificar al siguiente en la fila
        const reservacionPendiente = await Reservacion.findOne({
            libroId: prestamo.libroId._id,
            estado: 'pendiente'
        }).sort({ fechaReservacion: 1 }); // Primero en llegar, primero en ser atendido
        
        if (reservacionPendiente) {
            reservacionPendiente.estado = 'disponible';
            reservacionPendiente.fechaNotificacion = new Date();
            const fechaVencimiento = new Date();
            fechaVencimiento.setDate(fechaVencimiento.getDate() + 3); // 3 días para recogerlo
            reservacionPendiente.fechaVencimiento = fechaVencimiento;
            await reservacionPendiente.save();
        }

        const mensaje = diasRetraso > 0 
            ? `Devolución registrada. Se generó una multa de $${montoTotal}.00 por ${diasRetraso} día(s) de retraso`
            : 'Devolución registrada exitosamente';

        res.status(201).json({ msg: mensaje });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.getReturns = async (req, res) => {
    try {
        const { estadoLibro } = req.query;
        let query = {};
        if (estadoLibro) query.estadoLibro = estadoLibro;

        const devoluciones = await Devolucion.find(query)
            .populate({
                path: 'prestamoId',
                populate: [
                    { path: 'estudianteId', select: 'matricula nombres apellidos' },
                    { path: 'libroId', select: 'isbn titulo autor' }
                ]
            })
            .sort({ fechaRegistro: -1 });
        res.json(devoluciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getReturnById = async (req, res) => {
    try {
        const devolucion = await Devolucion.findById(req.params.id)
            .populate({
                path: 'prestamoId',
                populate: [
                    { path: 'estudianteId', select: 'matricula nombres apellidos correo' },
                    { path: 'libroId', select: 'isbn titulo autor editorial' }
                ]
            });
        if(!devolucion) return res.status(404).json({msg: 'Devolución no encontrada'});
        res.json(devolucion);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateReturn = async (req, res) => {
    try {
        const updatedDevolucion = await Devolucion.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        ).populate({
            path: 'prestamoId',
            populate: [
                { path: 'estudianteId', select: 'matricula nombres apellidos' },
                { path: 'libroId', select: 'isbn titulo autor' }
            ]
        });
        res.json(updatedDevolucion);
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.deleteReturn = async (req, res) => {
    try {
        await Devolucion.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Devolución eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};