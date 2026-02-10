const User = require('../models/User'); 
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');

// --- CREAR USUARIO ---
exports.createUser = async (req, res) => {
    try {
        const { nombre, apellido, email, password, role } = req.body;

        
        const newUser = new User({ 
            nombre,
            apellido,
            email, 
            role, 
            password 
        });

        await newUser.save();
        res.status(201).json({ ok: true, msg: 'Usuario registrado exitosamente' });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ ok: false, msg: 'El correo ya existe' });
        res.status(500).json({ error: error.message });
    }
};
// --- LOGIN ---
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const usuario = await User.findOne({ email });
        if (!usuario) return res.status(400).json({ ok: false, msg: 'Usuario no encontrado' });

        const validPass = await bcrypt.compare(password, usuario.password);
        if (!validPass) return res.status(400).json({ ok: false, msg: 'Contraseña incorrecta' });

        const token = jwt.sign(
            { id: usuario._id, role: usuario.role, email: usuario.email }, 
            process.env.JWT_SECRET, 
            { expiresIn: '8h' }
        );
        res.json({ ok: true, token, msg: "Bienvenido" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- OBTENER USUARIOS ---
exports.getUsers = async (req, res) => {
    try {
        const usuarios = await User.find().select('-password');
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- OBTENER POR ID ---
exports.getUserById = async (req, res) => {
    try {
        const usuario = await User.findById(req.params.id).select('-password');
        if(!usuario) return res.status(404).json({ ok: false, msg: 'No encontrado'});
        res.json(usuario);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- ACTUALIZAR ---
exports.updateUser = async (req, res) => {
    try {
        const data = req.body;
        delete data.password; 
        const updated = await User.findByIdAndUpdate(req.params.id, data, { new: true }).select('-password');
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- CAMBIAR CONTRASEÑA  ---
exports.changePasswordUser = async (req, res) => {
    try {
        const { password } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        await User.findByIdAndUpdate(req.params.id, { password: hashedPassword });
        res.json({ ok: true, msg: 'Contraseña actualizada correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- ELIMINAR ---
exports.deleteUsuario = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ ok: true, msg: 'Usuario eliminado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};