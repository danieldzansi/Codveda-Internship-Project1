// index.js (frontend)
// Base API URL (adjust if deployed)
const API_BASE = "https://codveda-internship-project1.onrender.com/api/products";

// Switch sections
window.showSection = function(section) {
  document.getElementById('dashboard-section').style.display = section === 'dashboard' ? '' : 'none';
  document.getElementById('add-section').style.display = section === 'add' ? '' : 'none';
  document.getElementById('products-section').style.display = section === 'products' ? '' : 'none';
  document.getElementById('search-section').style.display = section === 'search' ? '' : 'none';

  if (section === 'products') loadProducts();
  if (section === 'add') loadProductsAddSection();
  if (section === 'search') clearSearchTable();
  if (section === 'dashboard') loadDashboardStats();
};

// Utility functions
function showError(message) {
  alert(`Error: ${message}`);
}

function showSuccess(message) {
  alert(`Success: ${message}`);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function clearSearchTable() {
  const tbody = document.querySelector('#search-table tbody');
  if (tbody) tbody.innerHTML = '';
}

// Render table
function renderTable(products, selector) {
  const tbody = document.querySelector(selector);
  if (!tbody) return;

  tbody.innerHTML = '';

  if (!products || products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#666;padding:2rem;">No products found</td></tr>';
    return;
  }

  products.forEach(p => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.price ? p.price.toString() : '')}</td>
      <td>${escapeHtml(p.quantity ? p.quantity.toString() : '')}</td>
      <td>${escapeHtml(p._id)}</td>
      <td>
        <button onclick="updateProduct('${p._id}')" class="btn-update">Update</button>
        <button onclick="deleteProduct('${p._id}')" class="btn-delete">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Dashboard stats
function updateDashboardStats(products) {
  const totalProducts = document.getElementById('total-products');
  if (totalProducts) {
    totalProducts.textContent = products ? products.length : 0;
  }
}

// Load products
window.loadProducts = async function() {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    renderTable(data, '#products-table tbody');
    updateDashboardStats(data);
  } catch (error) {
    console.error(error);
    showError('Error loading products.');
  }
};

// Load products for Add Section (reuse same list)
window.loadProductsAddSection = async function() {
  await loadProducts();
};

// Add product
window.bindProductForm = function() {
  const form = document.getElementById('product-form');
  if (form) {
    form.onsubmit = async function(e) {
      e.preventDefault();
      await addProduct();
    };
  }
};

async function addProduct() {
  try {
    const name = document.getElementById('name').value.trim();
    const price = document.getElementById('price').value.trim();
    const quantity = document.getElementById('quantity').value.trim();
    const image = document.getElementById('image').value.trim();

    if (!name || !price) {
      showError('Name and price are required');
      return;
    }

    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price, quantity, image })
    });

    if (!res.ok) throw new Error("Failed to add product");

    document.getElementById('product-form').reset();
    showSuccess('Product added successfully!');
    loadProducts();
    showSection('products');
  } catch (error) {
    console.error(error);
    showError(error.message);
  }
}

// Search product by ID
window.searchProduct = async function() {
  try {
    const id = document.getElementById('searchId').value.trim();
    if (!id) {
      showError('Please enter a product ID');
      return;
    }

    const res = await fetch(`${API_BASE}/${id}`);
    if (res.status === 404) {
      showError('No product found');
      clearSearchTable();
      return;
    }

    const data = await res.json();
    renderTable([data], '#search-table tbody');
  } catch (error) {
    console.error(error);
    showError('Error searching product.');
  }
};

// Update product
window.updateProduct = async function(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}`);
    if (res.status === 404) {
      showError('Product not found');
      return;
    }
    const product = await res.json();

    const newName = prompt('Enter new name:', product.name);
    if (newName === null) return;
    const newPrice = prompt('Enter new price:', product.price);
    if (newPrice === null) return;
    const newDescription = prompt('Enter new description:', product.description);
    if (newDescription === null) return;

    const updated = { name: newName, price: newPrice, description: newDescription };

    const updateRes = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated)
    });

    if (!updateRes.ok) throw new Error("Failed to update product");

    showSuccess('Product updated successfully!');
    loadProducts();
  } catch (error) {
    console.error(error);
    showError(error.message);
  }
};

// Delete product
window.deleteProduct = async function(id) {
  try {
    if (!confirm('Are you sure you want to delete this product?')) return;

    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete product");

    showSuccess('Product deleted successfully!');
    loadProducts();
  } catch (error) {
    console.error(error);
    showError(error.message);
  }
};

// Load dashboard stats
window.loadDashboardStats = async function() {
  try {
    const res = await fetch(API_BASE);
    const data = await res.json();
    updateDashboardStats(data);
  } catch (error) {
    console.error(error);
  }
};

// Initial load
document.addEventListener('DOMContentLoaded', () => {
  showSection('dashboard');
  window.bindProductForm();
});
