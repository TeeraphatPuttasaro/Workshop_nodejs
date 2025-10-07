const mongoose = require('mongoose');
const { Schema } = mongoose;

const productSchema = new Schema({
    name: { type: String, required: true, },
    description: { type: String },
    stock: { type: Number, required: true, default: 0 },
}, { timestamps: true }
)

module.exports = mongoose.model('Product', productSchema);
