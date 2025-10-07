var express = require('express');
var router = express.Router();
var orderSchema = require('../models/order.model');

router.get('/', async function(req, res, next) {

    try {
        let orders = await orderSchema.find({})
                                      

        if (orders.length === 0) {
            return res.status(400).json({
                status: 400,
                message: 'No orders found',
                data: orders
            });
        }

        res.status(200).json({
            status: 200,
            message: 'Orders fetched successfully',
            data: orders
        });
    } catch (error) {
        res.status(500).json({ 
            status: 500,
            message: 'Error fetching all orders', error: error.message,
            data: null});
    }
});

module.exports = router;