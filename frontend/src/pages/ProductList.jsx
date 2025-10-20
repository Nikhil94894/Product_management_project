
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000/api/products";
const PRODUCTS_PER_PAGE = 5; //five products

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(false);

  const fetchProducts = async (page) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${API_URL}?page=${page}&limit=${PRODUCTS_PER_PAGE + 1}`
      );

      const fetchedProducts = res.data?.products || [];

      const hasMore = fetchedProducts.length > PRODUCTS_PER_PAGE;

      setProducts(fetchedProducts.slice(0, PRODUCTS_PER_PAGE));
      setHasMorePages(hasMore);
    } catch (err) {
      console.error("Error fetching products:", err);
      alert("Failed to load products");

      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(currentPage);
  }, [currentPage]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    try {
      await axios.delete(`${API_URL}/${id}`);
    
      fetchProducts(currentPage);
    } catch (err) {
      alert(`Delete failed: ${err.response?.data?.msg || "Check console."}`);
    }
  };

  // --------- Simple navigation functions------------------------------------
  const goToNextPage = () => setCurrentPage((prev) => prev + 1);
  const goToPreviousPage = () =>
    setCurrentPage((prev) => Math.max(1, prev - 1));

  if (loading)
    return <div className="text-center mt-10 p-6">Loading products...</div>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Products</h1>
        <Link
          to="/add-product"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-150 shadow-md"
        >
          + Add New Product
        </Link>
      </div>

      {products.length === 0 && currentPage === 1 ? (
        <p className="text-center text-gray-500 mt-10">
          You have no products yet. Click 'Add New Product' to get started!
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {products.map((product) => (
              <div
                key={product._id}
                className="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-200 transition-shadow hover:shadow-2xl"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-40"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://via.placeholder.com/150?text=No+Image";
                  }}
                />
                <div className="p-4">
                  <h3 className="text-xl font-semibold mb-1 truncate">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 mb-2 font-medium">
                    ${product.price.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Stock: {product.quantity} | Category: {product.category}
                  </p>
                  <div className="flex justify-between items-center">
                    <Link
                      to={`/edit-product/${product._id}`}
                      className="text-sm bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 transition"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ------------ Pagination Controls Logic----------------------- */}
          <div className="flex justify-center items-center space-x-4 mt-6">
            <button
              onClick={goToPreviousPage}
              disabled={currentPage === 1}
              className="px-4 py-2 border rounded-lg bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              &larr; Previous
            </button>
            <span className="text-lg font-medium text-gray-700">
              Page {currentPage}
            </span>
            <button
              onClick={goToNextPage}
              disabled={!hasMorePages}
              className="px-4 py-2 border rounded-lg bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next &rarr;
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ProductList;
