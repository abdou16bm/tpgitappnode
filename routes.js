const express = require('express');
const router = express.Router();


router.get('/',(req,res)=>{
    res.render('index');
});
router.get('/clientadd',(req,res)=>{
    res.render('./client/clientadd');
});

router.get('/clientlist',(req,res)=>{
    res.render('./client/clientlist');
});

module.exports = router;
