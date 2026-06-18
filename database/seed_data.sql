/* =============================================================
   QLKTX - SEED DATA CHAN THUC (RESEED an toan)
   Chay SAU khi Spring Boot khoi dong lan dau (da co bang + roles).
   Mat khau moi tai khoan: 123456
   Chay lai nhieu lan deu duoc: tu xoa dung du lieu seed cu roi nap lai.
   Khong dung den du lieu khac (admin va du lieu ban tu tao van giu nguyen).
   ============================================================= */
USE QLKTX;
GO
SET QUOTED_IDENTIFIER ON;
SET ANSI_NULLS ON;
SET NOCOUNT ON;

BEGIN TRY
BEGIN TRAN;

-- Tam tat trigger tren invoice/receipt khi seed (vd trg_auto_create_receipt tu sinh phieu thu)
-- De seed chu dong, dung so lieu. Trigger se tu bat lai (ke ca khi rollback).
DISABLE TRIGGER ALL ON dbo.invoice;
DISABLE TRIGGER ALL ON dbo.receipt;

-- ===== Xoa du lieu seed cu (theo dung dai ID/username da tao) =====
DELETE FROM dbo.ra_vao        WHERE record_id   BETWEEN 801 AND 899;
DELETE FROM dbo.feedback      WHERE feedback_id BETWEEN 701 AND 799;
DELETE FROM dbo.receipt       WHERE receipt_id  BETWEEN 501 AND 599;
DELETE FROM dbo.receipt       WHERE invoice_id  BETWEEN 401 AND 499;  -- phieu thu tao qua web tro toi hoa don seed
DELETE FROM dbo.invoice       WHERE invoice_id  BETWEEN 401 AND 499;
DELETE FROM dbo.contract      WHERE contract_id BETWEEN 301 AND 399;
DELETE FROM dbo.equipment     WHERE equipment_id BETWEEN 601 AND 699;
DELETE FROM dbo.student_phone WHERE student_id IN (N'20244905', N'20244252', N'20245650', N'20243458', N'20248670', N'20241448', N'20242973', N'20246439', N'20245318', N'20244272', N'20241732', N'20244020', N'20247057', N'20244311', N'20242281', N'20244071', N'20248804', N'20242414', N'20245779', N'20246154');
DELETE FROM dbo.staff_phone   WHERE staff_id BETWEEN 101 AND 199;
-- Go account_roles (do app backfill) truoc khi xoa account
DELETE FROM dbo.account_roles WHERE username IN (SELECT username FROM dbo.account WHERE staff_id BETWEEN 101 AND 199 OR student_id IN (N'20244905', N'20244252', N'20245650', N'20243458', N'20248670', N'20241448', N'20242973', N'20246439', N'20245318', N'20244272', N'20241732', N'20244020', N'20247057', N'20244311', N'20242281', N'20244071', N'20248804', N'20242414', N'20245779', N'20246154') OR student_id BETWEEN N'20240001' AND N'20240020');
DELETE FROM dbo.account       WHERE staff_id BETWEEN 101 AND 199 OR student_id IN (N'20244905', N'20244252', N'20245650', N'20243458', N'20248670', N'20241448', N'20242973', N'20246439', N'20245318', N'20244272', N'20241732', N'20244020', N'20247057', N'20244311', N'20242281', N'20244071', N'20248804', N'20242414', N'20245779', N'20246154');
DELETE FROM dbo.student       WHERE student_id IN (N'20244905', N'20244252', N'20245650', N'20243458', N'20248670', N'20241448', N'20242973', N'20246439', N'20245318', N'20244272', N'20241732', N'20244020', N'20247057', N'20244311', N'20242281', N'20244071', N'20248804', N'20242414', N'20245779', N'20246154');
-- Don seed PHIEN BAN CU (MSSV 20240001..20240020) neu con sot lai
DELETE FROM dbo.student_phone WHERE student_id BETWEEN N'20240001' AND N'20240020';
DELETE FROM dbo.account       WHERE student_id BETWEEN N'20240001' AND N'20240020';
DELETE FROM dbo.student       WHERE student_id BETWEEN N'20240001' AND N'20240020';
DELETE FROM dbo.room          WHERE room_id BETWEEN 201 AND 299;
UPDATE dbo.building SET staff_id = NULL WHERE building_id BETWEEN 101 AND 199;
UPDATE dbo.staff SET assigned_building_id = NULL, supervisor_id = NULL WHERE staff_id BETWEEN 101 AND 199;
DELETE FROM dbo.building      WHERE building_id BETWEEN 101 AND 199;
DELETE FROM dbo.staff         WHERE staff_id BETWEEN 101 AND 199;

-- 1. BUILDING (5 toa) - staff_id NULL truoc, gan quan ly sau
SET IDENTITY_INSERT dbo.building ON;
INSERT INTO dbo.building (building_id, floor_count, staff_id, start_date, building_name) VALUES
(101, 7, NULL, CAST(DATEADD(MONTH, -63, GETDATE()) AS date), N'Tòa nhà B3'),
(102, 11, NULL, CAST(DATEADD(MONTH, -44, GETDATE()) AS date), N'Tòa nhà B5'),
(103, 5, NULL, CAST(DATEADD(MONTH, -47, GETDATE()) AS date), N'Tòa nhà B7'),
(104, 8, NULL, CAST(DATEADD(MONTH, -45, GETDATE()) AS date), N'Tòa nhà B9'),
(105, 11, NULL, CAST(DATEADD(MONTH, -92, GETDATE()) AS date), N'Tòa nhà B11');
SET IDENTITY_INSERT dbo.building OFF;

-- 2. ROOM (201-220) - 4 phong/toa; phong day -> 'Đã đầy', con lai 'Còn trống'
SET IDENTITY_INSERT dbo.room ON;
INSERT INTO dbo.room (room_id, building_id, capacity, price, room_name, status) VALUES
(201, 101, 6, 650000, N'P.101', N'Còn trống'),
(202, 101, 8, 1300000, N'P.202', N'Còn trống'),
(203, 101, 2, 1300000, N'P.303', N'Đã đầy'),
(204, 101, 4, 1300000, N'P.404', N'Còn trống'),
(205, 102, 6, 780000, N'P.101', N'Còn trống'),
(206, 102, 2, 1300000, N'P.202', N'Còn trống'),
(207, 102, 8, 450000, N'P.303', N'Còn trống'),
(208, 102, 4, 1300000, N'P.404', N'Còn trống'),
(209, 103, 3, 1100000, N'P.101', N'Còn trống'),
(210, 103, 5, 780000, N'P.202', N'Còn trống'),
(211, 103, 6, 900000, N'P.303', N'Còn trống'),
(212, 103, 4, 900000, N'P.404', N'Còn trống'),
(213, 104, 6, 520000, N'P.101', N'Còn trống'),
(214, 104, 8, 450000, N'P.202', N'Còn trống'),
(215, 104, 6, 650000, N'P.303', N'Còn trống'),
(216, 104, 8, 1300000, N'P.404', N'Còn trống'),
(217, 105, 6, 520000, N'P.101', N'Còn trống'),
(218, 105, 8, 900000, N'P.202', N'Còn trống'),
(219, 105, 4, 1300000, N'P.303', N'Còn trống'),
(220, 105, 8, 900000, N'P.404', N'Còn trống');
SET IDENTITY_INSERT dbo.room OFF;

-- 3. STAFF (101-120) - quan ly la cap tren cua nhan vien cung toa
SET IDENTITY_INSERT dbo.staff ON;
INSERT INTO dbo.staff (staff_id, full_name, position, supervisor_id, assigned_building_id) VALUES
(101, N'Nguyễn Thanh Sơn', N'Quản lý KTX', NULL, 101),
(102, N'Trần Quang Huy', N'Quản lý KTX', NULL, 102),
(103, N'Lê Thị Bích Ngọc', N'Quản lý KTX', NULL, 103),
(104, N'Phạm Hồng Phong', N'Quản lý KTX', NULL, 104),
(105, N'Hoàng Thị Lệ Quyên', N'Quản lý KTX', NULL, 105),
(106, N'Vũ Đình Toàn', N'Thu ngân', 101, 101),
(107, N'Đặng Thị Hoa', N'Thu ngân', 102, 102),
(108, N'Bùi Văn Cường', N'Thu ngân', 103, 103),
(109, N'Đỗ Thị Hạnh', N'Thu ngân', 104, 104),
(110, N'Ngô Quang Vinh', N'Bảo vệ', 101, 101),
(111, N'Dương Thị Loan', N'Bảo vệ', 102, 102),
(112, N'Lý Văn Đạt', N'Bảo vệ', 103, 103),
(113, N'Phan Thị Hồng', N'Nhân viên vệ sinh', 101, 101),
(114, N'Võ Thành Nam', N'Nhân viên vệ sinh', 102, 102),
(115, N'Đinh Thị Thắm', N'Kỹ thuật bảo dưỡng', 101, 101),
(116, N'Trịnh Văn Lâm', N'Kỹ thuật bảo dưỡng', 102, 102),
(117, N'Hồ Thị Yến', N'Chăm sóc sinh viên', 101, 101),
(118, N'Mai Văn Dũng', N'Chăm sóc sinh viên', 102, 102),
(119, N'Cao Thị Hương', N'Thu ngân', 105, 105),
(120, N'Lương Văn Hậu', N'Bảo vệ', 105, 105);
SET IDENTITY_INSERT dbo.staff OFF;
-- Gan quan ly cho tung toa
UPDATE dbo.building SET staff_id = 101 WHERE building_id = 101;
UPDATE dbo.building SET staff_id = 102 WHERE building_id = 102;
UPDATE dbo.building SET staff_id = 103 WHERE building_id = 103;
UPDATE dbo.building SET staff_id = 104 WHERE building_id = 104;
UPDATE dbo.building SET staff_id = 105 WHERE building_id = 105;

-- 4. STUDENT (20 sinh vien) - ten that, MSSV/SDT/email/CCCD da dang
INSERT INTO dbo.student (student_id, full_name, class_name, birth_date, gender, address, phone, email, id_card, major, major_code, course, province, room_id) VALUES
(N'20244905', N'Nguyễn Minh Quân', N'EE4-03 K67', '2006-07-28', N'Nữ', N'Phường Dịch Vọng, Hạ Long, Hải Dương', N'0913951745', N'quan.nm244905@sis.hust.edu.vn', N'030212984206', N'Toán - Tin', N'PH1', N'K68', N'Hải Dương', 201),
(N'20244252', N'Trần Thị Thu Hà', N'EE3-09 K67', '2004-04-06', N'Nữ', N'Phường Cát Dài, Đống Đa, Nam Định', N'0359120524', N'ha.ttt244252@sis.hust.edu.vn', N'036291879097', N'Quản lý Công nghiệp', N'EE2', N'K69', N'Nam Định', 201),
(N'20245650', N'Lê Hoàng Long', N'MI3-07 K66', '2005-10-17', N'Nam', N'Phường Dịch Vọng, Vũ Thư, Hải Dương', N'0939275138', N'long.lh245650@sis.hust.edu.vn', N'030262544474', N'Kỹ thuật Vật liệu', N'IT1', N'K66', N'Hải Dương', 201),
(N'20243458', N'Phạm Thị Mai Anh', N'EE4-06 K68', '2004-02-17', N'Nữ', N'Thị trấn Gôi, Lê Chân, Hải Phòng', N'0352743174', N'anh.ptm243458@sis.hust.edu.vn', N'031248218560', N'Kỹ thuật Vật liệu', N'EE2', N'K67', N'Hải Phòng', 202),
(N'20248670', N'Hoàng Văn Tùng', N'ET1-04 K69', '2006-08-12', N'Nữ', N'Thị trấn Gôi, Tiên Du, Vĩnh Phúc', N'0332637376', N'tung.hv248670@sis.hust.edu.vn', N'026250187226', N'Công nghệ Thông tin Việt-Nhật', N'MI1', N'K67', N'Vĩnh Phúc', 202),
(N'20241448', N'Vũ Thị Ngọc Ánh', N'ME1-01 K66', '2004-02-27', N'Nữ', N'Phường Quan Hoa, Kim Bảng, Nghệ An', N'0794069366', N'anh.vtn241448@sis.hust.edu.vn', N'040225016400', N'Kỹ thuật Cơ khí', N'IT1', N'K67', N'Nghệ An', 202),
(N'20242973', N'Đặng Quốc Bảo', N'EE4-05 K69', '2004-08-25', N'Nữ', N'Phường Cát Dài, Lê Chân, Hưng Yên', N'0382890811', N'bao.dq242973@sis.hust.edu.vn', N'033250889010', N'Kỹ thuật Hóa học', N'MI1', N'K68', N'Hưng Yên', 203),
(N'20246439', N'Bùi Thị Phương Thảo', N'ME1-04 K68', '2004-04-26', N'Nữ', N'Phường Dịch Vọng, Hoàn Kiếm, Nam Định', N'0344925087', N'thao.btp246439@sis.hust.edu.vn', N'036270746964', N'Kỹ thuật Điều khiển - Tự động hóa', N'CH1', N'K69', N'Nam Định', 203),
(N'20245318', N'Đỗ Đức Mạnh', N'MI2-05 K66', '2005-03-12', N'Nữ', N'Phường Bách Khoa, Đống Đa, Hải Dương', N'0359852776', N'manh.dd245318@sis.hust.edu.vn', N'030227675674', N'Kỹ thuật Máy tính', N'ET1', N'K66', N'Hải Dương', 204),
(N'20244272', N'Ngô Thị Hồng Nhung', N'IT1-03 K69', '2006-12-20', N'Nữ', N'Phường Quan Hoa, Lê Chân, Nam Định', N'0984156479', N'nhung.nth244272@sis.hust.edu.vn', N'036277607084', N'Kỹ thuật Hóa học', N'MI1', N'K68', N'Nam Định', 204),
(N'20241732', N'Dương Văn Khánh', N'CH1-05 K68', '2004-04-19', N'Nữ', N'Phường Cát Dài, Kim Bảng, Hưng Yên', N'0761666080', N'khanh.dv241732@sis.hust.edu.vn', N'033265592193', N'Công nghệ Thông tin Việt-Nhật', N'ME2', N'K68', N'Hưng Yên', 205),
(N'20244020', N'Lý Thị Thanh Huyền', N'ET2-06 K69', '2004-06-07', N'Nữ', N'Phường Dịch Vọng, Ý Yên, Thái Bình', N'0936176301', N'huyen.ltt244020@sis.hust.edu.vn', N'034250852578', N'Kỹ thuật Máy tính', N'ME2', N'K68', N'Thái Bình', 205),
(N'20247057', N'Phan Đình Hiếu', N'MI2-05 K69', '2004-03-01', N'Nữ', N'Phường Cát Dài, Lê Chân, Nghệ An', N'0385663247', N'hieu.pd247057@sis.hust.edu.vn', N'040240734821', N'Khoa học Máy tính', N'MI1', N'K67', N'Nghệ An', 206),
(N'20244311', N'Võ Thị Kim Chi', N'MI1-06 K67', '2005-06-03', N'Nữ', N'Thị trấn Gôi, Kim Bảng, Hải Dương', N'0821089656', N'chi.vtk244311@sis.hust.edu.vn', N'030256751267', N'Công nghệ Thông tin Việt-Nhật', N'IT-E6', N'K68', N'Hải Dương', NULL),
(N'20242281', N'Đinh Công Thành', N'CH3-03 K66', '2004-08-26', N'Nam', N'Phường Dịch Vọng, Cầu Giấy, Hải Phòng', N'0967108831', N'thanh.dc242281@sis.hust.edu.vn', N'031238209671', N'Quản lý Công nghiệp', N'IT-E6', N'K68', N'Hải Phòng', NULL),
(N'20244071', N'Trịnh Thị Lan Hương', N'IT4-03 K68', '2006-09-11', N'Nữ', N'Phường Dịch Vọng, Hoàn Kiếm, Thanh Hóa', N'0363846776', N'huong.ttl244071@sis.hust.edu.vn', N'038263638815', N'Kỹ thuật Máy tính', N'IT-E6', N'K68', N'Thanh Hóa', NULL),
(N'20248804', N'Hồ Việt Anh', N'ME2-08 K69', '2004-11-23', N'Nữ', N'Phường Dịch Vọng, Hai Bà Trưng, Thanh Hóa', N'0889916448', N'anh.hv248804@sis.hust.edu.vn', N'038260373129', N'Kỹ thuật Máy tính', N'IT1', N'K69', N'Thanh Hóa', NULL),
(N'20242414', N'Mai Thị Thùy Linh', N'MI3-07 K68', '2004-02-10', N'Nữ', N'Phường Cát Dài, Lê Chân, Vĩnh Phúc', N'0912381883', N'linh.mtt242414@sis.hust.edu.vn', N'026214726502', N'Cơ điện tử', N'IT-E6', N'K68', N'Vĩnh Phúc', NULL),
(N'20245779', N'Cao Xuân Trường', N'ME1-07 K68', '2005-11-24', N'Nam', N'Phường Quan Hoa, Kim Bảng, Hà Nội', N'0704846572', N'truong.cx245779@sis.hust.edu.vn', N'001221305682', N'Kỹ thuật Điều khiển - Tự động hóa', N'ME2', N'K66', N'Hà Nội', NULL),
(N'20246154', N'Lương Thị Diệu Linh', N'CH3-09 K66', '2004-05-04', N'Nữ', N'Phường Bách Khoa, Vũ Thư, Hải Dương', N'0914666137', N'linh.ltd246154@sis.hust.edu.vn', N'030216686835', N'Kỹ thuật Máy tính', N'ME2', N'K67', N'Hải Dương', NULL);

-- 5. ACCOUNT - 20 nhan vien + 20 sinh vien (mat khau: 123456)
INSERT INTO dbo.account (username, password, role, token_version, deleted, student_id, staff_id) VALUES
(N'quanly1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 101),
(N'quanly2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 102),
(N'quanly3', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 103),
(N'quanly4', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 104),
(N'quanly5', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'QUANLY', 0, 0, NULL, 105),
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
(N'cskh1', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'CSKH', 0, 0, NULL, 117),
(N'cskh2', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'CSKH', 0, 0, NULL, 118),
(N'thungan5', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'THUNGAN', 0, 0, NULL, 119),
(N'baove4', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'BAOVE', 0, 0, NULL, 120),
(N'20244905', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20244905', NULL),
(N'20244252', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20244252', NULL),
(N'20245650', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20245650', NULL),
(N'20243458', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20243458', NULL),
(N'20248670', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20248670', NULL),
(N'20241448', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20241448', NULL),
(N'20242973', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20242973', NULL),
(N'20246439', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20246439', NULL),
(N'20245318', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20245318', NULL),
(N'20244272', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20244272', NULL),
(N'20241732', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20241732', NULL),
(N'20244020', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20244020', NULL),
(N'20247057', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20247057', NULL),
(N'20244311', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20244311', NULL),
(N'20242281', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20242281', NULL),
(N'20244071', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20244071', NULL),
(N'20248804', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20248804', NULL),
(N'20242414', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20242414', NULL),
(N'20245779', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20245779', NULL),
(N'20246154', N'$2b$10$gmjgrRWMt7jDfttertIMceeoM8VwlU9lr2ItpR1ousaQYAkOeY3z.', N'USER', 0, 0, N'20246154', NULL);

-- 6. CONTRACT (301-320): da het han / gan het han / dang hoat dong / cho duyet
SET IDENTITY_INSERT dbo.contract ON;
INSERT INTO dbo.contract (contract_id, deposit, end_date, room_id, start_date, status, student_id) VALUES
(301, 650000, CAST(DATEADD(MONTH, 4, GETDATE()) AS date), 201, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'ACTIVE', N'20244905'),
(302, 650000, CAST(DATEADD(MONTH, 5, GETDATE()) AS date), 201, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'ACTIVE', N'20244252'),
(303, 650000, CAST(DATEADD(MONTH, 6, GETDATE()) AS date), 201, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'ACTIVE', N'20245650'),
(304, 1300000, CAST(DATEADD(MONTH, 7, GETDATE()) AS date), 202, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), N'ACTIVE', N'20243458'),
(305, 1300000, CAST(DATEADD(MONTH, 8, GETDATE()) AS date), 202, CAST(DATEADD(MONTH, -6, GETDATE()) AS date), N'ACTIVE', N'20248670'),
(306, 1300000, CAST(DATEADD(MONTH, 9, GETDATE()) AS date), 202, CAST(DATEADD(MONTH, -7, GETDATE()) AS date), N'ACTIVE', N'20241448'),
(307, 1300000, CAST(DATEADD(MONTH, 10, GETDATE()) AS date), 203, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'ACTIVE', N'20242973'),
(308, 1300000, CAST(DATEADD(MONTH, 4, GETDATE()) AS date), 203, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'ACTIVE', N'20246439'),
(309, 1300000, CAST(DATEADD(MONTH, 5, GETDATE()) AS date), 204, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'ACTIVE', N'20245318'),
(310, 1300000, CAST(DATEADD(DAY, 5, GETDATE()) AS date), 204, CAST(DATEADD(MONTH, -11, GETDATE()) AS date), N'ACTIVE', N'20244272'),
(311, 780000, CAST(DATEADD(DAY, 11, GETDATE()) AS date), 205, CAST(DATEADD(MONTH, -10, GETDATE()) AS date), N'ACTIVE', N'20241732'),
(312, 780000, CAST(DATEADD(DAY, 17, GETDATE()) AS date), 205, CAST(DATEADD(MONTH, -11, GETDATE()) AS date), N'ACTIVE', N'20244020'),
(313, 1300000, CAST(DATEADD(DAY, 23, GETDATE()) AS date), 206, CAST(DATEADD(MONTH, -10, GETDATE()) AS date), N'ACTIVE', N'20247057'),
(314, 1300000, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), 206, CAST(DATEADD(MONTH, -15, GETDATE()) AS date), N'Đã hết hạn', N'20244311'),
(315, 450000, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), 207, CAST(DATEADD(MONTH, -16, GETDATE()) AS date), N'Đã hết hạn', N'20242281'),
(316, 450000, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), 207, CAST(DATEADD(MONTH, -14, GETDATE()) AS date), N'Đã hết hạn', N'20244071'),
(317, 1300000, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), 208, CAST(DATEADD(MONTH, -15, GETDATE()) AS date), N'Đã hết hạn', N'20248804'),
(318, 1300000, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), 208, CAST(DATEADD(MONTH, -16, GETDATE()) AS date), N'Đã hết hạn', N'20242414'),
(319, 1100000, CAST(DATEADD(MONTH, 12, GETDATE()) AS date), 209, CAST(DATEADD(DAY, 7, GETDATE()) AS date), N'Chờ duyệt', N'20245779'),
(320, 780000, CAST(DATEADD(MONTH, 12, GETDATE()) AS date), 210, CAST(DATEADD(DAY, 10, GETDATE()) AS date), N'Chờ duyệt', N'20246154');
SET IDENTITY_INSERT dbo.contract OFF;

-- 7. INVOICE - hoa don dien nuoc theo phong, trai 6 thang gan nhat
SET IDENTITY_INSERT dbo.invoice ON;
INSERT INTO dbo.invoice (invoice_id, electricity_usage, issue_date, room_id, water_usage, status) VALUES
(401, 59, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), 201, 9, N'PAID'),
(402, 125, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), 202, 9, N'PAID'),
(403, 94, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), 203, 12, N'PAID'),
(404, 49, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), 204, 4, N'PAID'),
(405, 63, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), 207, 5, N'PAID'),
(406, 150, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), 208, 14, N'PAID'),
(407, 103, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), 209, 9, N'PAID'),
(408, 48, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), 210, 7, N'PAID'),
(409, 115, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), 203, 6, N'PAID'),
(410, 106, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), 204, 7, N'PAID'),
(411, 109, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), 205, 9, N'PAID'),
(412, 141, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), 206, 5, N'PAID'),
(413, 139, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), 209, 12, N'PAID'),
(414, 86, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), 210, 7, N'PAID'),
(415, 64, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), 201, 7, N'PAID'),
(416, 81, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), 202, 9, N'PAID'),
(417, 151, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), 205, 12, N'PAID'),
(418, 160, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), 206, 4, N'PAID'),
(419, 94, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), 207, 14, N'PAID'),
(420, 120, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), 208, 14, N'PAID'),
(421, 132, CAST(DATEADD(MONTH, 0, GETDATE()) AS date), 201, 5, N'PENDING'),
(422, 113, CAST(DATEADD(MONTH, 0, GETDATE()) AS date), 202, 11, N'PENDING'),
(423, 60, CAST(DATEADD(MONTH, 0, GETDATE()) AS date), 203, 10, N'PENDING'),
(424, 61, CAST(DATEADD(MONTH, 0, GETDATE()) AS date), 204, 14, N'PENDING');
SET IDENTITY_INSERT dbo.invoice OFF;

-- 8. RECEIPT - phieu thu gan hoa don + sinh vien trong phong (thang cu da thanh toan)
SET IDENTITY_INSERT dbo.receipt ON;
INSERT INTO dbo.receipt (receipt_id, amount_due, invoice_id, payment_date, status, student_id) VALUES
(501, 992000, 401, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), N'PAID', N'20244905'),
(502, 1873000, 402, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), N'PAID', N'20243458'),
(503, 1809000, 403, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), N'PAID', N'20242973'),
(504, 1532000, 404, CAST(DATEADD(MONTH, -5, GETDATE()) AS date), N'PAID', N'20245318'),
(505, 746000, 405, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'PAID', N'20242281'),
(506, 2035000, 406, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'PAID', N'20248804'),
(507, 1596000, 407, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'PAID', N'20245779'),
(508, 1053000, 408, CAST(DATEADD(MONTH, -4, GETDATE()) AS date), N'PAID', N'20246154'),
(509, 1793000, 409, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'PAID', N'20242973'),
(510, 1776000, 410, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'PAID', N'20245318'),
(511, 1297000, 411, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'PAID', N'20241732'),
(512, 1869000, 412, CAST(DATEADD(MONTH, -3, GETDATE()) AS date), N'PAID', N'20247057'),
(513, 1767000, 413, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'PAID', N'20245779'),
(514, 1186000, 414, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'PAID', N'20246154'),
(515, 979000, 415, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'PAID', N'20244905'),
(516, 1719000, 416, CAST(DATEADD(MONTH, -2, GETDATE()) AS date), N'PAID', N'20243458'),
(517, 1489000, 417, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), N'PAID', N'20241732'),
(518, 1920000, 418, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), N'PAID', N'20247057'),
(519, 989000, 419, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), N'PAID', N'20242281'),
(520, 1930000, 420, CAST(DATEADD(MONTH, -1, GETDATE()) AS date), N'PAID', N'20248804'),
(521, 1187000, 421, NULL, N'PENDING', N'20244905'),
(522, 1861000, 422, CAST(DATEADD(DAY, -4, GETDATE()) AS date), N'PENDING_CONFIRM', N'20243458'),
(523, 1660000, 423, CAST(DATEADD(DAY, -3, GETDATE()) AS date), N'PENDING_CONFIRM', N'20242973'),
(524, 1724000, 424, NULL, N'PENDING', N'20245318');
SET IDENTITY_INSERT dbo.receipt OFF;

-- 9. EQUIPMENT (601-620) - thiet bi trong phong
SET IDENTITY_INSERT dbo.equipment ON;
INSERT INTO dbo.equipment (equipment_id, provided_date, room_id, equipment_name, status) VALUES
(601, CAST(DATEADD(MONTH, -25, GETDATE()) AS date), 201, N'Bàn học', N'Tốt'),
(602, CAST(DATEADD(MONTH, -20, GETDATE()) AS date), 202, N'Bàn học', N'Hư hỏng'),
(603, CAST(DATEADD(MONTH, -30, GETDATE()) AS date), 203, N'Giường tầng', N'Tốt'),
(604, CAST(DATEADD(MONTH, -10, GETDATE()) AS date), 204, N'Giường tầng', N'Tốt'),
(605, CAST(DATEADD(MONTH, -24, GETDATE()) AS date), 205, N'Giường tầng', N'Tốt'),
(606, CAST(DATEADD(MONTH, -16, GETDATE()) AS date), 206, N'Điều hòa Daikin', N'Hư hỏng'),
(607, CAST(DATEADD(MONTH, -27, GETDATE()) AS date), 207, N'Điều hòa Daikin', N'Đang sửa'),
(608, CAST(DATEADD(MONTH, -28, GETDATE()) AS date), 208, N'Bình nóng lạnh', N'Đang sửa'),
(609, CAST(DATEADD(MONTH, -6, GETDATE()) AS date), 209, N'Giường tầng', N'Tốt'),
(610, CAST(DATEADD(MONTH, -42, GETDATE()) AS date), 210, N'Bàn học', N'Đang sửa'),
(611, CAST(DATEADD(MONTH, -34, GETDATE()) AS date), 211, N'Bàn học', N'Tốt'),
(612, CAST(DATEADD(MONTH, -22, GETDATE()) AS date), 212, N'Kệ sách', N'Đang sửa'),
(613, CAST(DATEADD(MONTH, -29, GETDATE()) AS date), 213, N'Kệ sách', N'Đang sửa'),
(614, CAST(DATEADD(MONTH, -10, GETDATE()) AS date), 214, N'Giường tầng', N'Tốt'),
(615, CAST(DATEADD(MONTH, -15, GETDATE()) AS date), 215, N'Bình nóng lạnh', N'Tốt'),
(616, CAST(DATEADD(MONTH, -32, GETDATE()) AS date), 216, N'Điều hòa Daikin', N'Tốt'),
(617, CAST(DATEADD(MONTH, -21, GETDATE()) AS date), 217, N'Kệ sách', N'Đang sửa'),
(618, CAST(DATEADD(MONTH, -37, GETDATE()) AS date), 218, N'Quạt trần', N'Tốt'),
(619, CAST(DATEADD(MONTH, -8, GETDATE()) AS date), 219, N'Giường tầng', N'Hư hỏng'),
(620, CAST(DATEADD(MONTH, -12, GETDATE()) AS date), 220, N'Điều hòa Daikin', N'Tốt');
SET IDENTITY_INSERT dbo.equipment OFF;

-- 10. FEEDBACK (701-720) - phan anh cua sinh vien, gan nhan vien xu ly
SET IDENTITY_INSERT dbo.feedback ON;
INSERT INTO dbo.feedback (feedback_id, assigned_staff_id, created_at, content, category, status, student_id) VALUES
(701, 116, DATEADD(MINUTE, 1026, DATEADD(DAY, -1, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Bình nóng lạnh không lên nhiệt.', N'Bảo dưỡng', N'Đã xử lý', N'20244905'),
(702, 116, DATEADD(MINUTE, 635, DATEADD(DAY, -30, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Quạt trần kêu to khi chạy.', N'Bảo dưỡng', N'Đã xử lý', N'20244252'),
(703, 113, DATEADD(MINUTE, 553, DATEADD(DAY, -3, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Hành lang lâu chưa được quét dọn.', N'Vệ sinh', N'Đang xử lý', N'20245650'),
(704, 110, DATEADD(MINUTE, 761, DATEADD(DAY, -28, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đèn hành lang bị hỏng gây mất an toàn.', N'An ninh', N'Đang xử lý', N'20243458'),
(705, NULL, DATEADD(MINUTE, 522, DATEADD(DAY, -14, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Khu vệ sinh tầng tắc cống, mong nhà trường xử lý sớm.', N'Vệ sinh', N'Chờ xử lý', N'20248670'),
(706, NULL, DATEADD(MINUTE, 983, DATEADD(DAY, -27, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Ổ cắm điện trong phòng bị lỏng.', N'Cơ sở vật chất', N'Chờ xử lý', N'20241448'),
(707, 116, DATEADD(MINUTE, 1053, DATEADD(DAY, -7, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Quạt trần kêu to khi chạy.', N'Bảo dưỡng', N'Đang xử lý', N'20242973'),
(708, 118, DATEADD(MINUTE, 1227, DATEADD(DAY, -47, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Xin gia hạn thời gian đóng cửa KTX buổi tối.', N'Khác', N'Đã xử lý', N'20246439'),
(709, 112, DATEADD(MINUTE, 516, DATEADD(DAY, -16, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đèn hành lang bị hỏng gây mất an toàn.', N'An ninh', N'Đang xử lý', N'20245318'),
(710, 110, DATEADD(MINUTE, 719, DATEADD(DAY, -5, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đèn hành lang bị hỏng gây mất an toàn.', N'An ninh', N'Đang xử lý', N'20244272'),
(711, NULL, DATEADD(MINUTE, 712, DATEADD(DAY, -20, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đề nghị lắp thêm chỗ phơi quần áo.', N'Khác', N'Chờ xử lý', N'20241732'),
(712, 116, DATEADD(MINUTE, 1017, DATEADD(DAY, -18, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Điều hòa không mát, mong được bảo dưỡng.', N'Bảo dưỡng', N'Đã xử lý', N'20244020'),
(713, NULL, DATEADD(MINUTE, 522, DATEADD(DAY, -15, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Bóng đèn phòng bị cháy, xin được thay.', N'Cơ sở vật chất', N'Chờ xử lý', N'20247057'),
(714, NULL, DATEADD(MINUTE, 636, DATEADD(DAY, -5, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Ổ cắm điện trong phòng bị lỏng.', N'Cơ sở vật chất', N'Chờ xử lý', N'20244311'),
(715, 115, DATEADD(MINUTE, 611, DATEADD(DAY, -17, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Bình nóng lạnh không lên nhiệt.', N'Bảo dưỡng', N'Đã xử lý', N'20242281'),
(716, NULL, DATEADD(MINUTE, 1263, DATEADD(DAY, -56, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Thùng rác đầy không có người thu gom.', N'Vệ sinh', N'Chờ xử lý', N'20244071'),
(717, 115, DATEADD(MINUTE, 781, DATEADD(DAY, -48, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Điều hòa không mát, mong được bảo dưỡng.', N'Bảo dưỡng', N'Đã xử lý', N'20248804'),
(718, 116, DATEADD(MINUTE, 697, DATEADD(DAY, -28, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Quạt trần kêu to khi chạy.', N'Bảo dưỡng', N'Đã xử lý', N'20242414'),
(719, 115, DATEADD(MINUTE, 1234, DATEADD(DAY, -3, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Vòi nước phòng tắm bị rò rỉ.', N'Cơ sở vật chất', N'Đang xử lý', N'20245779'),
(720, NULL, DATEADD(MINUTE, 1214, DATEADD(DAY, -40, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Bóng đèn phòng bị cháy, xin được thay.', N'Cơ sở vật chất', N'Chờ xử lý', N'20246154');
SET IDENTITY_INSERT dbo.feedback OFF;

-- 11. RA_VAO (801-820) - lich su ra/vao do bao ve ghi nhan (30 ngay gan nhat)
SET IDENTITY_INSERT dbo.ra_vao ON;
INSERT INTO dbo.ra_vao (record_id, building_id, recorded_by, record_time, person_name, reason, type, vehicle_plate) VALUES
(801, 101, 110, DATEADD(MINUTE, 1145, DATEADD(DAY, -21, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Nguyễn Minh Quân', NULL, N'Vào', NULL),
(802, 101, 110, DATEADD(MINUTE, 1302, DATEADD(DAY, -6, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Trần Thị Thu Hà', NULL, N'Vào', NULL),
(803, 101, 110, DATEADD(MINUTE, 600, DATEADD(DAY, -14, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Lê Hoàng Long', NULL, N'Ra', NULL),
(804, 101, 110, DATEADD(MINUTE, 382, DATEADD(DAY, -30, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Phạm Thị Mai Anh', N'Đi học buổi tối', N'Ra', NULL),
(805, 101, 110, DATEADD(MINUTE, 1024, DATEADD(DAY, -14, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Hoàng Văn Tùng', N'Đi làm thêm', N'Ra', NULL),
(806, 101, 110, DATEADD(MINUTE, 772, DATEADD(DAY, -10, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Vũ Thị Ngọc Ánh', N'Đi học buổi tối', N'Ra', N'29-H1 796.51'),
(807, 101, 110, DATEADD(MINUTE, 768, DATEADD(DAY, -26, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đặng Quốc Bảo', NULL, N'Vào', N'29-H1 311.69'),
(808, 101, 110, DATEADD(MINUTE, 1276, DATEADD(DAY, -15, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Bùi Thị Phương Thảo', N'Khách tới thăm', N'Vào', N'29-M5 877.96'),
(809, 101, 110, DATEADD(MINUTE, 1071, DATEADD(DAY, -11, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đỗ Đức Mạnh', N'Ra ngoài mua đồ', N'Ra', NULL),
(810, 101, 110, DATEADD(MINUTE, 1237, DATEADD(DAY, -2, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Ngô Thị Hồng Nhung', N'Khách tới thăm', N'Vào', NULL),
(811, 102, 111, DATEADD(MINUTE, 841, DATEADD(DAY, -25, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Dương Văn Khánh', N'Ra ngoài mua đồ', N'Ra', NULL),
(812, 102, 111, DATEADD(MINUTE, 1331, DATEADD(DAY, -20, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Lý Thị Thanh Huyền', N'Khách tới thăm', N'Ra', N'29-B2 758.60'),
(813, 102, 111, DATEADD(MINUTE, 322, DATEADD(DAY, -24, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Phan Đình Hiếu', N'Ra ngoài mua đồ', N'Ra', NULL),
(814, 102, 111, DATEADD(MINUTE, 1401, DATEADD(DAY, -15, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Võ Thị Kim Chi', N'Ra ngoài mua đồ', N'Ra', NULL),
(815, 102, 111, DATEADD(MINUTE, 1018, DATEADD(DAY, -19, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Đinh Công Thành', N'Đi làm thêm', N'Ra', NULL),
(816, 102, 111, DATEADD(MINUTE, 771, DATEADD(DAY, -10, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Trịnh Thị Lan Hương', N'Khách tới thăm', N'Ra', NULL),
(817, 102, 111, DATEADD(MINUTE, 813, DATEADD(DAY, -1, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Hồ Việt Anh', N'Đi học buổi tối', N'Ra', N'29-M5 228.15'),
(818, 102, 111, DATEADD(MINUTE, 424, DATEADD(DAY, -13, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Mai Thị Thùy Linh', NULL, N'Vào', NULL),
(819, 103, 112, DATEADD(MINUTE, 1430, DATEADD(DAY, -12, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Cao Xuân Trường', N'Đi học buổi tối', N'Vào', NULL),
(820, 103, 112, DATEADD(MINUTE, 1326, DATEADD(DAY, -2, CAST(CAST(GETDATE() AS date) AS datetime2))), N'Lương Thị Diệu Linh', NULL, N'Vào', N'29-K9 278.70');
SET IDENTITY_INSERT dbo.ra_vao OFF;

-- 12. So dien thoai phu (ElementCollection)
INSERT INTO dbo.student_phone (student_id, phone) VALUES
(N'20244905', N'0864243430'),
(N'20244252', N'0987708895'),
(N'20245650', N'0369596450'),
(N'20243458', N'0393097589'),
(N'20248670', N'0932864562'),
(N'20241448', N'0767958179'),
(N'20242973', N'0355849396'),
(N'20246439', N'0866272755');
INSERT INTO dbo.staff_phone (staff_id, phone) VALUES
(101, N'0819584652'),
(102, N'0832572147'),
(103, N'0394264551'),
(104, N'0788869256'),
(105, N'0352122544'),
(106, N'0379035946'),
(107, N'0969168444'),
(108, N'0912566227');


-- Bat lai trigger
ENABLE TRIGGER ALL ON dbo.receipt;
ENABLE TRIGGER ALL ON dbo.invoice;

COMMIT TRAN;
PRINT N'>> Seed data CHAN THUC nap thanh cong.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRAN;
    PRINT N'>> LOI seed data: ' + ERROR_MESSAGE();
    THROW;
END CATCH
GO