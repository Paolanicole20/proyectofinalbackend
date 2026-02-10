const Category = require('../models/Category');
const Book = require('../models/Book');
require('dotenv').config();

exports.createCategory = async (req, res) => {
    try {      
        const newCategoria = new Category(req.body);
        await newCategoria.save();
        res.status(201).json({ msg: 'Categoría registrada exitosamente' });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        if (error.code === 11000) {
            return res.status(400).json({ ok: false, errores: ['El código o nombre ya existe'] });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.getCategory = async (req, res) => {
    try {
        const { codigo, nombre } = req.query;
        let query = {};
        if (codigo) query.codigo = { $regex: codigo, $options: 'i' };
        if (nombre) query.nombre = { $regex: nombre, $options: 'i' };

        const categorias = await Category.find(query).sort({ nombre: 1 });
        res.json(categorias);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const categoria = await Category.findById(req.params.id);
        if(!categoria) return res.status(404).json({msg: 'Categoría no encontrada'});
        res.json(categoria);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const updatedCategoria = await Category.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        );
        res.json(updatedCategoria);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        // Verificar si hay libros asociados
        const librosAsociados = await Book.countDocuments({ 
            categoriaId: req.params.id 
        });
        
        if (librosAsociados > 0) {
            return res.status(400).json({
                ok: false,
                errores: [`No se puede eliminar. Hay ${librosAsociados} libro(s) asociado(s)`]
            });
        }
        
        
        await Category.findByIdAndDelete(req.params.id); 
        res.json({ msg: 'Categoría eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};