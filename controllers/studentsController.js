// La ruta debe coincidir EXACTAMENTE con el nombre del archivo en la carpeta models
const Student = require('../models/Students'); // Se cambió 'Student' por 'Students'

// Crear un nuevo estudiante
exports.createStudents = async (req, res) => {
    try {
        // Creamos la instancia con los datos del body
        const newEstudiante = new Student(req.body);
        
        // Guardamos en la base de datos
        await newEstudiante.save();
        
        res.status(201).json({ 
            msg: 'Estudiante registrado exitosamente',
            estudiante: newEstudiante 
        });
    } catch (error) {
        console.error('Error al crear estudiante:', error);

        // Manejo específico para errores de duplicidad (Matrícula o Correo ya existen)
        if (error.code === 11000) {
            const campoDuplicado = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                error: `Ya existe un estudiante registrado con ese ${campoDuplicado}` 
            });
        }

        // Manejo de errores de validación de Mongoose (Ej: falta teléfono o formato inválido)
        if (error.name === 'ValidationError') {
            const mensajes = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ error: mensajes.join(', ') });
        }

        res.status(500).json({ error: error.message || 'Error interno del servidor' });
    }
};

// Obtener todos los estudiantes
exports.getStudents = async (req, res) => {
    try {
        const estudiantes = await Student.find().sort({ fechaRegistro: -1 });
        res.json(estudiantes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener estudiante por ID
exports.getStudentsById = async (req, res) => {
    try {
        const estudiante = await Student.findById(req.params.id);
        if (!estudiante) {
            return res.status(404).json({ msg: 'Estudiante no encontrado' });
        }
        res.json(estudiante);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener estudiante por Matrícula
exports.getStudentsByMatricula = async (req, res) => {
    try {
        const estudiante = await Student.findOne({ 
            matricula: req.params.matricula.toUpperCase() 
        });
        if (!estudiante) {
            return res.status(404).json({ msg: 'Estudiante no encontrado' });
        }
        res.json(estudiante);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar estudiante
exports.updateStudents = async (req, res) => {
    try {
        const updated = await Student.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );
        if (!updated) {
            return res.status(404).json({ msg: 'Estudiante no encontrado' });
        }
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar estudiante
exports.deleteStudents = async (req, res) => {
    try {
        const estudiante = await Student.findByIdAndDelete(req.params.id);
        if (!estudiante) {
            return res.status(404).json({ msg: 'Estudiante no encontrado' });
        }
        res.json({ msg: 'Estudiante eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};