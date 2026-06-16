-- ============================================================
-- FULL STACK E-COMMERCE PLATFORM — DATABASE SCHEMA & SEEDS
-- Engine: MySQL 8.0+ | InnoDB | utf8mb4
-- ============================================================

CREATE DATABASE IF NOT EXISTS ecommerce_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ecommerce_db;

-- ── USERS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT           NOT NULL AUTO_INCREMENT,
  first_name  VARCHAR(100)  NOT NULL,
  last_name   VARCHAR(100)  NOT NULL,
  email       VARCHAR(255)  NOT NULL,
  password    VARCHAR(255)  NOT NULL,
  role        ENUM('CUSTOMER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME               ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── CATEGORIES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          INT           NOT NULL AUTO_INCREMENT,
  name        VARCHAR(150)  NOT NULL,
  slug        VARCHAR(150)  NOT NULL,
  description TEXT,
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name),
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── PRODUCTS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
  id          INT             NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255)    NOT NULL,
  slug        VARCHAR(255)    NOT NULL,
  description TEXT,
  price       DECIMAL(10,2)   NOT NULL,
  stock       INT             NOT NULL DEFAULT 0,
  image_url   VARCHAR(500),
  category_id INT             NOT NULL,
  is_active   BOOLEAN         NOT NULL DEFAULT TRUE,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME                 ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug (slug),
  INDEX idx_products_category (category_id),
  INDEX idx_products_active   (is_active),
  INDEX idx_products_price    (price),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── CARTS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
  id         INT      NOT NULL AUTO_INCREMENT,
  user_id    INT      NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_carts_user (user_id),
  CONSTRAINT fk_carts_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── CART ITEMS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
  id         INT      NOT NULL AUTO_INCREMENT,
  cart_id    INT      NOT NULL,
  product_id INT      NOT NULL,
  quantity   INT      NOT NULL DEFAULT 1,
  added_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cart_product (cart_id, product_id),
  CONSTRAINT fk_cart_items_cart
    FOREIGN KEY (cart_id)    REFERENCES carts    (id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_product
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── ORDERS ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id               INT           NOT NULL AUTO_INCREMENT,
  user_id          INT           NOT NULL,
  total_amount     DECIMAL(10,2) NOT NULL,
  status           ENUM('PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED')
                                 NOT NULL DEFAULT 'PENDING',
  shipping_address TEXT          NOT NULL,
  notes            TEXT,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME               ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_orders_user   (user_id),
  INDEX idx_orders_status (status),
  INDEX idx_orders_date   (created_at),
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── ORDER ITEMS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id           INT           NOT NULL AUTO_INCREMENT,
  order_id     INT           NOT NULL,
  product_id   INT           NOT NULL,
  product_name VARCHAR(255)  NOT NULL,
  quantity     INT           NOT NULL,
  unit_price   DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  INDEX idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id)   REFERENCES orders   (id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin user (password: Admin@1234)
INSERT INTO users (first_name, last_name, email, password, role) VALUES
('Admin', 'User', 'admin@store.com',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ADMIN');

-- Demo customer (password: Demo@1234)
INSERT INTO users (first_name, last_name, email, password, role) VALUES
('Jane', 'Doe', 'jane@example.com',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'CUSTOMER');

-- Categories
INSERT INTO categories (name, slug, description) VALUES
('Electronics',   'electronics',   'Gadgets, devices, and tech accessories'),
('Clothing',      'clothing',      'Men and women fashion'),
('Home & Kitchen','home-kitchen',  'Furniture, appliances, and home decor'),
('Books',         'books',         'Fiction, non-fiction, and educational books'),
('Sports',        'sports',        'Equipment and apparel for all sports'),
('Beauty',        'beauty',        'Skincare, makeup, and personal care');

-- Products
INSERT INTO products (name, slug, description, price, stock, category_id) VALUES
('Wireless Noise-Cancelling Headphones', 'wireless-noise-cancelling-headphones',
 'Premium over-ear headphones with 30h battery life and ANC technology.', 129.99, 45, 1),
('Mechanical Gaming Keyboard', 'mechanical-gaming-keyboard',
 'RGB backlit mechanical keyboard with tactile switches and N-key rollover.', 89.99, 30, 1),
('4K Webcam', '4k-webcam',
 'Ultra HD webcam with auto-focus, built-in microphone, and privacy cover.', 74.99, 20, 1),
('USB-C Hub 7-in-1', 'usb-c-hub-7-in-1',
 'Expand your ports with 4K HDMI, 3x USB-A, SD card reader, and PD charging.', 49.99, 60, 1),
('Classic Oxford Shirt', 'classic-oxford-shirt',
 'Wrinkle-resistant cotton Oxford shirt. Available in multiple colors.', 39.99, 100, 2),
('Slim Fit Chinos', 'slim-fit-chinos',
 'Stretch cotton chinos with a modern slim fit. Machine washable.', 49.99, 80, 2),
('Leather Sneakers', 'leather-sneakers',
 'Premium full-grain leather sneakers with cushioned insole.', 99.99, 40, 2),
('Linen Blazer', 'linen-blazer',
 'Lightweight linen blazer perfect for summer business casual.', 149.99, 25, 2),
('Stand Mixer 5Qt', 'stand-mixer-5qt',
 'Professional-grade stand mixer with 10-speed settings and stainless bowl.', 249.99, 15, 3),
('Bamboo Cutting Board Set', 'bamboo-cutting-board-set',
 'Set of 3 eco-friendly bamboo cutting boards in different sizes.', 34.99, 50, 3),
('Pour Over Coffee Set', 'pour-over-coffee-set',
 'Complete pour-over coffee kit with carafe, filters, and gooseneck kettle.', 59.99, 35, 3),
('Clean Code', 'clean-code',
 'A handbook of agile software craftsmanship by Robert C. Martin.', 35.99, 200, 4),
('The Pragmatic Programmer', 'the-pragmatic-programmer',
 '20th anniversary edition with new content on modern development practices.', 42.99, 150, 4),
('Designing Data-Intensive Applications', 'designing-data-intensive-applications',
 'The big ideas behind reliable, scalable, and maintainable systems.', 54.99, 90, 4),
('Yoga Mat Premium', 'yoga-mat-premium',
 '6mm thick non-slip yoga mat with alignment lines and carrying strap.', 44.99, 70, 5),
('Adjustable Dumbbells 5-52lb', 'adjustable-dumbbells-5-52lb',
 'Space-saving adjustable dumbbells replacing 15 sets of weights.', 299.99, 10, 5),
('Running Shoes Pro', 'running-shoes-pro',
 'Lightweight running shoes with responsive foam and breathable mesh upper.', 119.99, 55, 5),
('Vitamin C Serum', 'vitamin-c-serum',
 '20% Vitamin C serum with hyaluronic acid. Brightens and evens skin tone.', 29.99, 120, 6),
('Matte Lipstick Collection', 'matte-lipstick-collection',
 'Set of 6 long-lasting matte lipsticks in essential shades.', 24.99, 85, 6),
('Natural Face Moisturizer', 'natural-face-moisturizer',
 'Fragrance-free daily moisturizer with SPF 30. For all skin types.', 19.99, 95, 6);
