const express =require('express')
const app =express();
const cors = require('cors');
app.use(cors());
const mongoose = require('mongoose');
const Product=require ('./models/product.model')
app.use(express.json());

app.get('/api/products',async(req, res) =>{
   try{
       const products=await Product.find({});
       res.status(200).json(products);
   }catch(error){
      res.status(500).json({message:error.message})
   }
});
app.get('/api/products/:id',async(req,res)=>{
    try{
       const {id} =req.params;
       const products= await Product.findById(id);
       res.status(200).json(products);
    }catch(error){
       res.status(500).json({message:error.message})
    }
})
app.post('/api/products',async(req,res)=>{
    try{
      const product =await Product.create(req.body);
      res.status(200).json(product);
    }catch(error){
      res.status(500).json({message:error.message})
    }
})

app.patch('/api/products/:id',async(req,res)=>{
   try{
      const {id} =req.params
      const product=await Product.findByIdAndUpdate(id,req.body)
      if (!product){
         res.status(400).json({message:"product not found"});
      }
      const updateProduct=await Product.findById(id)
      res.status(200).json(updateProduct)
   }catch(error){
      res.status(500).json({message:error.message})
   }
})

app.delete('/api/products/:id',async(req,res)=>{
   try{
      const {id} =req.params
      const product=await Product.findByIdAndDelete(id,req.body)
      if (!product){
         res.status(400).json({message:"product not found"});
      }
      res.status(200).json({message:"prodcut deleted"})
      
   }catch(error){
      res.status(500).json({message:error.message})
   }
})

const port =process.env.PORT || 3000


mongoose.connect("mongodb+srv://danieldzansi96_db_user:WfzXaD13ozl2e3bj@crud-backend.zspfyoq.mongodb.net/?retryWrites=true&w=majority&appName=crud-backend")
.then(()=>{
   console.log("connected to database")
   app.listen(port, ()=>console.log(`listening on port  ${port}`))
})
.catch (()=>{
   console.log("failed to connect")
})
// Moved to backend/index.js
