// Data Menu
const menu = {
    coffee: [
        { name: "Espresso", price: 12000 },
        { name: "Americano", price: 15000 },
        { name: "Cappuccino", price: 18000 },
        { name: "Latte", price: 20000 }
    ],
    drink: [
        { name: "Teh Tarik", price: 8000 },
        { name: "Jus Jeruk", price: 10000 },
        { name: "Air Mineral", price: 3000 },
        { name: "Soda Gembira", price: 12000 }
    ],
    snack: [
        { name: "Roti Bakar", price: 10000 },
        { name: "Kentang Goreng", price: 12000 },
        { name: "Pisang Goreng", price: 8000 },
        { name: "Keripik Singkong", price: 7000 }
    ]
};

// Load data dari localStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let username = localStorage.getItem('username') || 'Pelanggan';
let totalOrders = parseInt(localStorage.getItem('totalOrders')) || 0;
let bestSeller = localStorage.getItem('bestSeller') || 'Belum Ada';

// Fungsi simpan data
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function saveFavorites() {
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function saveUsername() {
    localStorage.setItem('username', username);
}

function saveStats() {
    localStorage.setItem('totalOrders', totalOrders);
    localStorage.setItem('bestSeller', bestSeller);
}

// Fungsi untuk menghapus data login
function clearUsername() {
    localStorage.removeItem('username');
}

// Fungsi untuk memperbarui tampilan tombol login/logout
function updateLoginButtons() {
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    if (username === 'Pelanggan') {
        loginBtn.style.display = 'inline';
        logoutBtn.style.display = 'none';
    } else {
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline';
    }
}

// Fungsi untuk format harga ke Rupiah
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

// Fungsi untuk mengirim pesan ke WhatsApp
function kirimPesanKeWhatsApp(nama, alamat, catatan, total, keranjangItems) {
    // Format pesan yang akan dikirim
    let pesan = `Halo Kopi Kita!\n`;
    pesan += `Saya ${nama}, ingin memesan:\n`;
    // Tambahkan item keranjang ke pesan
    keranjangItems.forEach(item => {
        // Perbaikan: Gunakan 'name' dan 'qty' sesuai struktur objek cart
        pesan += `- ${item.name} (${item.qty}x) @ ${formatRupiah(item.price)}\n`;
    });
    pesan += `\nTotal: ${formatRupiah(total)}`;
    if (alamat) {
        pesan += `\nAlamat Pengiriman: ${alamat}`;
    }
    if (catatan && catatan.trim() !== "") {
        pesan += `\nCatatan: ${catatan}`;
    }
    pesan += `\n\nMohon segera diproses. Terima kasih!`;

    // Encode pesan agar bisa dikirim melalui URL
    const pesanTerencode = encodeURIComponent(pesan);
    // Nomor tujuan (format internasional)
    const nomorTujuan = "6281235107263";
    // Buka WhatsApp Web dengan pesan yang sudah diisi
    window.open(`https://wa.me/${nomorTujuan}?text=${pesanTerencode}`, '_blank');
}

// Event listener untuk tombol konfirmasi checkout
document.getElementById('confirm-checkout-btn').addEventListener('click', () => {
    const nama = document.getElementById('greeting').textContent.replace('Halo, ', '');
    const alamat = document.getElementById('address-input').value.trim();
    const catatan = document.getElementById('note-input').value;
    const total = parseInt(document.getElementById('total').textContent.replace(/\D/g, ''));
    // Ambil item keranjang DARI variabel cart lokal
    const keranjangItems = [...cart];

    if (keranjangItems.length === 0) {
        alert("Keranjang kamu kosong!");
        return;
    }
    if (!alamat) {
        alert("Alamat belum diisi!");
        return;
    }

    // Panggil fungsi kirim pesan DENGAN item keranjang
    kirimPesanKeWhatsApp(nama, alamat, catatan, total, keranjangItems);

    // Update statistik dan kosongkan keranjang
    totalOrders++;
    if (cart.length > 0) {
        const topItem = cart.reduce((prev, current) => (prev.price * prev.qty > current.price * current.qty) ? prev : current);
        if (topItem.name !== bestSeller) {
            bestSeller = topItem.name;
        }
    }
    saveStats();
    updateStats();

    // Tutup modal dan reset form
    document.getElementById('checkout-modal').style.display = 'none';
    document.getElementById('address-input').value = '';
    document.getElementById('note-input').value = '';
    clearCart(); // Kosongkan keranjang setelah checkout
});

// Fungsi notifikasi
function showNotification(message) {
    const notif = document.getElementById('notification');
    notif.textContent = message;
    notif.classList.add('show');
    setTimeout(() => {
        notif.classList.remove('show');
    }, 2000);
}

// Fungsi suara kopi
function playCoffeeSound() {
    const audio = document.getElementById('coffee-sound');
    audio.currentTime = 0;
    audio.play().catch(e => console.log("Audio tidak bisa diputar:", e));
}

// Render menu
function renderMenu() {
    const coffeeList = document.getElementById('coffee-list');
    const drinkList = document.getElementById('drink-list');
    const snackList = document.getElementById('snack-list');

    [menu.coffee, menu.drink, menu.snack].forEach((items, index) => {
        const list = [coffeeList, drinkList, snackList][index];
        list.innerHTML = '';
        items.forEach(item => {
            const isFav = favorites.some(f => f.name === item.name);
            const favIcon = isFav ? '⭐' : '☆';
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="item-name">${item.name}</span>
                <span class="item-price">Rp ${item.price}</span>
                <div class="item-controls">
                    <input type="number" min="1" value="1" class="qty-input">
                    <button onclick="addToCart('${item.name}', ${item.price})">Tambah</button>
                    <button class="fav-btn" onclick="toggleFavorite('${item.name}', ${item.price})">${favIcon}</button>
                </div>
            `;
            list.appendChild(li);
        });
    });
}

// Toggle favorit
function toggleFavorite(name, price) {
    const index = favorites.findIndex(f => f.name === name);
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('Dihapus dari favorit');
    } else {
        favorites.push({ name, price });
        showNotification('Ditambahkan ke favorit');
    }
    saveFavorites();
    renderMenu();
}

// Tambah ke keranjang
function addToCart(name, price) {
    const item = cart.find(i => i.name === name);
    const qtyInput = event.target.previousElementSibling;
    const qty = parseInt(qtyInput.value) || 1;

    if (item) {
        item.qty += qty;
    } else {
        cart.push({ name, price, qty });
    }
    saveCart();
    updateCart();
    showNotification('✔️ ' + name + ' ditambahkan!');
    playCoffeeSound();
}

// Hapus dari keranjang
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCart();
}

// Kosongkan keranjang
function clearCart() {
    cart = [];
    saveCart();
    updateCart();
}

// Update tampilan keranjang
function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const totalElement = document.getElementById('total');
    const discountElement = document.getElementById('discount-info');

    let total = 0;
    cartItems.innerHTML = '';
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        total += itemTotal;
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.name} x <span class="item-qty">${item.qty}</span></span>
            <span>Rp ${itemTotal}</span>
            <button onclick="removeFromCart(${index})">Hapus</button>
        `;
        cartItems.appendChild(li);
    });

    // Diskon
    let discount = 0;
    if (total > 100000) {
        discount = total * 0.1;
        discountElement.textContent = `✨ Diskon 10%: -Rp ${Math.round(discount).toLocaleString()}`;
    } else {
        discountElement.textContent = '';
    }

    const finalTotal = total - discount;
    totalElement.textContent = `Rp ${finalTotal.toLocaleString()}`;
}

// Update statistik
function updateStats() {
    document.getElementById('total-orders').textContent = totalOrders;
    document.getElementById('best-seller').textContent = bestSeller;
}

// Pembayaran
document.getElementById('pay-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }
    const nama = document.getElementById('greeting').textContent.replace('Halo, ', '');
    const total = parseInt(document.getElementById('total').textContent.replace(/\D/g, ''));
    // Kirim pesan ke WhatsApp DENGAN item keranjang
    kirimPesanKeWhatsApp(nama, "", "", total, cart); // Kirim variabel cart lokal

    // Update statistik dan kosongkan keranjang
    totalOrders++;
    if (cart.length > 0) {
        const topItem = cart.reduce((prev, current) => (prev.price * prev.qty > current.price * current.qty) ? prev : current);
        if (topItem.name !== bestSeller) {
            bestSeller = topItem.name;
        }
    }
    saveStats();
    updateStats();
    clearCart(); // Kosongkan keranjang setelah pembayaran
});

// Checkout
document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Keranjang kosong!");
        return;
    }
    document.getElementById('checkout-modal').style.display = 'flex';
});

// Cetak struk
document.getElementById('print-receipt-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Keranjang kosong!");
        return;
    }
    let receipt = `=== STRUK PEMBAYARAN ===\n`;
    receipt += `Nama: ${username}\n`;
    cart.forEach(item => {
        receipt += `${item.name} x ${item.qty} = Rp ${(item.price * item.qty).toLocaleString()}\n`;
    });
    receipt += `\nTotal: Rp ${document.getElementById('total').textContent}\n`;
    receipt += `\nTerima kasih sudah ngopi di Kopi Kita! ☕`;
    alert(receipt);
});

// Filter menu
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const category = btn.getAttribute('data-category');
        document.querySelectorAll('.menu-category').forEach(cat => {
            cat.style.display = category === 'all' || cat.getAttribute('data-category') === category ? 'block' : 'none';
        });
    });
});

// Modal login
const loginModal = document.getElementById('login-modal');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn'); // Ambil tombol logout
const closeBtn = document.querySelector('.close');
const saveLoginBtn = document.getElementById('save-login-btn');

// Event listener untuk tombol login
loginBtn.onclick = () => loginModal.style.display = 'flex';

// Event listener untuk tombol logout
logoutBtn.onclick = () => {
    if (confirm("Yakin ingin logout?")) { // Konfirmasi logout
        username = 'Pelanggan'; // Reset variabel username
        clearUsername(); // Hapus dari localStorage
        document.getElementById('greeting').textContent = `Halo, ${username}!`; // Perbarui tampilan
        updateLoginButtons(); // Sembunyikan tombol logout, tampilkan login
    }
};

closeBtn.onclick = () => loginModal.style.display = 'none';
window.onclick = (e) => {
    if (e.target === loginModal) loginModal.style.display = 'none';
};
saveLoginBtn.onclick = () => {
    const input = document.getElementById('username-input');
    if (input.value.trim() !== '') {
        username = input.value.trim();
        saveUsername();
        document.getElementById('greeting').textContent = `Halo, ${username}!`;
        loginModal.style.display = 'none';
        input.value = '';
        updateLoginButtons(); // Sembunyikan tombol login, tampilkan logout
    } else {
        alert("Nama tidak boleh kosong!");
    }
};

// Modal checkout
document.querySelector('.close-checkout').onclick = () => document.getElementById('checkout-modal').style.display = 'none';

// Dark mode
const toggleTheme = document.getElementById('toggle-theme');
const body = document.body;
toggleTheme.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    const isDark = body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    toggleTheme.textContent = isDark ? '☀️ Mode Terang' : '🌙 Mode Gelap';
});
if (localStorage.getItem('darkMode') === 'true') {
    body.classList.add('dark-mode');
    toggleTheme.textContent = '☀️ Mode Terang';
}

// Favorit
document.getElementById('show-favorites-btn').onclick = () => {
    if (favorites.length === 0) {
        alert("Tidak ada favorit.");
        return;
    }
    let favList = "⭐ Favorit Kamu:\n";
    favorites.forEach(f => {
        favList += `• ${f.name} - Rp ${f.price.toLocaleString()}\n`;
    });
    alert(favList);
};

// Rekomendasi AI
document.getElementById('ai-suggest-btn').onclick = () => {
    if (cart.length === 0) {
        alert("Tambahkan item dulu baru dapat rekomendasi!");
        return;
    }
    const suggestions = [
        "Coba tambahkan kentang goreng, biar makin nikmat!",
        "Minum kopi enak, paling pas pakai snack!",
        "Kamu cocok coba Latte, sedap banget!"
    ];
    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
    alert("🤖 Rekomendasi AI:\n" + suggestion);
};

// Init
document.getElementById('greeting').textContent = `Halo, ${username}!`;
updateLoginButtons(); // Panggil fungsi untuk mengatur tampilan tombol login/logout
renderMenu();
updateCart();
updateStats();

// Tampilkan kategori pertama
document.querySelector('.menu-category[data-category="coffee"]').style.display = 'block';
document.querySelector('.filter-btn[data-category="coffee"]').classList.add('active');

// Canvas untuk QRIS (jika tidak digunakan di HTML, bisa dihapus)
// const canvas = document.createElement('canvas');
// canvas.id = 'qris-canvas';
// canvas.width = 200;
// canvas.height = 200;
// document.getElementById('qr-modal').appendChild(canvas);