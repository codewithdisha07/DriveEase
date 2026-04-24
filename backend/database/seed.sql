-- ============================================================
-- DriveEase - Seed Data
-- ============================================================

INSERT OR IGNORE INTO cities (name, state) VALUES
('Mumbai', 'Maharashtra'),
('Delhi', 'Delhi'),
('Bangalore', 'Karnataka'),
('Chennai', 'Tamil Nadu'),
('Hyderabad', 'Telangana'),
('Pune', 'Maharashtra'),
('Kolkata', 'West Bengal'),
('Ahmedabad', 'Gujarat');

-- Admin: Admin@123  |  Users: User@123
-- SHA-256 hash of "Admin@123" = ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f
INSERT OR IGNORE INTO users (name, email, password, phone, role) VALUES
('Admin User', 'admin@carrental.com', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', '+91-9999999999', 'admin');

INSERT OR IGNORE INTO users (name, email, password, phone, role, city_id) VALUES
('Rahul Sharma', 'rahul@example.com', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', '+91-9876543210', 'user', 1),
('Priya Singh',  'priya@example.com', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', '+91-9876543211', 'user', 2),
('Amit Kumar',   'amit@example.com',  'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', '+91-9876543212', 'user', 3);

INSERT OR IGNORE INTO cars (name, brand, model_year, fuel_type, transmission, seats, price_per_day, driver_charge, city_id, image_url, description, features, status) VALUES
('Swift Dzire',  'Maruti Suzuki', 2023, 'Petrol',   'Manual',    5, 1200, 500, 1, 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800', 'Compact sedan perfect for city rides.',      'AC,Bluetooth,USB Charging,Airbags,ABS',               'available'),
('Honda City',   'Honda',         2023, 'Petrol',   'Automatic', 5, 1800, 600, 1, 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800', 'Premium sedan with excellent comfort.',       'AC,Sunroof,Bluetooth,Cruise Control,Airbags',         'available'),
('Fortuner',     'Toyota',        2022, 'Diesel',   'Automatic', 7, 4500, 800, 1, 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800', 'Powerful SUV for adventure trips.',          'AC,4WD,Sunroof,Touchscreen,360 Camera,Airbags',      'available'),
('Nexon EV',     'Tata',          2023, 'Electric', 'Automatic', 5, 2200, 600, 2, 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=800', 'Modern electric SUV with great range.',       'AC,Autopilot,Bluetooth,OTA Updates,360 Camera',      'available'),
('Creta',        'Hyundai',       2023, 'Petrol',   'Automatic', 5, 2500, 650, 2, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800', 'Best-selling SUV with premium features.',     'AC,Sunroof,Ventilated Seats,ADAS,Airbags',           'available'),
('Innova Crysta','Toyota',        2022, 'Diesel',   'Manual',    8, 3500, 750, 3, 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800', 'Spacious MPV for family travel.',            'AC,Captain Seats,Bluetooth,USB Charging,Airbags',    'available'),
('BMW 5 Series', 'BMW',           2023, 'Petrol',   'Automatic', 5, 8000,1000, 3, 'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=800', 'Luxury sedan for business travel.',           'AC,Leather Seats,HUD,Parking Assist',                'available'),
('Scorpio N',    'Mahindra',      2023, 'Diesel',   'Automatic', 7, 3000, 700, 4, 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800', 'Rugged SUV with premium features.',          'AC,4WD,Sunroof,Sony Audio,Airbags,ABS',              'available'),
('WagonR',       'Maruti Suzuki', 2023, 'CNG',      'Manual',    5,  900, 400, 4, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', 'Economical hatchback for budget travel.',     'AC,Bluetooth,USB Charging',                          'available'),
('Kia Seltos',   'Kia',           2023, 'Petrol',   'Automatic', 5, 2800, 650, 5, 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=800', 'Feature-packed SUV with stunning design.',   'AC,Panoramic Sunroof,BOSE Audio,ADAS',               'available');

INSERT OR IGNORE INTO reviews (user_id, car_id, rating, comment) VALUES
(2, 1, 5, 'Excellent car! Very comfortable and fuel efficient.'),
(3, 1, 4, 'Good experience. Driver was very professional.'),
(2, 2, 5, 'Honda City is amazing! Smooth drive and great features.'),
(4, 3, 4, 'Fortuner was perfect for our hill trip.'),
(3, 5, 5, 'Creta is an absolute beast!');

UPDATE cars SET avg_rating = 4.5, total_reviews = 2 WHERE id = 1;
UPDATE cars SET avg_rating = 5.0, total_reviews = 1 WHERE id = 2;
UPDATE cars SET avg_rating = 4.0, total_reviews = 1 WHERE id = 3;
UPDATE cars SET avg_rating = 5.0, total_reviews = 1 WHERE id = 5;

INSERT OR IGNORE INTO maintenance (car_id, service_type, description, service_date, next_service_date, cost, mechanic_name, status) VALUES
(3, 'Oil Change',    'Full synthetic oil change and filter replacement', '2024-01-15', '2024-04-15', 2500, 'Suresh Kumar',  'completed'),
(7, 'Tire Rotation', 'All four tires rotated and balanced',              '2024-02-01', '2024-05-01', 1500, 'Ramesh Patel',  'completed'),
(1, 'AC Service',    'AC gas refilled and condenser cleaned',            '2024-02-10', '2024-08-10', 3000, 'Vijay Singh',   'completed');

INSERT OR IGNORE INTO bookings (booking_id, user_id, car_id, pickup_date, return_date, total_days, with_driver, base_price, driver_charge, total_price, status, payment_status) VALUES
('BK-2024-001', 2, 1, '2024-01-10', '2024-01-13', 3, 0, 3600,    0, 3600, 'completed', 'paid'),
('BK-2024-002', 3, 2, '2024-01-20', '2024-01-22', 2, 1, 3600, 1200, 4800, 'completed', 'paid'),
('BK-2024-003', 4, 5, '2024-02-05', '2024-02-08', 3, 0, 7500,    0, 7500, 'completed', 'paid');
