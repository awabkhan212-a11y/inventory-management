// Data model
let inventory = JSON.parse(localStorage.getItem('inventory')) || [];

// DOM Elements
const inventoryBody = document.getElementById('inventoryBody');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');

// Stats Elements
const totalProductsStat = document.getElementById('totalProductsStat');
const inStockStat = document.getElementById('inStockStat');
const lowStockStat = document.getElementById('lowStockStat');

// Modal Elements
const productModal = document.getElementById('productModal');
const openAddModalBtn = document.getElementById('openAddModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const productForm = document.getElementById('productForm');

const editStockModal = document.getElementById('editStockModal');
const closeEditModalBtn = document.getElementById('closeEditModalBtn');
const cancelEditModalBtn = document.getElementById('cancelEditModalBtn');
const editStockForm = document.getElementById('editStockForm');

// Initialize
function init() {
    renderInventory();
    updateStats();
    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    // Add Product Modal
    openAddModalBtn.addEventListener('click', () => openModal(productModal));
    closeModalBtn.addEventListener('click', () => closeModal(productModal));
    cancelModalBtn.addEventListener('click', () => closeModal(productModal));
    
    // Edit Stock Modal
    closeEditModalBtn.addEventListener('click', () => closeModal(editStockModal));
    cancelEditModalBtn.addEventListener('click', () => closeModal(editStockModal));

    // Form Submissions
    productForm.addEventListener('submit', handleAddProduct);
    editStockForm.addEventListener('submit', handleEditStock);

    // Search
    searchInput.addEventListener('input', (e) => {
        renderInventory(e.target.value);
    });

    // Close modals on outside click
    window.addEventListener('click', (e) => {
        if (e.target === productModal) closeModal(productModal);
        if (e.target === editStockModal) closeModal(editStockModal);
    });
}

// Save to LocalStorage
function saveToLocalStorage() {
    localStorage.setItem('inventory', JSON.stringify(inventory));
    updateStats();
}

// Render Inventory Table
function renderInventory(searchQuery = '') {
    inventoryBody.innerHTML = '';
    
    const filteredInventory = inventory.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (filteredInventory.length === 0) {
        inventoryBody.classList.add('hidden');
        emptyState.classList.remove('hidden');
        if (searchQuery) {
            emptyState.querySelector('h3').textContent = 'No matching products';
            emptyState.querySelector('p').textContent = `No results found for "${searchQuery}"`;
        } else {
            emptyState.querySelector('h3').textContent = 'No products found';
            emptyState.querySelector('p').textContent = 'Add some products to get started.';
        }
    } else {
        inventoryBody.classList.remove('hidden');
        emptyState.classList.add('hidden');

        filteredInventory.forEach(product => {
            const tr = document.createElement('tr');
            
            const status = getStockStatus(product.stock, product.minStock);
            let statusHtml = `<span class="badge ${status.badgeClass}">${status.text}</span>`;
            if (status.needsReorder) {
                statusHtml += `<span class="reorder-text" onclick="openEditModal('${product.id}')">Reorder Now</span>`;
            }

            tr.innerHTML = `
                <td class="product-name-cell">${product.name}</td>
                <td><strong>${product.stock}</strong></td>
                <td>${product.minStock}</td>
                <td>${statusHtml}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-secondary btn-sm" onclick="openEditModal('${product.id}')">Edit Stock</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProduct('${product.id}')">Delete</button>
                    </div>
                </td>
            `;
            inventoryBody.appendChild(tr);
        });
    }
}

// Smart Logic System
function getStockStatus(stock, minStock) {
    stock = parseInt(stock);
    minStock = parseInt(minStock);

    if (stock <= 2 && stock <= minStock) {
        return { text: 'Critical', badgeClass: 'badge-danger', needsReorder: true };
    } else if (stock <= minStock) {
        return { text: 'Low Stock', badgeClass: 'badge-warning', needsReorder: true };
    } else {
        return { text: 'In Stock', badgeClass: 'badge-success', needsReorder: false };
    }
}

// Update Stats Dashboard
function updateStats() {
    totalProductsStat.textContent = inventory.length;
    
    let inStock = 0;
    let lowOrCritical = 0;

    inventory.forEach(product => {
        const stock = parseInt(product.stock);
        const minStock = parseInt(product.minStock);
        if (stock <= minStock) {
            lowOrCritical++;
        } else {
            inStock++;
        }
    });

    inStockStat.textContent = inStock;
    lowStockStat.textContent = lowOrCritical;
}

// Add Product
function handleAddProduct(e) {
    e.preventDefault();
    
    const newProduct = {
        id: Date.now().toString(),
        name: document.getElementById('productName').value,
        stock: parseInt(document.getElementById('stockQty').value),
        minStock: parseInt(document.getElementById('minStock').value)
    };

    inventory.push(newProduct);
    saveToLocalStorage();
    renderInventory(searchInput.value);
    
    closeModal(productModal);
    productForm.reset();
}

// Delete Product
window.deleteProduct = function(id) {
    if(confirm('Are you sure you want to delete this product?')) {
        inventory = inventory.filter(p => p.id !== id);
        saveToLocalStorage();
        renderInventory(searchInput.value);
    }
}

// Edit Stock
window.openEditModal = function(id) {
    const product = inventory.find(p => p.id === id);
    if(product) {
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editStockQty').value = product.stock;
        openModal(editStockModal);
    }
}

function handleEditStock(e) {
    e.preventDefault();
    const id = document.getElementById('editProductId').value;
    const newStock = parseInt(document.getElementById('editStockQty').value);

    const productIndex = inventory.findIndex(p => p.id === id);
    if (productIndex !== -1) {
        inventory[productIndex].stock = newStock;
        saveToLocalStorage();
        renderInventory(searchInput.value);
        closeModal(editStockModal);
    }
}

// Modal Helpers
function openModal(modal) {
    modal.classList.add('active');
}

function closeModal(modal) {
    modal.classList.remove('active');
}

// Start App
init();
