const Order = require('../models/Order');
const Product = require('../models/Product'); // OBLIGATORIO: Para buscar y restar stock

// POST: Crear pedido con validación previa de stock disponible
exports.createOrder = async (req, res) => {
  try {
    const { items, total, address } = req.body;

    // 1. VALIDACIÓN: Verificar si hay suficiente stock para cada artículo del carrito
    for (const item of items) {
      const productoBD = await Product.findById(item.product);
      
      if (!productoBD) {
        return res.status(404).json({ message: `El producto con ID ${item.product} no existe.` });
      }

      if (productoBD.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Stock insuficiente para: ${item.name || productoBD.name}. Disponibles: ${productoBD.stock}, solicitados: ${item.quantity}.` 
        });
      }
    }

    // 2. Si todo está correcto, guardamos la orden en la base de datos
    const order = new Order({ user: req.user.id, items, total, address });
    await order.save();

    // 3. DESCUENTO: Restamos las cantidades compradas directamente en MongoDB
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity } }
      );
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: 'Error al procesar el pedido', error: error.message });
  }
};

// GET: Obtener el historial de pedidos del cliente autenticado
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener tus pedidos' });
  }
};

// GET: Panel Admin - Ver todos los pedidos de la tienda con datos del usuario
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener todos los pedidos' });
  }
};

// PUT: Panel Admin - Cambiar estado del pedido (pendiente, confirmado, entregado, cancelado)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar el estado' });
  }
};
