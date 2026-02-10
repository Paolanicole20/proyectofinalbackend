/**
 * Middleware para validar el rol del usuario
 * @param {...String} roles - Lista de roles permitidos para la ruta
 */
const checkRole = (...roles) => {
    return (req, res, next) => {
        
        if (!req.user) {
            return res.status(500).json({
                ok: false,
                msg: 'Se quiere verificar el rol sin validar el token primero'
            });
        }

       
       
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                ok: false,
                msg: `El servicio requiere uno de estos roles: [${roles}]`
            });
        }

        // 3. Si el rol es válido, continuar
        next();
    };
};

module.exports = checkRole;