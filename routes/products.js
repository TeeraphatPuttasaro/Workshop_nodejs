var express = require('express');
var router = express.Router();
var productSchema = require('../models/product.model');
var orderSchema = require('../models/order.model');
var router = express.Router();

router.get('/', async function(req, res, next) {
    try {
        let products = await productSchema.find();
        res.status(200).json({
            status: 200,
            message: 'Products fetched successfully',
            data: products
        });
    } catch (error) {
        res.status(500).json({ 
            status: 500,
            message: error.message,
            data: []});
    }
});

router.post('/', async function(req, res, next) {
    let { name, description, stock } = req.body;
    try {
        let product = new productSchema({ name, description, stock });
        await product.save();
        res.status(201).json({
            status: 201,
            message: 'Product created successfully',
            data: product});
    } catch (error) {
        res.status(500).json({
            status: 500,
            message: error.message,
            data: null});
    }
});

router.put('/:id', async function(req, res, next) {
    let { id } = req.params;
    let { name, description, stock } = req.body;

    let updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (stock !== undefined && typeof stock === 'number' && stock >= 0) {
        updateData.stock = stock;
} else if (stock !== undefined) {
    return res.status(400).json({ 
        status: 400,
        message: 'Stock must be a non-negative number.',
        data: null});

}

    if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ 
            status: 400,
            message: 'No valid fields to update.',
            data: null});

    }

    try {
        let product = await productSchema.findByIdAndUpdate(
            id,
            updateData,
            {new: true, runValidators: true}
        );

        if (!product) {
            return res.status(400).json({
                status: 400, 
                message: 'Product not found',
                data: null});
        }

        res.status(200).json({
            status: 200,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({ 
            status: 500,
            message: 'Error updating product', error: error.message,
            data: null});
    }
});

router.delete('/:id', async function(req, res, next) {
    let { id } = req.params;

    try{
        let product = await productSchema.findByIdAndDelete(id);

        if (!product){
            return res.status(400).json({ 
                status: 400,
                message: 'Product not found',
                data: null});
        }


        res.status(200).json({ 
            status: 200,
            message: 'Product deleted successfully', 
            data: product });
    } catch (error) {
        res.status(500).json({ 
            status: 500,
            message: 'Error deleting product', error: err.message,
            data: null}); 
    }

});

router.get('/:id', async function(req, res, next) {
    let { id } = req.params;

    try {
        let product = await productSchema.findById(id);

        if (!product) {
            return res.status(400).json({ 
                status: 400,
                message: 'Product not found',
                data: []});
        }

        res.status(200).json({
            status: 200,
            message: 'Product fetched successfully',
            data:product
        });
    } catch (error) {
        res.status(500).json({ 
            status: 500,
            message: 'Error fetching product', error: error.message,
            data: null});
    }
});

router.get('/:id/orders', async function(req, res, next) {
    let  productId  = req.params.id;

    try {

        const productExists = await productSchema.findById(productId);
        if (!productExists) {
            return res.status(400).json({
                status: 400,
                message: 'Product not found',
                data: []});
        }

        let orders = await orderSchema.find({ product: productId})
        .populate('user', 'username');

        if (orders.length === 0) {
            return res.status(400).json({
                status: 400,
                message: 'No orders found for this product',
                data: []
            });
        }

        res.status(200).json({
            status: 200,
            message: 'Orders for product fetched successfully',
            data:orders
        });
    } catch (error) {
        res.status(500).json({ 
            status: 500,
            message: 'Error fetching orders for product', error: error.message,
            data: null});
    }
});

router.post('/:id/orders', async function(req, res, next) {
    let  productId  = req.params.id;
    let { userId, quantity } = req.body;

    if (!quantity || quantity <= 0) {
        return res.status(400).json({ 
            status: 400,
            message: 'Quantity must be a positive number.',
            data: null
        });
}


try {
    const product = await productSchema.findById(productId);
    console.log(product);
    if (!product) {
       
        return res.status(400).json({ 
            status: 400,
            message: 'Product not found',
            data: null});
    }

    if (quantity > product.stock) {
        
        return res.status(400).json({
            status: 400,
            message: 'Order quantity exceeds product stock',
            available_stock: product.stock,
            data: null
        });
    }
    const newOrder = new orderSchema({
        product: productId,
        quantity: quantity,
        user: userId
    });
    await newOrder.save();
    product.stock -= quantity;
    await product.save();
  
    res.status(201).json({
        status: 201,
        message: 'Order created successfully and stock updated',
        data: newOrder
});
} catch (error) {
    console.error(error);
    res.status(500).json({ 
        status: 500,
        message: 'Server error during order creation', 
        error: error.message,
        data: null
    });
}  {
}
});



module.exports = router;