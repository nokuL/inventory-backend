const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/search', productController.searchProducts);

router.get('/inventory/low-stock', productController.getLowStockProducts);
router.get('/category/:category', productController.getProductsByCategory);
router.get('/sku/:sku', productController.getProductBySKU);

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

router.patch('/:id/quantity', productController.updateProductQuantity);

module.exports = router;