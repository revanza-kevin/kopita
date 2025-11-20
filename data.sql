-- Buat database
CREATE DATABASE kopikita;
USE kopikita;

-- Tabel pengguna
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel menu
CREATE TABLE menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price INT NOT NULL,
    category ENUM('coffee', 'drink', 'snack') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel pesanan
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    items JSON NOT NULL,           -- [{name, price, qty}]
    total INT NOT NULL,
    status ENUM('pending', 'paid', 'processing', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_proof VARCHAR(255),
    address TEXT,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabel ulasan
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Isi data awal
INSERT INTO menu_items (name, price, category) VALUES
('Espresso', 12000, 'coffee'),
('Americano', 15000, 'coffee'),
('Cappuccino', 18000, 'coffee'),
('Latte', 20000, 'coffee'),
('Teh Tarik', 8000, 'drink'),
('Jus Jeruk', 10000, 'drink'),
('Roti Bakar', 10000, 'snack'),
('Kentang Goreng', 12000, 'snack');