const express = require('express');
const router = express.Router();


router.get('/',(req,res)=>{
    res.render('index');
});
router.get('/products/products',(req,res)=>{
    res.render('./products/products');
});

module.exports = router;
