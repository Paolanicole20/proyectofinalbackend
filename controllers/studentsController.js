const Students = require('../models/Students'); 

exports.createStudents = async (req, res) => {
    try {      
        const newEstudiante = new Students(req.body);
        await newEstudiante.save();
        res.status(201).json({ msg: 'Estudiante registrado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStudents = async (req, res) => {
    try {
        const estudiantes = await Students.find().sort({ fechaRegistro: -1 });
        res.json(estudiantes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStudentsById = async (req, res) => {
    try {
        const estudiante = await Students.findById(req.params.id);
        if(!estudiante) return res.status(404).json({msg: 'Estudiante no encontrado'});
        res.json(estudiante);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getStudentsByMatricula = async (req, res) => {
    try {
        const estudiante = await Students.findOne({ 
            matricula: req.params.matricula.toUpperCase() 
        });
        if(!estudiante) return res.status(404).json({msg: 'Estudiante no encontrado'});
        res.json(estudiante);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateStudents = async (req, res) => {
    try {
        const updated = await Students.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteStudents = async (req, res) => {
    try {
        await Students.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Estudiante eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};