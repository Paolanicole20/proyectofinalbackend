
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        
        const conn = await mongoose.connect(process.env.DATABASE_URL); 
        
        console.log(`✅ MongoDB Conectado Exitosamente: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;