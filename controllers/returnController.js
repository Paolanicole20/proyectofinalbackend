const Devolucion = require('../models/Return');
const Prestamo = require('../models/Loan');
const Libro = require('../models/Book');
const Multa = require('../models/Fine');
const Reservacion = require('../models/Reservation');
require('dotenv').config();

// --- CREAR DEVOLUCIÓN ---
exports.createReturn = async (req, res) => {
    console.log("--- INICIO DE PROCESO DE DEVOLUCIÓN ---");
    try {
        const { prestamoId, fechaDevolucionReal, estadoLibro, observaciones } = req.body;
        
        // 1. Poblamos para tener acceso a los IDs de estudiante y libro
        const prestamo = await Prestamo.findById(prestamoId).populate('estudianteId').populate('libroId');
        
        if (!prestamo) {
            return res.status(404).json({ ok: false, errores: ['Préstamo no encontrado'] });
        }
        
        const fechaDevReal = new Date(fechaDevolucionReal);
        const fechaDevEsperada = new Date(prestamo.fechaDevolucionEsperada);
        fechaDevReal.setHours(0,0,0,0);
        fechaDevEsperada.setHours(0,0,0,0);

        const diffTime = fechaDevReal - fechaDevEsperada;
        const diasRetraso = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

        // 2. Crear Devolución
        const newDevolucion = new Devolucion({
            prestamoId,
            fechaDevolucionReal: fechaDevReal,
            diasRetraso,
            estadoLibro,
            observaciones
        });
        await newDevolucion.save();

        // 3. Actualizar Préstamo
        prestamo.estado = 'devuelto';
        await prestamo.save();

        // 4. Actualizar Stock del Libro (Usando $inc para mayor seguridad)
        if (prestamo.libroId) {
            await Libro.findByIdAndUpdate(prestamo.libroId._id, { $inc: { cantidadDisponible: 1 } });
        }

        // 5. Generar Multa
        let montoCalculado = 0;
        if (diasRetraso > 0) {
            montoCalculado = diasRetraso * 1.0;
            const newMulta = new Multa({
                // Usamos el encadenamiento opcional ?. por si el populate falló o el estudiante fue borrado
                estudianteId: prestamo.estudianteId?._id,
                prestamoId: prestamo._id,
                monto: montoCalculado,
                estado: 'pendiente'
            });
            await newMulta.save();
        }

        // 6. Notificar Reservaciones (Ajuste de lógica)
        if (prestamo.libroId) {
            const reservacionPendiente = await Reservacion.findOne({
                libroId: prestamo.libroId._id,
                estado: 'pendiente'
            }).sort({ fechaReservacion: 1 });

            if (reservacionPendiente) {
                const fechaVencimiento = new Date();
                fechaVencimiento.setDate(fechaVencimiento.getDate() + 3);
                
                await Reservacion.findByIdAndUpdate(reservacionPendiente._id, {
                    estado: 'disponible',
                    fechaNotificacion: new Date(),
                    fechaVencimiento: fechaVencimiento
                });
            }
        }

        const mensaje = diasRetraso > 0 
            ? `Devolución exitosa. Multa de $${montoCalculado.toFixed(2)} generada.`
            : 'Devolución registrada exitosamente';

        return res.status(201).json({ msg: mensaje });

    } catch (error) {
        console.error("❌ ERROR CRÍTICO EN BACKEND:", error.message);
        return res.status(500).json({ ok: false, error: error.message });
    }
};

// --- RESTO DE FUNCIONES ---
exports.getReturns = async (req, res) => {
    try {
        const devoluciones = await Devolucion.find()
            .populate({
                path: 'prestamoId',
                populate: [
                    { path: 'estudianteId', select: 'nombres apellidos' },
                    { path: 'libroId', select: 'titulo' }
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
                populate: ['estudianteId', 'libroId']
            });
        if (!devolucion) return res.status(404).json({ msg: 'Devolución no encontrada' });
        res.json(devolucion);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateReturn = async (req, res) => {
    try {
        const updated = await Devolucion.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteReturn = async (req, res) => {
    try {
        await Devolucion.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Registro de devolución eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
