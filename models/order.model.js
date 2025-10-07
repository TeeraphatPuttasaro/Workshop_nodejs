const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderSchema = new Schema({
   product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true},
   user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
   quantity: { type: Number, required: true },
   status: { type: String, enum: ['pending', 'completed'], default: 'pending' }
}, { timestamps: true }
)

module.exports = mongoose.model('Order', orderSchema);
