
import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = () => {
  const { isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const authLinks = (
    <div className="flex space-x-4">
      <Link to="/products" className="hover:text-gray-300">
        My Products
      </Link>
      <Link to="/add-product" className="hover:text-gray-300">
        Add Product
      </Link>
      <button onClick={handleLogout} className="hover:text-gray-300">
        Logout
      </button>
    </div>
  );

  // --------If not authenticated Navbar should not be display .------------------
  if (!isAuthenticated) return null;

  return (
    <nav className="bg-gray-800 p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center text-white">
        <Link to="/products" className="text-white text-2xl font-bold">
          Product Manager
        </Link>
        {/* Responsive Links */}
        <div className="hidden md:flex space-x-4">{authLinks}</div>
        {/*  mobile display */}
        <div className="md:hidden">{authLinks}</div>
      </div>
    </nav>
  );
};

export default Navbar;
