const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth);

router.get('/', shopController.getShops);
router.get('/:id', shopController.getShopById);
router.post('/', role('admin', 'manager'), shopController.createShop);
router.put('/:id', role('admin', 'manager'), shopController.updateShop);
router.delete('/:id', role('admin'), shopController.deleteShop);

module.exports = router;
