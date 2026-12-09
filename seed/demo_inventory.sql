INSERT INTO room_types (type_name, price_per_night) VALUES
('Standard', 90.00),
('Deluxe', 150.00),
('Suite', 250.00);

INSERT INTO rooms (room_number, room_type_id, room_notes) VALUES
('101', 1, 'First floor, near reception'),
('102', 1, 'Standard garden view'),
('103', 1, 'Standard courtyard view'),
('201', 2, 'Quiet room, high floor'),
('202', 2, 'Balcony, city view'),
('204', 2, 'Next to the elevator, noisy at night'),
('301', 3, 'Panoramic mountain view, VIP'),
('302', 3, 'Two-room luxury suite');
