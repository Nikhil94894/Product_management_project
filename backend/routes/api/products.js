const express = require("express");
const router = express.Router();
const Product = require("../../models/Product");
const auth = require("../../middleware/auth");

router.get("/:id", auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    
    if (product.user.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ msg: "User not authorized to view this product" });
    }

    res.json(product);
  } catch (err) {
    console.error(err.message);

   
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Product not found" });
    }

    res.status(500).send("Server Error");
  }
});

// add Products

router.post("/", auth, async (req, res) => {
  const { name, description, price, category, quantity, imageUrl } = req.body;

  try {
    const newProduct = new Product({
      user: req.user.id,
      name,
      description,
      price,
      category,
      quantity,
      imageUrl,
    });

    const product = await newProduct.save();
    res.json(product);
  } catch (err) {
    console.error(err.message);

    if (err.name === "ValidationError") {
      return res
        .status(400)
        .json({ msg: "Please enter all required products fields." });
    }
    res.status(500).send("Server Error");
  }
});

//Update Product
router.put("/:id", auth, async (req, res) => {
  const { name, description, price, category, quantity, imageUrl } = req.body;

  const productFields = {
    name,
    description,
    price,
    category,
    quantity,
    imageUrl,
  };

  try {
    let product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ msg: "Product not found" });

    if (product.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: productFields },
      { new: true }
    );
    res.json(product);
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Server Error");
  }
});

//Delete
router.delete("/:id", auth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ msg: "Product not found" });

    if (product.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }
    await Product.findByIdAndDelete(req.params.id);
    res.json({ msg: "Product removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/", auth, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 6; 
  const productsPerPage = limit - 1;

  try {
    //  Count total documents for the current user
    const totalProducts = await Product.countDocuments({ user: req.user.id });
    const totalPages = Math.ceil(totalProducts / productsPerPage);

    
    const products = await Product.find({ user: req.user.id })
      .sort({ date: -1 })
      .skip((page - 1) * productsPerPage) 
      .limit(limit); 

    
    res.json({
      products: products, 
      currentPage: page,
      totalPages: totalPages,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});
module.exports = router;
