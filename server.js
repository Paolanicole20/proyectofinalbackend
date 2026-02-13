require('dotenv').config(); 
const express = require('express');
const connectDB = require('./config/mongoConfig');
const cors = require('cors');

const app = express();
const { createAdmin } = require('./libs/initialSetup');

// 1. Conectar a la Base de Datos
connectDB();

// 2. Middlewares Globales
app.use(cors());
app.use(express.json());

// 3. Configuración Inicial (Crea el admin si no existe)
createAdmin();

// 4. Importación y uso de Rutas
app.use('/api/users', require('./routes/usersRoutes'));
app.use('/api/students', require('./routes/studentsRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes')); 
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/loans', require('./routes/loansRoutes'));
app.use('/api/returns', require('./routes/returnRoutes'));
app.use('/api/fines', require('./routes/fineRoutes'));
app.use('/api/reservations', require('./routes/reservationsRoutes'));

// 5. Endpoint de Status
app.get('/api/status', (req, res) => {
    res.json({ 
        status: 'conectado',
        project: 'Sistema de Biblioteca - Backend API',
        version: '1.0.0'
    });
});

// 6. Puerto
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor iniciado exitosamente`);
    console.log(`📡 URL: http://127.0.0.1:${PORT}`);
});