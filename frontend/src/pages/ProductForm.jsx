
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api/products";

const ProductForm = () => {
  // ------------ all form inputs------------------------------
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: 0,
    category: "",
    quantity: 0,
    imageUrl: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // 2. Fetch data only if in Edit Mode
  useEffect(() => {
    if (isEditMode) {
      const fetchProduct = async () => {
        setLoading(true);
        try {
          const res = await axios.get(`${API_URL}/${id}`);
          setFormData(res.data);
        } catch (err) {
          alert("Could not load product");
          navigate("/products");
        }
        setLoading(false);
      };
      fetchProduct();
    }
  }, [id, isEditMode, navigate]);

  //  handleChange function Logic for all inputs
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditMode) {
       
        await axios.put(`${API_URL}/${id}`, formData);
        alert("Product updated successfully!");
      } else {
        //----------------Add Products----------------------
        await axios.post(API_URL, formData);
        alert("Product added successfully!");
      }
      navigate("/products");
    } catch (err) {
      console.error(err);
      alert(`Operation failed: ${err.response?.data?.msg || "Check console."}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode)
    return <div className="text-center mt-10">Loading product details...</div>;

  // Helper function for rendering  input fields
  const InputField = ({
    label,
    name,
    type = "text",
    min,
    step,
    required = true,
  }) => (
    <div className="mb-4">
      <label className="block text-gray-700 font-bold mb-2">{label}</label>
      <input
        type={type}
        name={name}
        value={formData[name] || ""}
        onChange={handleChange}
        required={required}
        min={min}
        step={step}
        className="w-full p-3 border rounded border-gray-300"
      />
    </div>
  );

  //  The main return block containing all the JSX elements
  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">
      <h2 className="text-3xl font-bold mb-6 text-center">
        {isEditMode ? "Edit Product" : "Add New Product"}
      </h2>
      <form onSubmit={handleSubmit}>
        <InputField label="Name" name="name" />

      
        <div className="mb-4">
          <label className="block text-gray-700 font-bold mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
           
            className="w-full p-3 border rounded border-gray-300"
          ></textarea>
        </div>

        <InputField
          label="Price ($)"
          name="price"
          type="number"
          min="0.01"
          step="0.01"
        />
        <InputField label="Category" name="category" />
        <InputField
          label="Quantity (Stock)"
          name="quantity"
          type="number"
          
        />
        <InputField
          label="Image URL (Optional)"
          name="imageUrl"
          required={false}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white p-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 transition duration-150"
        >
          {loading
            ? "Saving..."
            : isEditMode
            ? "Update Product"
            : "Create Product"}
        </button>
      </form>
    </div>
  );
};

export default ProductForm;
