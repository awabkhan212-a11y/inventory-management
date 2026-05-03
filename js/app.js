// AI Inventory Agent Logic
let inventory = JSON.parse(localStorage.getItem('agent_inventory')) || [];
let agentLogs = [];

// DOM Elements
const inventoryBody = document.getElementById('inventoryBody');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const agentLogsContainer = document.getElementById('agentLogs');
const agentSystemStatus = document.getElementById('agentSystemStatus');
const monitoredCount = document.getElementById('monitoredCount');

// Stats
const totalProductsStat = document.getElementById('totalProductsStat');
const inStockStat = document.getElementById('inStockStat');
const lowStockStat = document.getElementById('lowStockStat');

// Modals
const productModal = document.getElementById('productModal');
const editStockModal = document.getElementById('editStockModal');
const productForm = document.getElementById('productForm');
const editStockForm = document.getElementById('editStockForm');

// Initialization
function init() {
    renderInventory();
    updateStats();
    setupEventListeners();
    addLog("System initialized. Agent online.");
    startMonitoringLoop();
}

function setupEventListeners() {
    document.getElementById('openAddModalBtn').addEventListener('click', () => productModal.classList.add('active'));
    document.getElementById('closeModalBtn').addEventListener('click', () => productModal.classList.remove('active'));
    document.getElementById('cancelModalBtn').addEventListener('click', () => productModal.classList.remove('active'));
    
    document.getElementById('closeEditModalBtn').addEventListener('click', () => editStockModal.classList.remove('active'));
    document.getElementById('cancelEditModalBtn').addEventListener('click', () => editStockModal.classList.remove('active'));

    productForm.addEventListener('submit', handleAddProduct);
    editStockForm.addEventListener('submit', handleEditStock);

    searchInput.addEventListener('input', (e) => renderInventory(e.target.value));

    window.onclick = (e) => {
        if (e.target == productModal) productModal.classList.remove('active');
        if (e.target == editStockModal) editStockModal.classList.remove('active');
    };
}

// Monitoring Loop (Simulation)
function startMonitoringLoop() {
    setInterval(() => {
        agentSystemStatus.textContent = "Scanning...";
        setTimeout(() => {
            agentSystemStatus.textContent = "Monitoring";
            monitoredCount.textContent = inventory.length;
        }, 1000);
    }, 5000);
}

// Agent Decision & Insight Logic
function getAgentIntelligence(product) {
    const stock = parseInt(product.stock);
    const min = parseInt(product.minStock);
    const ratio = stock / min;

    let classification, insight, action, badgeClass, actionClass;

    if (stock === 0) {
        classification = "CRITICAL";
        insight = `Stock depleted. Immediate risk of operational failure for "${product.name}".`;
        action = "Priority Restock";
        badgeClass = "badge-danger";
        actionClass = "action-badge reorder";
    } else if (stock <= min * 0.5) {
        classification = "CRITICAL";
        insight = `Dangerously low. Current levels (${stock}) are 50% below safety threshold (${min}).`;
        action = "Emergency Order";
        badgeClass = "badge-danger";
        actionClass = "action-badge reorder";
    } else if (stock <= min) {
        classification = "WARNING";
        insight = `Threshold breach detected. Stock slightly under safety margin of ${min} units.`;
        action = "Monitor & Refill";
        badgeClass = "badge-warning";
        actionClass = "action-badge monitor";
    } else if (stock <= min * 1.5) {
        classification = "STABLE";
        insight = `Approaching threshold. Healthy for now, but monitor consumption rates.`;
        action = "Watch closely";
        badgeClass = "badge-success";
        actionClass = "action-badge monitor";
    } else {
        classification = "OPTIMAL";
        insight = `Healthy supply. Inventory levels are well within the safe operational range.`;
        action = "System Healthy";
        badgeClass = "badge-success";
        actionClass = "action-badge healthy";
    }

    return { classification, insight, action, badgeClass, actionClass };
}

// Rendering
function renderInventory(filter = '') {
    inventoryBody.innerHTML = '';
    const filtered = inventory.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
        inventoryBody.classList.add('hidden');
    } else {
        emptyState.classList.add('hidden');
        inventoryBody.classList.remove('hidden');

        filtered.forEach(p => {
            const ai = getAgentIntelligence(p);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${p.name}</strong></td>
                <td>${p.stock} <small style="color: var(--text-muted)">/ ${p.minStock}</small></td>
                <td class="insight-text">${ai.insight}</td>
                <td><span class="badge ${ai.badgeClass}">${ai.classification}</span></td>
                <td><span class="${ai.actionClass}">${ai.action}</span></td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-secondary btn-sm" onclick="openEdit('${p.id}')">Adjust</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">Remove</button>
                    </div>
                </td>
            `;
            inventoryBody.appendChild(tr);
        });
    }
}

// Log System
function addLog(msg) {
    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' });
    const log = document.createElement('div');
    log.className = 'log-entry';
    log.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-msg">${msg}</span>`;
    agentLogsContainer.prepend(log);
}

// CRUD Operations
function save() {
    localStorage.setItem('agent_inventory', JSON.stringify(inventory));
    updateStats();
    monitoredCount.textContent = inventory.length;
}

function updateStats() {
    totalProductsStat.textContent = inventory.length;
    let low = 0, healthy = 0;
    inventory.forEach(p => {
        if (parseInt(p.stock) <= parseInt(p.minStock)) low++;
        else healthy++;
    });
    lowStockStat.textContent = low;
    inStockStat.textContent = healthy;
}

function handleAddProduct(e) {
    e.preventDefault();
    const p = {
        id: Date.now().toString(),
        name: document.getElementById('productName').value,
        stock: document.getElementById('stockQty').value,
        minStock: document.getElementById('minStock').value
    };
    inventory.push(p);
    save();
    renderInventory();
    addLog(`New item added: ${p.name}. Decision: ${getAgentIntelligence(p).classification}`);
    productModal.classList.remove('active');
    productForm.reset();
}

window.deleteProduct = function(id) {
    const p = inventory.find(i => i.id === id);
    inventory = inventory.filter(i => i.id !== id);
    save();
    renderInventory();
    addLog(`Monitoring stopped for: ${p ? p.name : 'Unknown'}`);
};

window.openEdit = function(id) {
    const p = inventory.find(i => i.id === id);
    if (!p) return;
    document.getElementById('editProductId').value = p.id;
    document.getElementById('editStockQty').value = p.stock;
    editStockModal.classList.add('active');
};

function handleEditStock(e) {
    e.preventDefault();
    const id = document.getElementById('editProductId').value;
    const qty = document.getElementById('editStockQty').value;
    const idx = inventory.findIndex(i => i.id === id);
    if (idx !== -1) {
        const oldStock = inventory[idx].stock;
        inventory[idx].stock = qty;
        save();
        renderInventory();
        addLog(`Stock override for ${inventory[idx].name}: ${oldStock} -> ${qty}`);
    }
    editStockModal.classList.remove('active');
}

init();
