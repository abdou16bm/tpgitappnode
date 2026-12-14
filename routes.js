const express = require('express');
const router = express.Router();


router.get('/',(req,res)=>{
    res.render('index');
});


router.get('/achat/sortie/',(req,res)=>{
    res.render('achat/sortie')
});


module.exports = router;
