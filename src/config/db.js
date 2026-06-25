const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/comestibles_la_villa');
    console.log('✅ Conectado a MongoDB con éxito');
  } catch (err) {
    console.error('❌ Error de conexión:', err);
    process.exit(1);
  }
};

module.exports = connectDB;
