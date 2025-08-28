const socket = io();
const API_URL = '/api/inventory';
const list = document.getElementById('inventory-list');
const form = document.getElementById('item-form');
const nameInput = document.getElementById('name');
const qtyInput = document.getElementById('quantity');
const priceInput = document.getElementById('price');

let editingItemId = null;

// Fetch and display all items
async function loadItems() {
  const res = await fetch(API_URL);
  const items = await res.json();
  renderItems(items);
}

function renderItems(items) {
  list.innerHTML = '';
  items.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${item.name} (Qty: ${item.quantity}, Price: ₹${item.price})</span>
      <div>
        <button onclick="editItem('${item._id}', '${item.name}', ${item.quantity}, ${item.price})">Edit</button>
        <button onclick="deleteItem('${item._id}')">Delete</button>
      </div>
    `;
    list.appendChild(li);
  });
}

// Add or update item
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const quantity = parseInt(qtyInput.value);
  const price = parseInt(priceInput.value);

  if (editingItemId) {
    // Update item
    await fetch(`${API_URL}/${editingItemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, quantity, price }),
    });
    editingItemId = null;
  } else {
    // Add new item
    await fetch(`${API_URL}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, quantity, price }),
    });
  }

  form.reset();
});

// Edit item
window.editItem = (id, name, quantity, price) => {
  nameInput.value = name;
  qtyInput.value = quantity;
  priceInput.value = price;
  editingItemId = id;
};

// Delete item
window.deleteItem = async (id) => {
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
};

// Socket.IO real-time updates
socket.on('inventory-updated', () => {
  loadItems();
});

// Load initial items
loadItems();
