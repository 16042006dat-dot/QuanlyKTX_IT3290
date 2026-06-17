/* =============================================================
   QLKTX - SEED DATA (du lieu mau day du de test)
   Chay SAU khi Spring Boot da khoi dong lan dau (da co bang + roles).
   Mat khau moi tai khoan: 123456
   ID dung offset cao (building 101+, room 201+, staff 101+, MSSV 2024xxxx)
   de KHONG dung do voi du lieu san co.
   ============================================================= */
USE QLKTX;
GO

-- Bat buoc cho INSERT vao bang co trigger (vd receipt) - tranh loi 1934
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;

IF EXISTS (SELECT 1 FROM dbo.account WHERE username = N'qlb1')
BEGIN
    PRINT N'>> Seed data da ton tai (qlb1). Bo qua de tranh trung lap.';
    RETURN;
END

SET NOCOUNT ON;
BEGIN TRY
BEGIN TRAN;

-- 1. BUILDING (staff_id = NULL truoc, update manager sau khi co staff)
SET IDENTITY_INSERT dbo.building ON;
INSERT INTO dbo.building (building_id, floor_count, staff_id, start_date, building_name) VALUES
(101, 5, NULL, '2023-01-01', N'Tòa B1'),
(102, 6, NULL, '2023-02-01', N'Tòa B2'),
(103, 7, NULL, '2023-03-01', N'Tòa B3'),
(104, 8, NULL, '2023-04-01', N'Tòa B4'),
(105, 9, NULL, '2023-05-01', N'Tòa B5');
SET IDENTITY_INSERT dbo.building OFF;

-- 2. ROOM (201-220) - 4 phong moi toa
SET IDENTITY_INSERT dbo.room ON;
INSERT INTO dbo.room (room_id, building_id, capacity, price, room_name, status) VALUES
(201, 101, 4, 800000, N'B1-101', N'Trống'),
(202, 101, 6, 1000000, N'B1-202', N'Trống'),
(203, 101, 8, 1200000, N'B1-303', N'Trống'),
(204, 101, 4, 1400000, N'B1-404', N'Trống'),
(205, 102, 6, 800000, N'B2-101', N'Trống'),
(206, 102, 8, 1000000, N'B2-202', N'Trống'),
(207, 102, 4, 1200000, N'B2-303', N'Trống'),
(208, 102, 6, 1400000, N'B2-404', N'Trống'),
(209, 103, 8, 800000, N'B3-101', N'Trống'),
(210, 103, 4, 1000000, N'B3-202', N'Trống'),
(211, 103, 6, 1200000, N'B3-303', N'Trống'),
(212, 103, 8, 1400000, N'B3-404', N'Trống'),
(213, 104, 4, 800000, N'B4-101', N'Trống'),
(214, 104, 6, 1000000, N'B4-202', N'Trống'),
(215, 104, 8, 1200000, N'B4-303', N'Trống'),
(216, 104, 4, 1400000, N'B4-404', N'Trống'),
(217, 105, 6, 800000, N'B5-101', N'Đầy'),
(218, 105, 8, 1000000, N'B5-202', N'Đầy'),
(219, 105, 4, 1200000, N'B5-303', N'Đầy'),
(220, 105, 6, 1400000, N'B5-404', N'Đầy');
SET IDENTITY_INSERT dbo.room OFF;

-- 3. STAFF (101-120) - quan ly la supervisor cua nhan vien cung toa
SET IDENTITY_INSERT dbo.staff ON;
INSERT INTO dbo.staff (staff_id, full_name, position, supervisor_id, assigned_building_id) VALUES
(101, N'Phạm Đức Dũng', N'Quản lý', NULL, 101),
(102, N'Hoàng Minh Hà', N'Quản lý', NULL, 102),
(103, N'Vũ Thu Hùng', N'Quản lý', NULL, 103),
(104, N'Đặng Ngọc Khoa', N'Quản lý', NULL, 104),
(105, N'Bùi Quang Lan', N'Quản lý', NULL, 105),
(106, N'Đỗ Gia Mai', N'Thu ngân', 101, 101),
(107, N'Hồ Khánh Nam', N'Thu ngân', 102, 102),
(108, N'Ngô Văn Oanh', N'Thu ngân', 103, 103),
(109, N'Dương Thị Phúc', N'Thu ngân', 104, 104),
(110, N'Lý Hữu Quân', N'Bảo vệ', 101, 101),
(111, N'Phan Đức Sơn', N'Bảo vệ', 102, 102),
(112, N'Võ Minh Trang', N'Bảo vệ', 103, 103),
(113, N'Nguyễn Thu Tú', N'Vệ sinh', 101, 101),
(114, N'Trần Ngọc Uyên', N'Vệ sinh', 102, 102),
(115, N'Lê Quang Việt', N'Bảo dưỡng', 101, 101),
(116, N'Phạm Gia Yến', N'Bảo dưỡng', 102, 102),
(117, N'Hoàng Khánh Long', N'Chăm sóc khách hàng', 101, 101),
(118, N'Vũ Văn An', N'Chăm sóc khách hàng', 102, 102),
(119, N'Đặng Thị Bình', N'Thu ngân', 105, 105),
(120, N'Bùi Hữu Chi', N'Bảo vệ', 105, 105);
SET IDENTITY_INSERT dbo.staff OFF;

-- Gan quan ly cho tung toa nha
UPDATE dbo.building SET staff_id = 101 WHERE building_id = 101;
UPDATE dbo.building SET staff_id = 102 WHERE building_id = 102;
UPDATE dbo.building SET staff_id = 103 WHERE building_id = 103;
UPDATE dbo.building SET staff_id = 104 WHERE building_id = 104;
UPDATE dbo.building SET staff_id = 105 WHERE building_id = 105;

-- 4. STUDENT (20 sinh vien) - moi SV gan 1 phong
INSERT INTO dbo.student (student_id, full_name, class_name, birth_date, gender, address, phone, email, id_card, major, major_code, course, province, room_id) VALUES
(N'20240001', N'Nguyễn Văn An', N'K66-CNTT1', '2004-01-10', N'Nam', N'Hà Nội, Việt Nam', N'0910000000', N'sv1@sis.hust.edu.vn', N'001020000', N'Khoa học Máy tính', N'IT1000', N'K66', N'Hà Nội', 201),
(N'20240002', N'Trần Thị Bình', N'K67-CNTT2', '2005-02-11', N'Nữ', N'Hải Phòng, Việt Nam', N'0910000137', N'sv2@sis.hust.edu.vn', N'001020001', N'Kỹ thuật Phần mềm', N'IT1001', N'K67', N'Hải Phòng', 202),
(N'20240003', N'Lê Hữu Chi', N'K68-CNTT3', '2006-03-12', N'Nam', N'Nam Định, Việt Nam', N'0910000274', N'sv3@sis.hust.edu.vn', N'001020002', N'Hệ thống Thông tin', N'IT1002', N'K68', N'Nam Định', 203),
(N'20240004', N'Phạm Đức Dũng', N'K69-CNTT4', '2007-04-13', N'Nữ', N'Thái Bình, Việt Nam', N'0910000411', N'sv4@sis.hust.edu.vn', N'001020003', N'Điện tử Viễn thông', N'IT1003', N'K69', N'Thái Bình', 204),
(N'20240005', N'Hoàng Minh Hà', N'K66-CNTT5', '2008-05-14', N'Nam', N'Thanh Hóa, Việt Nam', N'0910000548', N'sv5@sis.hust.edu.vn', N'001020004', N'Cơ điện tử', N'IT1004', N'K66', N'Thanh Hóa', 205),
(N'20240006', N'Vũ Thu Hùng', N'K67-CNTT1', '2009-06-15', N'Nữ', N'Nghệ An, Việt Nam', N'0910000685', N'sv6@sis.hust.edu.vn', N'001020005', N'Tự động hóa', N'IT1005', N'K67', N'Nghệ An', 206),
(N'20240007', N'Đặng Ngọc Khoa', N'K68-CNTT2', '2004-07-16', N'Nam', N'Bắc Ninh, Việt Nam', N'0910000822', N'sv7@sis.hust.edu.vn', N'001020006', N'Khoa học Máy tính', N'IT1006', N'K68', N'Bắc Ninh', 207),
(N'20240008', N'Bùi Quang Lan', N'K69-CNTT3', '2005-08-17', N'Nữ', N'Hưng Yên, Việt Nam', N'0910000959', N'sv8@sis.hust.edu.vn', N'001020007', N'Kỹ thuật Phần mềm', N'IT1007', N'K69', N'Hưng Yên', 208),
(N'20240009', N'Đỗ Gia Mai', N'K66-CNTT4', '2006-09-18', N'Nam', N'Vĩnh Phúc, Việt Nam', N'0910001096', N'sv9@sis.hust.edu.vn', N'001020008', N'Hệ thống Thông tin', N'IT1008', N'K66', N'Vĩnh Phúc', 209),
(N'20240010', N'Hồ Khánh Nam', N'K67-CNTT5', '2007-01-10', N'Nữ', N'Hà Nam, Việt Nam', N'0910001233', N'sv10@sis.hust.edu.vn', N'001020009', N'Điện tử Viễn thông', N'IT1009', N'K67', N'Hà Nam', 210),
(N'20240011', N'Ngô Văn Oanh', N'K68-CNTT1', '2008-02-11', N'Nam', N'Hà Nội, Việt Nam', N'0910001370', N'sv11@sis.hust.edu.vn', N'001020010', N'Cơ điện tử', N'IT1010', N'K68', N'Hà Nội', 211),
(N'20240012', N'Dương Thị Phúc', N'K69-CNTT2', '2009-03-12', N'Nữ', N'Hải Phòng, Việt Nam', N'0910001507', N'sv12@sis.hust.edu.vn', N'001020011', N'Tự động hóa', N'IT1011', N'K69', N'Hải Phòng', 212),
(N'20240013', N'Lý Hữu Quân', N'K66-CNTT3', '2004-04-13', N'Nam', N'Nam Định, Việt Nam', N'0910001644', N'sv13@sis.hust.edu.vn', N'001020012', N'Khoa học Máy tính', N'IT1012', N'K66', N'Nam Định', 213),
(N'20240014', N'Phan Đức Sơn', N'K67-CNTT4', '2005-05-14', N'Nữ', N'Thái Bình, Việt Nam', N'0910001781', N'sv14@sis.hust.edu.vn', N'001020013', N'Kỹ thuật Phần mềm', N'IT1013', N'K67', N'Thái Bình', 214),
(N'20240015', N'Võ Minh Trang', N'K68-CNTT5', '2006-06-15', N'Nam', N'Thanh Hóa, Việt Nam', N'0910001918', N'sv15@sis.hust.edu.vn', N'001020014', N'Hệ thống Thông tin', N'IT1014', N'K68', N'Thanh Hóa', 215),
(N'20240016', N'Nguyễn Thu Tú', N'K69-CNTT1', '2007-07-16', N'Nữ', N'Nghệ An, Việt Nam', N'0910002055', N'sv16@sis.hust.edu.vn', N'001020015', N'Điện tử Viễn thông', N'IT1015', N'K69', N'Nghệ An', 216),
(N'20240017', N'Trần Ngọc Uyên', N'K66-CNTT2', '2008-08-17', N'Nam', N'Bắc Ninh, Việt Nam', N'0910002192', N'sv17@sis.hust.edu.vn', N'001020016', N'Cơ điện tử', N'IT1016', N'K66', N'Bắc Ninh', 217),
(N'20240018', N'Lê Quang Việt', N'K67-CNTT3', '2009-09-18', N'Nữ', N'Hưng Yên, Việt Nam', N'0910002329', N'sv18@sis.hust.edu.vn', N'001020017', N'Tự động hóa', N'IT1017', N'K67', N'Hưng Yên', 218),
(N'20240019', N'Phạm Gia Yến', N'K68-CNTT4', '2004-01-10', N'Nam', N'Vĩnh Phúc, Việt Nam', N'0910002466', N'sv19@sis.hust.edu.vn', N'001020018', N'Khoa học Máy tính', N'IT1018', N'K68', N'Vĩnh Phúc', 219),
(N'20240020', N'Hoàng Khánh Long', N'K69-CNTT5', '2005-02-11', N'Nữ', N'Hà Nam, Việt Nam', N'0910002603', N'sv20@sis.hust.edu.vn', N'001020019', N'Kỹ thuật Phần mềm', N'IT1019', N'K69', N'Hà Nam', 220);

-- 5. ACCOUNT - 20 nhan vien + 20 sinh vien (mat khau: 123456)
INSERT INTO dbo.account (username, password, role, token_version, deleted, student_id, staff_id) VALUES
(N'qlb1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 101),
(N'qlb2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 102),
(N'qlb3', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 103),
(N'qlb4', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 104),
(N'qlb5', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 105),
(N'thungan1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'THUNGAN', 0, 0, NULL, 106),
(N'thungan2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'THUNGAN', 0, 0, NULL, 107),
(N'thungan3', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'THUNGAN', 0, 0, NULL, 108),
(N'thungan4', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'THUNGAN', 0, 0, NULL, 109),
(N'baove1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAOVE', 0, 0, NULL, 110),
(N'baove2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAOVE', 0, 0, NULL, 111),
(N'baove3', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAOVE', 0, 0, NULL, 112),
(N'vesinh1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'VESINH', 0, 0, NULL, 113),
(N'vesinh2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'VESINH', 0, 0, NULL, 114),
(N'baoduong1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAODUONG', 0, 0, NULL, 115),
(N'baoduong2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAODUONG', 0, 0, NULL, 116),
(N'cskh2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'CSKH', 0, 0, NULL, 117),
(N'cskh3', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'CSKH', 0, 0, NULL, 118),
(N'thungan5', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'THUNGAN', 0, 0, NULL, 119),
(N'baove4', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAOVE', 0, 0, NULL, 120),
(N'20240001', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240001', NULL),
(N'20240002', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240002', NULL),
(N'20240003', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240003', NULL),
(N'20240004', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240004', NULL),
(N'20240005', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240005', NULL),
(N'20240006', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240006', NULL),
(N'20240007', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240007', NULL),
(N'20240008', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240008', NULL),
(N'20240009', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240009', NULL),
(N'20240010', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240010', NULL),
(N'20240011', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240011', NULL),
(N'20240012', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240012', NULL),
(N'20240013', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240013', NULL),
(N'20240014', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240014', NULL),
(N'20240015', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240015', NULL),
(N'20240016', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240016', NULL),
(N'20240017', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240017', NULL),
(N'20240018', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240018', NULL),
(N'20240019', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240019', NULL),
(N'20240020', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20240020', NULL);

-- 6. CONTRACT (301-320) - 1 hop dong / sinh vien
SET IDENTITY_INSERT dbo.contract ON;
INSERT INTO dbo.contract (contract_id, deposit, end_date, room_id, start_date, status, student_id) VALUES
(301, 1000000, '2025-08-31', 201, '2024-09-01', N'ACTIVE', N'20240001'),
(302, 1200000, '2025-08-31', 202, '2024-09-01', N'ACTIVE', N'20240002'),
(303, 1400000, '2025-08-31', 203, '2024-09-01', N'ACTIVE', N'20240003'),
(304, 1600000, '2025-08-31', 204, '2024-09-01', N'ACTIVE', N'20240004'),
(305, 1000000, '2025-08-31', 205, '2024-09-01', N'ACTIVE', N'20240005'),
(306, 1200000, '2025-08-31', 206, '2024-09-01', N'ACTIVE', N'20240006'),
(307, 1400000, '2025-08-31', 207, '2024-09-01', N'ACTIVE', N'20240007'),
(308, 1600000, '2025-08-31', 208, '2024-09-01', N'ACTIVE', N'20240008'),
(309, 1000000, '2025-08-31', 209, '2024-09-01', N'ACTIVE', N'20240009'),
(310, 1200000, '2025-08-31', 210, '2024-09-01', N'ACTIVE', N'20240010'),
(311, 1400000, '2025-08-31', 211, '2024-09-01', N'ACTIVE', N'20240011'),
(312, 1600000, '2025-08-31', 212, '2024-09-01', N'ACTIVE', N'20240012'),
(313, 1000000, '2025-08-31', 213, '2024-09-01', N'ACTIVE', N'20240013'),
(314, 1200000, '2025-08-31', 214, '2024-09-01', N'ACTIVE', N'20240014'),
(315, 1400000, '2025-08-31', 215, '2024-09-01', N'ACTIVE', N'20240015'),
(316, 1600000, '2025-08-31', 216, '2024-09-01', N'ACTIVE', N'20240016'),
(317, 1000000, '2025-08-31', 217, '2024-09-01', N'Chờ duyệt', N'20240017'),
(318, 1200000, '2025-08-31', 218, '2024-09-01', N'Chờ duyệt', N'20240018'),
(319, 1400000, '2025-08-31', 219, '2024-09-01', N'Chờ duyệt', N'20240019'),
(320, 1600000, '2025-08-31', 220, '2024-09-01', N'Chờ duyệt', N'20240020');
SET IDENTITY_INSERT dbo.contract OFF;

-- 7. INVOICE (401-420) - hoa don dien nuoc theo phong
SET IDENTITY_INSERT dbo.invoice ON;
INSERT INTO dbo.invoice (invoice_id, electricity_usage, issue_date, room_id, water_usage, status) VALUES
(401, 50, '2025-01-05', 201, 5, N'PAID'),
(402, 58, '2025-02-05', 202, 6, N'PENDING'),
(403, 66, '2025-03-05', 203, 7, N'PENDING'),
(404, 74, '2025-04-05', 204, 8, N'PAID'),
(405, 82, '2025-05-05', 205, 9, N'PENDING'),
(406, 90, '2025-06-05', 206, 10, N'PENDING'),
(407, 98, '2025-01-05', 207, 5, N'PAID'),
(408, 106, '2025-02-05', 208, 6, N'PENDING'),
(409, 114, '2025-03-05', 209, 7, N'PENDING'),
(410, 122, '2025-04-05', 210, 8, N'PAID'),
(411, 50, '2025-05-05', 211, 9, N'PENDING'),
(412, 58, '2025-06-05', 212, 10, N'PENDING'),
(413, 66, '2025-01-05', 213, 5, N'PAID'),
(414, 74, '2025-02-05', 214, 6, N'PENDING'),
(415, 82, '2025-03-05', 215, 7, N'PENDING'),
(416, 90, '2025-04-05', 216, 8, N'PAID'),
(417, 98, '2025-05-05', 217, 9, N'PENDING'),
(418, 106, '2025-06-05', 218, 10, N'PENDING'),
(419, 114, '2025-01-05', 219, 5, N'PAID'),
(420, 122, '2025-02-05', 220, 6, N'PENDING');
SET IDENTITY_INSERT dbo.invoice OFF;

-- 8. RECEIPT - phieu thu gan voi hoa don + sinh vien o phong do
SET IDENTITY_INSERT dbo.receipt ON;
INSERT INTO dbo.receipt (receipt_id, amount_due, invoice_id, payment_date, status, student_id) VALUES
(501, 1100000, 401, CAST(DATEADD(MONTH, -0, GETDATE()) AS date), N'PAID', N'20240001'),
(502, 1300000, 402, NULL, N'PENDING_CONFIRM', N'20240002'),
(503, 1500000, 403, NULL, N'PENDING', N'20240003'),
(504, 1700000, 404, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), N'PAID', N'20240004'),
(505, 1100000, 405, NULL, N'PENDING_CONFIRM', N'20240005'),
(506, 1300000, 406, NULL, N'PENDING', N'20240006'),
(507, 1500000, 407, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'PAID', N'20240007'),
(508, 1700000, 408, NULL, N'PENDING_CONFIRM', N'20240008'),
(509, 1100000, 409, NULL, N'PENDING', N'20240009'),
(510, 1300000, 410, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'PAID', N'20240010'),
(511, 1500000, 411, NULL, N'PENDING_CONFIRM', N'20240011'),
(512, 1700000, 412, NULL, N'PENDING', N'20240012'),
(513, 1100000, 413, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'PAID', N'20240013'),
(514, 1300000, 414, NULL, N'PENDING_CONFIRM', N'20240014'),
(515, 1500000, 415, NULL, N'PENDING', N'20240015'),
(516, 1700000, 416, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), N'PAID', N'20240016'),
(517, 1100000, 417, NULL, N'PENDING_CONFIRM', N'20240017'),
(518, 1300000, 418, NULL, N'PENDING', N'20240018'),
(519, 1500000, 419, CAST(DATEADD(MONTH, -0, GETDATE()) AS date), N'PAID', N'20240019'),
(520, 1700000, 420, NULL, N'PENDING_CONFIRM', N'20240020');
SET IDENTITY_INSERT dbo.receipt OFF;

-- 9. EQUIPMENT (601-620) - thiet bi trong phong
SET IDENTITY_INSERT dbo.equipment ON;
INSERT INTO dbo.equipment (equipment_id, provided_date, room_id, equipment_name, status) VALUES
(601, '2023-01-15', 201, N'Giường tầng #1', N'Hoạt động'),
(602, '2023-02-15', 202, N'Tủ quần áo #2', N'Hoạt động'),
(603, '2023-03-15', 203, N'Bàn học #3', N'Hoạt động'),
(604, '2023-04-15', 204, N'Ghế #4', N'Hoạt động'),
(605, '2023-05-15', 205, N'Quạt trần #5', N'Hư hỏng'),
(606, '2023-06-15', 206, N'Điều hòa #6', N'Hoạt động'),
(607, '2023-07-15', 207, N'Bình nóng lạnh #7', N'Hoạt động'),
(608, '2023-08-15', 208, N'Đèn LED #8', N'Hoạt động'),
(609, '2023-09-15', 209, N'Giường tầng #9', N'Hoạt động'),
(610, '2023-01-15', 210, N'Tủ quần áo #10', N'Hư hỏng'),
(611, '2023-02-15', 211, N'Bàn học #11', N'Hoạt động'),
(612, '2023-03-15', 212, N'Ghế #12', N'Hoạt động'),
(613, '2023-04-15', 213, N'Quạt trần #13', N'Hoạt động'),
(614, '2023-05-15', 214, N'Điều hòa #14', N'Hoạt động'),
(615, '2023-06-15', 215, N'Bình nóng lạnh #15', N'Hư hỏng'),
(616, '2023-07-15', 216, N'Đèn LED #16', N'Hoạt động'),
(617, '2023-08-15', 217, N'Giường tầng #17', N'Hoạt động'),
(618, '2023-09-15', 218, N'Tủ quần áo #18', N'Hoạt động'),
(619, '2023-01-15', 219, N'Bàn học #19', N'Hoạt động'),
(620, '2023-02-15', 220, N'Ghế #20', N'Hư hỏng');
SET IDENTITY_INSERT dbo.equipment OFF;

-- 10. FEEDBACK (701-720) - phan hoi cua sinh vien, gan nhan vien xu ly
SET IDENTITY_INSERT dbo.feedback ON;
INSERT INTO dbo.feedback (feedback_id, assigned_staff_id, created_at, content, category, status, student_id) VALUES
(701, NULL, '2025-01-10 09:10:00', N'Phản ánh về vệ sinh tại phòng 1 - sinh viên Nguyễn Văn An.', N'Vệ sinh', N'Chờ xử lý', N'20240001'),
(702, 111, '2025-02-11 09:11:00', N'Phản ánh về an ninh tại phòng 2 - sinh viên Trần Thị Bình.', N'An ninh', N'Đang xử lý', N'20240002'),
(703, 115, '2025-03-12 09:12:00', N'Phản ánh về cơ sở vật chất tại phòng 3 - sinh viên Lê Hữu Chi.', N'Cơ sở vật chất', N'Đã xử lý', N'20240003'),
(704, NULL, '2025-04-13 09:13:00', N'Phản ánh về bảo dưỡng tại phòng 4 - sinh viên Phạm Đức Dũng.', N'Bảo dưỡng', N'Chờ xử lý', N'20240004'),
(705, 117, '2025-05-14 09:14:00', N'Phản ánh về khác tại phòng 5 - sinh viên Hoàng Minh Hà.', N'Khác', N'Đang xử lý', N'20240005'),
(706, 114, '2025-06-15 09:15:00', N'Phản ánh về vệ sinh tại phòng 6 - sinh viên Vũ Thu Hùng.', N'Vệ sinh', N'Đã xử lý', N'20240006'),
(707, NULL, '2025-01-16 09:16:00', N'Phản ánh về an ninh tại phòng 7 - sinh viên Đặng Ngọc Khoa.', N'An ninh', N'Chờ xử lý', N'20240007'),
(708, 116, '2025-02-17 09:17:00', N'Phản ánh về cơ sở vật chất tại phòng 8 - sinh viên Bùi Quang Lan.', N'Cơ sở vật chất', N'Đang xử lý', N'20240008'),
(709, 115, '2025-03-18 09:18:00', N'Phản ánh về bảo dưỡng tại phòng 9 - sinh viên Đỗ Gia Mai.', N'Bảo dưỡng', N'Đã xử lý', N'20240009'),
(710, NULL, '2025-04-19 09:19:00', N'Phản ánh về khác tại phòng 10 - sinh viên Hồ Khánh Nam.', N'Khác', N'Chờ xử lý', N'20240010'),
(711, 113, '2025-05-20 09:20:00', N'Phản ánh về vệ sinh tại phòng 11 - sinh viên Ngô Văn Oanh.', N'Vệ sinh', N'Đang xử lý', N'20240011'),
(712, 111, '2025-06-21 09:21:00', N'Phản ánh về an ninh tại phòng 12 - sinh viên Dương Thị Phúc.', N'An ninh', N'Đã xử lý', N'20240012'),
(713, NULL, '2025-01-22 09:22:00', N'Phản ánh về cơ sở vật chất tại phòng 13 - sinh viên Lý Hữu Quân.', N'Cơ sở vật chất', N'Chờ xử lý', N'20240013'),
(714, 116, '2025-02-23 09:23:00', N'Phản ánh về bảo dưỡng tại phòng 14 - sinh viên Phan Đức Sơn.', N'Bảo dưỡng', N'Đang xử lý', N'20240014'),
(715, 117, '2025-03-24 09:24:00', N'Phản ánh về khác tại phòng 15 - sinh viên Võ Minh Trang.', N'Khác', N'Đã xử lý', N'20240015'),
(716, NULL, '2025-04-25 09:25:00', N'Phản ánh về vệ sinh tại phòng 16 - sinh viên Nguyễn Thu Tú.', N'Vệ sinh', N'Chờ xử lý', N'20240016'),
(717, 110, '2025-05-26 09:26:00', N'Phản ánh về an ninh tại phòng 17 - sinh viên Trần Ngọc Uyên.', N'An ninh', N'Đang xử lý', N'20240017'),
(718, 116, '2025-06-27 09:27:00', N'Phản ánh về cơ sở vật chất tại phòng 18 - sinh viên Lê Quang Việt.', N'Cơ sở vật chất', N'Đã xử lý', N'20240018'),
(719, NULL, '2025-01-10 09:28:00', N'Phản ánh về bảo dưỡng tại phòng 19 - sinh viên Phạm Gia Yến.', N'Bảo dưỡng', N'Chờ xử lý', N'20240019'),
(720, 118, '2025-02-11 09:29:00', N'Phản ánh về khác tại phòng 20 - sinh viên Hoàng Khánh Long.', N'Khác', N'Đang xử lý', N'20240020');
SET IDENTITY_INSERT dbo.feedback OFF;

-- 11. RA_VAO (801-820) - lich su ra/vao do bao ve ghi nhan
SET IDENTITY_INSERT dbo.ra_vao ON;
INSERT INTO dbo.ra_vao (record_id, building_id, recorded_by, record_time, person_name, reason, type, vehicle_plate) VALUES
(801, 101, 110, '2025-06-01 07:00:00', N'Nguyễn Văn An', N'Khách thăm', N'Vào', N'29-X0 1000'),
(802, 102, 111, '2025-06-02 08:07:00', N'Trần Thị Bình', N'Sinh viên về muộn', N'Ra', NULL),
(803, 103, 112, '2025-06-03 09:14:00', N'Lê Hữu Chi', NULL, N'Vào', NULL),
(804, 104, 110, '2025-06-04 10:21:00', N'Phạm Đức Dũng', NULL, N'Ra', N'29-X3 1003'),
(805, 105, 120, '2025-06-05 11:28:00', N'Hoàng Minh Hà', N'Khách thăm', N'Vào', NULL),
(806, 101, 110, '2025-06-06 12:35:00', N'Vũ Thu Hùng', N'Sinh viên về muộn', N'Ra', NULL),
(807, 102, 111, '2025-06-07 13:42:00', N'Đặng Ngọc Khoa', NULL, N'Vào', N'29-X6 1006'),
(808, 103, 112, '2025-06-08 14:49:00', N'Bùi Quang Lan', NULL, N'Ra', NULL),
(809, 104, 110, '2025-06-09 15:56:00', N'Đỗ Gia Mai', N'Khách thăm', N'Vào', NULL),
(810, 105, 120, '2025-06-10 16:03:00', N'Hồ Khánh Nam', N'Sinh viên về muộn', N'Ra', N'29-X9 1009'),
(811, 101, 110, '2025-06-11 17:10:00', N'Ngô Văn Oanh', NULL, N'Vào', NULL),
(812, 102, 111, '2025-06-12 18:17:00', N'Dương Thị Phúc', NULL, N'Ra', NULL),
(813, 103, 112, '2025-06-13 19:24:00', N'Lý Hữu Quân', N'Khách thăm', N'Vào', N'29-X12 1012'),
(814, 104, 110, '2025-06-14 20:31:00', N'Phan Đức Sơn', N'Sinh viên về muộn', N'Ra', NULL),
(815, 105, 120, '2025-06-15 07:38:00', N'Võ Minh Trang', NULL, N'Vào', NULL),
(816, 101, 110, '2025-06-16 08:45:00', N'Nguyễn Thu Tú', NULL, N'Ra', N'29-X15 1015'),
(817, 102, 111, '2025-06-17 09:52:00', N'Trần Ngọc Uyên', N'Khách thăm', N'Vào', NULL),
(818, 103, 112, '2025-06-18 10:59:00', N'Lê Quang Việt', N'Sinh viên về muộn', N'Ra', NULL),
(819, 104, 110, '2025-06-19 11:06:00', N'Phạm Gia Yến', NULL, N'Vào', N'29-X18 1018'),
(820, 105, 120, '2025-06-20 12:13:00', N'Hoàng Khánh Long', NULL, N'Ra', NULL);
SET IDENTITY_INSERT dbo.ra_vao OFF;

-- 12. So dien thoai (ElementCollection)
INSERT INTO dbo.student_phone (student_id, phone) VALUES
(N'20240001', N'0981000000'),
(N'20240002', N'0981000111'),
(N'20240003', N'0981000222'),
(N'20240004', N'0981000333'),
(N'20240005', N'0981000444'),
(N'20240006', N'0981000555'),
(N'20240007', N'0981000666'),
(N'20240008', N'0981000777');
INSERT INTO dbo.staff_phone (staff_id, phone) VALUES
(101, N'0972000000'),
(102, N'0972000131'),
(103, N'0972000262'),
(104, N'0972000393'),
(105, N'0972000524'),
(106, N'0972000655'),
(107, N'0972000786'),
(108, N'0972000917');

COMMIT TRAN;
PRINT N'>> Seed data thanh cong.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRAN;
    PRINT N'>> LOI seed data: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO