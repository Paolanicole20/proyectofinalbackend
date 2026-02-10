const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware para validar el JSON Web Token (JWT)
 */
const auth = (req, res, next) => {
    // 1. Obtener el token del header 'Authorization'
    const authHeader = req.header('Authorization');
    
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            ok: false,
            msg: 'Acceso denegado, formato de token inválido o inexistente' 
        });
    }

    // 3. Extraer el token puro (quitando la palabra 'Bearer')
    const token = authHeader.split(' ')[1];

    try {
        // 4. Verificar el token usando la clave secreta definida en tu archivo .env
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        
        // 5. Inyectar la información del usuario en la petición (req)
        
        req.user = payload;
        
        // 6. Dar paso al siguiente middleware o controlador
        next();
    } catch (error) {
        
        const message = error.name === 'TokenExpiredError' 
            ? 'El token ha expirado' 
            : 'Token no válido';

        return res.status(401).json({ 
            ok: false, 
            msg: message 
        });
    }
};

module.exports = auth;