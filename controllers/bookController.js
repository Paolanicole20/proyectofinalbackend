const Book = require('../models/Book');
const Category = require('../models/Category'); 
require('dotenv').config();

exports.createBook = async (req, res) => {
    try {
       
        const categoria = await Category.findById(req.body.categoryId);
        if (!categoria) {
            return res.status(404).json({
                ok: false,
                errores: ['La categoría especificada no existe']
            });
        }
        
        const newBook = new Book(req.body);
        await newBook.save();

        res.status(201).json({ msg: 'Libro registrado exitosamente' });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errores = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ ok: false, errores });
        }
        if (error.code === 11000) {
            return res.status(400).json({ ok: false, errores: ['El ISBN ya está registrado'] });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.getBooks = async (req, res) => {
    try {
        const { isbn, titulo, autor, editorial, categoryId } = req.query;
        let query = {};
        
        if (isbn) query.isbn = { $regex: isbn, $options: 'i' };
        if (titulo) query.titulo = { $regex: titulo, $options: 'i' };
        if (autor) query.autor = { $regex: autor, $options: 'i' };
        if (editorial) query.editorial = { $regex: editorial, $options: 'i' };
        if (categoryId) query.categoryId = categoryId;

        
        const libros = await Book.find(query)
            .populate('categoryId', 'nombre codigo')
            .sort({ fechaRegistro: -1 });
        res.json(libros);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getBookById = async (req, res) => {
    try {
        
        const libro = await Book.findById(req.params.id)
            .populate('categoryId', 'nombre codigo descripcion');
        if(!libro) return res.status(404).json({msg: 'Libro no encontrado'});
        res.json(libro);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateBook = async (req, res) => {
    try {
        if (req.body.categoryId) {
            const categoria = await Category.findById(req.body.categoryId);
            if (!categoria) {
                return res.status(404).json({ ok: false, errores: ['La categoría no existe'] });
            }
        }
        
       
        const updatedLibro = await Book.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        ).populate('categoryId', 'nombre codigo');
        
        res.json(updatedLibro);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteBook = async (req, res) => {
    try {
        
        await Book.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Libro eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};