// DOM Elements
const form = document.getElementById('add-edit-form');
const listContainer = document.getElementById('list-container');
const searchInput = document.getElementById('search-input');
const itemIdInput = document.getElementById('item-id');
const itemNameInput = document.getElementById('item-name');
const itemQuantityInput = document.getElementById('item-quantity');
const itemDateInput = document.getElementById('item-date');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

// Initial load of data from LocalStorage
let shoppingList = JSON.parse(localStorage.getItem('shoppingList')) || [];

// --- Core Functions ---

// Menyimpan data otomatis ke LocalStorage
function saveList() {
    localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
}

// Menampilkan Daftar Belanja
function renderList(listToRender = shoppingList) {
    listContainer.innerHTML = ''; // Clear existing list

    if (listToRender.length === 0 && searchInput.value === '') {
        listContainer.innerHTML = '<li style="text-align: center; color: #888; padding: 10px;">Daftar belanja kosong. Silakan tambahkan barang!</li>';
        return;
    } else if (listToRender.length === 0 && searchInput.value !== '') {
        listContainer.innerHTML = '<li style="text-align: center; color: #888; padding: 10px;">Tidak ditemukan barang dengan kata kunci tersebut.</li>';
        return;
    }

    listToRender.forEach(item => {
        const li = document.createElement('li');
        li.className = `list-item ${item.isBought ? 'completed' : ''}`;
        li.setAttribute('data-id', item.id);

        li.innerHTML = `
            <div class="item-details">
                <p class="item-name">${item.name} (${item.quantity})</p>
                <p class="status">Tanggal: ${item.date} | Status: ${item.isBought ? 'Sudah Dibeli ✅' : 'Belum Dibeli ⏳'}</p>
            </div>
            <div class="actions">
                <button class="toggle-btn">
                    ${item.isBought ? 'Batal Beli' : 'Sudah Dibeli'}
                </button>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Hapus</button>
            </div>
        `;

        listContainer.appendChild(li);
    });
}

// Event Listener untuk Menambahkan / Mengedit Barang Belanja
form.addEventListener('submit', function(e) {
    e.preventDefault();

    const id = itemIdInput.value;
    const name = itemNameInput.value.trim();
    const quantity = parseInt(itemQuantityInput.value);
    const date = itemDateInput.value;

    if (!name || isNaN(quantity) || quantity <= 0 || !date) {
        alert('Semua kolom harus diisi dengan benar.');
        return;
    }

    if (id) {
        // Edit existing item
        const index = shoppingList.findIndex(item => item.id.toString() === id);
        if (index !== -1) {
            shoppingList[index].name = name;
            shoppingList[index].quantity = quantity;
            shoppingList[index].date = date;
            
            // Reset form and UI for adding
            itemIdInput.value = '';
            submitBtn.textContent = 'Tambah Barang';
            cancelBtn.style.display = 'none';
            form.reset();
        }
    } else {
        // Add new item
        const newItem = {
            id: Date.now(), // Simple unique ID
            name: name,
            quantity: quantity,
            date: date,
            isBought: false
        };
        shoppingList.push(newItem);
        form.reset(); // Clear form
    }

    saveList();
    renderList(); // Update display
});

// Event Listener untuk Edit, Hapus, dan Toggle Status
listContainer.addEventListener('click', function(e) {
    const target = e.target;
    const listItem = target.closest('.list-item');
    if (!listItem) return;
    const id = parseInt(listItem.getAttribute('data-id'));
    const index = shoppingList.findIndex(i => i.id === id);

    if (target.classList.contains('edit-btn')) {
        // Set form values to edit
        const item = shoppingList[index];
        itemIdInput.value = item.id;
        itemNameInput.value = item.name;
        itemQuantityInput.value = item.quantity;
        itemDateInput.value = item.date;
        submitBtn.textContent = 'Simpan Perubahan';
        cancelBtn.style.display = 'inline-block';
        itemNameInput.focus();
    } else if (target.classList.contains('delete-btn')) {
        // Delete item
        if (confirm(`Yakin ingin menghapus item "${shoppingList[index].name}"?`)) {
            shoppingList.splice(index, 1);
            saveList();
            renderList(); // Update display
        }
    } else if (target.classList.contains('toggle-btn')) {
        // Toggle 'isBought' status
        shoppingList[index].isBought = !shoppingList[index].isBought;
        saveList();
        renderList(); // Update display
    }
});

// Event Listener Batal Edit
cancelBtn.addEventListener('click', function() {
    itemIdInput.value = '';
    submitBtn.textContent = 'Tambah Barang';
    cancelBtn.style.display = 'none';
    form.reset();
});


// Event Listener Mencari Barang Berdasarkan Nama
searchInput.addEventListener('keyup', function() {
    const keyword = searchInput.value.toLowerCase().trim();
    if (keyword === '') {
        renderList(shoppingList);
        return;
    }

    // Filter list based on keyword
    const filteredList = shoppingList.filter(item =>
        item.name.toLowerCase().includes(keyword)
    );
    renderList(filteredList); // Display filtered list
});

// --- Initialization ---
renderList(); // Initial display when the page loads