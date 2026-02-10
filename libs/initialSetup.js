const User = require('../models/User'); 
const bcrypt = require('bcrypt');

/**
 * Crea un usuario administrador inicial si la base de datos de usuarios está vacía.
 */
const createAdmin = async () => {
    try {
        // 1. Verificar si ya existen usuarios para evitar duplicados cada vez que se reinicie el server
        const count = await User.estimatedDocumentCount();
        
        if (count > 0) {
            console.log('✅ Base de datos de usuarios ya contiene datos.');
            return;
        }

        // 3. Crear el usuario administrador inicial
        
        const adminUser = new User({
            username: 'admin',                
            nombre: 'Administrador',
            apellido: 'Global',
            email: 'admin@biblioteca.com',
            password: 'admin123',
            role: 'ADMIN_ROLE',               
            status: 'active'
        });

        await adminUser.save();
        
        console.log(' Usuario administrador creado por defecto:');
        console.log('Email: admin@biblioteca.com');
        console.log(' Password: admin123');
        

    } catch (error) {
        console.error('❌ Error creando el usuario administrador inicial:', error);
    }
};

module.exports = { createAdmin };