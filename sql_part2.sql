-- ============================================================
-- SCRIPT PHAN 2: KIEN TRUC NANG CAO - QLKTX IT3290
-- Chay AFTER khi Spring Boot da khoi dong lan dau (tables da duoc Hibernate tao)
-- Dung cho: SQL Server (QLKTX database)
-- ============================================================

USE QLKTX;
GO

-- ============================================================
-- 1. BANG ROLE / PERMISSION / ROLE_PERMISSION (RBAC)
-- ============================================================

IF OBJECT_ID('dbo.role_permission', 'U') IS NOT NULL DROP TABLE dbo.role_permission;
IF OBJECT_ID('dbo.permission', 'U') IS NOT NULL DROP TABLE dbo.permission;
IF OBJECT_ID('dbo.role', 'U') IS NOT NULL DROP TABLE dbo.role;
GO

CREATE TABLE dbo.role (
    role_code   NVARCHAR(50)  NOT NULL PRIMARY KEY,
    description NVARCHAR(200) NULL
);

CREATE TABLE dbo.permission (
    perm_code   NVARCHAR(100) NOT NULL PRIMARY KEY,
    description NVARCHAR(200) NULL
);

CREATE TABLE dbo.role_permission (
    role_code  NVARCHAR(50)  NOT NULL REFERENCES dbo.role(role_code) ON DELETE CASCADE,
    perm_code  NVARCHAR(100) NOT NULL REFERENCES dbo.permission(perm_code) ON DELETE CASCADE,
    PRIMARY KEY (role_code, perm_code)
);
GO

-- Danh sach role
INSERT INTO dbo.role VALUES
('ADMIN',    N'Quan tri vien he thong'),
('USER',     N'Sinh vien'),
('QUANLY',   N'Quan ly toa nha'),
('THUNGAN',  N'Thu ngan'),
('BAOVE',    N'Bao ve'),
('VESINH',   N'Ve sinh'),
('BAODUONG', N'Bao duong CSVC'),
('CSKH',     N'Cham soc khach hang'),
('PHUHUYNH', N'Phu huynh');

-- Danh sach permission
INSERT INTO dbo.permission VALUES
-- Sinh vien
('STUDENT_VIEW',          N'Xem thong tin sinh vien'),
('STUDENT_CREATE',        N'Tao sinh vien moi'),
('STUDENT_UPDATE',        N'Cap nhat sinh vien'),
('STUDENT_DELETE',        N'Xoa sinh vien'),
-- Phong
('ROOM_VIEW',             N'Xem phong'),
('ROOM_CREATE',           N'Tao phong moi'),
('ROOM_UPDATE',           N'Cap nhat phong'),
('ROOM_DELETE',           N'Xoa phong'),
('ROOM_TRANSFER',         N'Chuyen phong sinh vien'),
-- Toa nha
('BUILDING_VIEW',         N'Xem toa nha'),
('BUILDING_MANAGE',       N'Quan ly toa nha'),
-- Hop dong
('CONTRACT_VIEW',         N'Xem hop dong'),
('CONTRACT_CREATE',       N'Tao hop dong'),
('CONTRACT_UPDATE',       N'Cap nhat hop dong'),
('CONTRACT_DELETE',       N'Xoa hop dong'),
('CONTRACT_APPROVE',      N'Duyet hop dong'),
('CONTRACT_CANCEL',       N'Huy hop dong'),
-- Hoa don
('INVOICE_VIEW',          N'Xem hoa don'),
('INVOICE_CREATE',        N'Tao hoa don'),
('INVOICE_UPDATE',        N'Cap nhat hoa don'),
('INVOICE_DELETE',        N'Xoa hoa don'),
-- Phieu thu
('RECEIPT_VIEW',          N'Xem phieu thu'),
('RECEIPT_CREATE',        N'Tao phieu thu'),
('RECEIPT_DELETE',        N'Xoa phieu thu'),
('RECEIPT_PAY',           N'Thanh toan phieu thu'),
-- Nhan vien
('STAFF_VIEW',            N'Xem nhan vien'),
('STAFF_MANAGE',          N'Quan ly nhan vien'),
-- Thiet bi
('EQUIP_VIEW',            N'Xem thiet bi'),
('EQUIP_MANAGE',          N'Quan ly thiet bi'),
('EQUIP_STATUS_UPDATE',   N'Cap nhat trang thai thiet bi'),
-- Phan hoi
('FEEDBACK_VIEW_ALL',     N'Xem tat ca phan hoi'),
('FEEDBACK_VIEW_ASSIGNED',N'Xem phan hoi duoc giao'),
('FEEDBACK_STATUS_UPDATE',N'Cap nhat trang thai phan hoi'),
('FEEDBACK_ASSIGN',       N'Phan cong xu ly phan hoi'),
-- Ra vao
('RAVAO_VIEW',            N'Xem lich su ra vao'),
('RAVAO_CREATE',          N'Ghi nhan ra vao'),
('RAVAO_DELETE',          N'Xoa ban ghi ra vao'),
-- Phu huynh
('PARENT_VIEW',           N'Xem thong tin phu huynh'),
('PARENT_MANAGE',         N'Quan ly phu huynh'),
-- Tai khoan
('ACCOUNT_DISABLE',       N'Vo hieu hoa tai khoan');

-- Phan quyen theo role
INSERT INTO dbo.role_permission VALUES
-- ADMIN: toan quyen
('ADMIN','STUDENT_VIEW'),  ('ADMIN','STUDENT_CREATE'), ('ADMIN','STUDENT_UPDATE'), ('ADMIN','STUDENT_DELETE'),
('ADMIN','ROOM_VIEW'),     ('ADMIN','ROOM_CREATE'),    ('ADMIN','ROOM_UPDATE'),    ('ADMIN','ROOM_DELETE'),    ('ADMIN','ROOM_TRANSFER'),
('ADMIN','BUILDING_VIEW'), ('ADMIN','BUILDING_MANAGE'),
('ADMIN','CONTRACT_VIEW'), ('ADMIN','CONTRACT_CREATE'),('ADMIN','CONTRACT_UPDATE'),('ADMIN','CONTRACT_DELETE'),
('ADMIN','CONTRACT_APPROVE'),('ADMIN','CONTRACT_CANCEL'),
('ADMIN','INVOICE_VIEW'),  ('ADMIN','INVOICE_CREATE'), ('ADMIN','INVOICE_UPDATE'), ('ADMIN','INVOICE_DELETE'),
('ADMIN','RECEIPT_VIEW'),  ('ADMIN','RECEIPT_CREATE'), ('ADMIN','RECEIPT_DELETE'), ('ADMIN','RECEIPT_PAY'),
('ADMIN','STAFF_VIEW'),    ('ADMIN','STAFF_MANAGE'),
('ADMIN','EQUIP_VIEW'),    ('ADMIN','EQUIP_MANAGE'),   ('ADMIN','EQUIP_STATUS_UPDATE'),
('ADMIN','FEEDBACK_VIEW_ALL'),('ADMIN','FEEDBACK_STATUS_UPDATE'),('ADMIN','FEEDBACK_ASSIGN'),
('ADMIN','RAVAO_VIEW'),    ('ADMIN','RAVAO_CREATE'),   ('ADMIN','RAVAO_DELETE'),
('ADMIN','PARENT_VIEW'),   ('ADMIN','PARENT_MANAGE'),  ('ADMIN','ACCOUNT_DISABLE'),
-- USER (Sinh vien)
('USER','STUDENT_VIEW'),   ('USER','CONTRACT_VIEW'),   ('USER','RECEIPT_VIEW'),    ('USER','RECEIPT_PAY'),
('USER','EQUIP_VIEW'),     ('USER','FEEDBACK_VIEW_ASSIGNED'),('USER','FEEDBACK_STATUS_UPDATE'),
-- QUANLY
('QUANLY','STUDENT_VIEW'), ('QUANLY','ROOM_VIEW'),     ('QUANLY','ROOM_CREATE'),   ('QUANLY','ROOM_UPDATE'),
('QUANLY','ROOM_DELETE'),  ('QUANLY','ROOM_TRANSFER'),
('QUANLY','BUILDING_VIEW'),('QUANLY','CONTRACT_VIEW'), ('QUANLY','CONTRACT_APPROVE'),('QUANLY','CONTRACT_CANCEL'),
('QUANLY','INVOICE_VIEW'), ('QUANLY','RECEIPT_VIEW'),
('QUANLY','STAFF_VIEW'),   ('QUANLY','STAFF_MANAGE'),
('QUANLY','FEEDBACK_VIEW_ALL'),('QUANLY','FEEDBACK_STATUS_UPDATE'),
-- THUNGAN
('THUNGAN','INVOICE_VIEW'),('THUNGAN','INVOICE_CREATE'),('THUNGAN','INVOICE_UPDATE'),('THUNGAN','INVOICE_DELETE'),
('THUNGAN','RECEIPT_VIEW'),('THUNGAN','RECEIPT_CREATE'),('THUNGAN','RECEIPT_DELETE'),('THUNGAN','RECEIPT_PAY'),
-- BAOVE
('BAOVE','STUDENT_VIEW'),  ('BAOVE','RAVAO_VIEW'),     ('BAOVE','RAVAO_CREATE'),   ('BAOVE','RAVAO_DELETE'),
('BAOVE','FEEDBACK_VIEW_ASSIGNED'),('BAOVE','FEEDBACK_STATUS_UPDATE'),
-- VESINH
('VESINH','FEEDBACK_VIEW_ASSIGNED'),('VESINH','FEEDBACK_STATUS_UPDATE'),
-- BAODUONG
('BAODUONG','EQUIP_VIEW'), ('BAODUONG','EQUIP_STATUS_UPDATE'),
('BAODUONG','FEEDBACK_VIEW_ASSIGNED'),('BAODUONG','FEEDBACK_STATUS_UPDATE'),
-- CSKH
('CSKH','FEEDBACK_VIEW_ALL'),('CSKH','FEEDBACK_ASSIGN'),('CSKH','FEEDBACK_STATUS_UPDATE'),
-- PHUHUYNH
('PHUHUYNH','STUDENT_VIEW'),('PHUHUYNH','CONTRACT_VIEW'),('PHUHUYNH','RECEIPT_VIEW'),('PHUHUYNH','PARENT_VIEW');
GO

-- ============================================================
-- 2. CHI SO (INDEXES)
-- ============================================================

-- account
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_account_role')
    CREATE INDEX idx_account_role ON dbo.account(role);

-- student
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_student_room')
    CREATE INDEX idx_student_room ON dbo.student(room_id);

-- room
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_room_building')
    CREATE INDEX idx_room_building ON dbo.room(building_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_room_status')
    CREATE INDEX idx_room_status ON dbo.room(status);

-- hop_dong
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_hopdong_student')
    CREATE INDEX idx_hopdong_student ON dbo.hop_dong(student_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_hopdong_room')
    CREATE INDEX idx_hopdong_room ON dbo.hop_dong(room_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_hopdong_status')
    CREATE INDEX idx_hopdong_status ON dbo.hop_dong(status);

-- hoa_don
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_hoadon_room')
    CREATE INDEX idx_hoadon_room ON dbo.hoa_don(room_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_hoadon_status')
    CREATE INDEX idx_hoadon_status ON dbo.hoa_don(status);

-- phieu_thu
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_phieuthu_student')
    CREATE INDEX idx_phieuthu_student ON dbo.phieu_thu(student_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_phieuthu_invoice')
    CREATE INDEX idx_phieuthu_invoice ON dbo.phieu_thu(invoice_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_phieuthu_status')
    CREATE INDEX idx_phieuthu_status ON dbo.phieu_thu(status);

-- phan_hoi
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_phanhoi_student')
    CREATE INDEX idx_phanhoi_student ON dbo.phan_hoi(student_id);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_phanhoi_status')
    CREATE INDEX idx_phanhoi_status ON dbo.phan_hoi(status);

-- audit_log
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_auditlog_table')
    CREATE INDEX idx_auditlog_table ON dbo.audit_log(table_name);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name='idx_auditlog_changed_at')
    CREATE INDEX idx_auditlog_changed_at ON dbo.audit_log(changed_at DESC);
GO

-- ============================================================
-- 3. VIEWS BAO CAO
-- ============================================================

-- 3a. Tong hop hoa don + phieu thu theo toa nha
IF OBJECT_ID('dbo.v_hoadon_tong', 'V') IS NOT NULL DROP VIEW dbo.v_hoadon_tong;
GO
CREATE VIEW dbo.v_hoadon_tong AS
SELECT
    tn.building_id,
    tn.building_name,
    r.room_id,
    r.room_name,
    hd.invoice_id,
    hd.invoice_type,
    hd.amount,
    hd.status        AS invoice_status,
    hd.due_date,
    COUNT(pt.receipt_id) AS so_phieu_thu,
    COALESCE(SUM(CASE WHEN pt.status = 'PAID' THEN pt.amount_due ELSE 0 END), 0) AS tong_da_thu,
    COALESCE(SUM(CASE WHEN pt.status = 'UNPAID' THEN pt.amount_due ELSE 0 END), 0) AS tong_chua_thu
FROM dbo.hoa_don hd
JOIN dbo.room r ON hd.room_id = r.room_id
LEFT JOIN dbo.toa_nha tn ON r.building_id = tn.building_id
LEFT JOIN dbo.phieu_thu pt ON pt.invoice_id = hd.invoice_id
GROUP BY tn.building_id, tn.building_name, r.room_id, r.room_name,
         hd.invoice_id, hd.invoice_type, hd.amount, hd.status, hd.due_date;
GO

-- 3b. Cong suat phong theo toa
IF OBJECT_ID('dbo.v_cong_suat_phong', 'V') IS NOT NULL DROP VIEW dbo.v_cong_suat_phong;
GO
CREATE VIEW dbo.v_cong_suat_phong AS
SELECT
    tn.building_id,
    tn.building_name,
    r.room_id,
    r.room_name,
    r.capacity,
    r.status,
    r.price,
    COUNT(s.student_id) AS so_sinh_vien,
    CAST(COUNT(s.student_id) AS FLOAT) / NULLIF(r.capacity, 0) * 100 AS ty_le_ly
FROM dbo.room r
LEFT JOIN dbo.toa_nha tn ON r.building_id = tn.building_id
LEFT JOIN dbo.student s ON s.room_id = r.room_id
GROUP BY tn.building_id, tn.building_name, r.room_id, r.room_name, r.capacity, r.status, r.price;
GO

-- 3c. Tong so phieu thu chua thanh toan theo sinh vien
IF OBJECT_ID('dbo.v_no_sinh_vien', 'V') IS NOT NULL DROP VIEW dbo.v_no_sinh_vien;
GO
CREATE VIEW dbo.v_no_sinh_vien AS
SELECT
    s.student_id,
    s.full_name,
    r.room_name,
    tn.building_name,
    COUNT(pt.receipt_id)              AS so_phieu_chua_thanh_toan,
    COALESCE(SUM(pt.amount_due), 0)  AS tong_no
FROM dbo.student s
LEFT JOIN dbo.room r ON s.room_id = r.room_id
LEFT JOIN dbo.toa_nha tn ON r.building_id = tn.building_id
LEFT JOIN dbo.phieu_thu pt ON pt.student_id = s.student_id AND pt.status = 'UNPAID'
GROUP BY s.student_id, s.full_name, r.room_name, tn.building_name;
GO

-- 3d. Log hoat dong gan nhat (30 ngay)
IF OBJECT_ID('dbo.v_recent_audit', 'V') IS NOT NULL DROP VIEW dbo.v_recent_audit;
GO
CREATE VIEW dbo.v_recent_audit AS
SELECT TOP 1000
    log_id, table_name, record_id, action, changed_by, changed_at, old_value, new_value
FROM dbo.audit_log
WHERE changed_at >= DATEADD(DAY, -30, GETDATE())
ORDER BY changed_at DESC;
GO

-- ============================================================
-- 4. STORED PROCEDURES
-- ============================================================

-- 4a. Tao hoa don moi (ADMIN / THUNGAN / QUANLY)
IF OBJECT_ID('dbo.sp_CreateHoaDon', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_CreateHoaDon;
GO
CREATE PROCEDURE dbo.sp_CreateHoaDon
    @room_id        INT,
    @invoice_type   NVARCHAR(100),
    @amount         DECIMAL(18,2),
    @due_date       DATE,
    @status         NVARCHAR(50) = N'UNPAID',
    @created_by     NVARCHAR(100),
    @new_invoice_id INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.hoa_don (room_id, invoice_type, amount, due_date, status)
    VALUES (@room_id, @invoice_type, @amount, @due_date, @status);

    SET @new_invoice_id = SCOPE_IDENTITY();

    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, new_value)
    VALUES ('hoa_don', CAST(@new_invoice_id AS NVARCHAR),
            'CREATE', @created_by, GETDATE(),
            CONCAT('room=', @room_id, ' type=', @invoice_type, ' amount=', @amount));
END;
GO

-- 4b. Tao phieu thu moi
IF OBJECT_ID('dbo.sp_CreatePhieuThu', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_CreatePhieuThu;
GO
CREATE PROCEDURE dbo.sp_CreatePhieuThu
    @student_id     NVARCHAR(50),
    @invoice_id     INT,
    @amount_due     DECIMAL(18,2),
    @status         NVARCHAR(50) = N'UNPAID',
    @created_by     NVARCHAR(100),
    @new_receipt_id INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.phieu_thu (student_id, invoice_id, amount_due, status)
    VALUES (@student_id, @invoice_id, @amount_due, @status);

    SET @new_receipt_id = SCOPE_IDENTITY();

    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, new_value)
    VALUES ('phieu_thu', CAST(@new_receipt_id AS NVARCHAR),
            'CREATE', @created_by, GETDATE(),
            CONCAT('student=', @student_id, ' invoice=', @invoice_id, ' amount=', @amount_due));
END;
GO

-- 4c. Xac nhan thanh toan phieu thu
IF OBJECT_ID('dbo.sp_ConfirmPayment', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_ConfirmPayment;
GO
CREATE PROCEDURE dbo.sp_ConfirmPayment
    @receipt_id  INT,
    @paid_by     NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @old_status NVARCHAR(50);

    SELECT @old_status = status FROM dbo.phieu_thu WHERE receipt_id = @receipt_id;

    IF @old_status = 'PAID'
    BEGIN
        RAISERROR(N'Phieu thu nay da duoc thanh toan.', 16, 1);
        RETURN;
    END

    UPDATE dbo.phieu_thu
    SET status = 'PAID', payment_date = GETDATE()
    WHERE receipt_id = @receipt_id;

    -- Tu dong cap nhat hoa don neu tat ca phieu thu da duoc thanh toan
    DECLARE @invoice_id INT;
    SELECT @invoice_id = invoice_id FROM dbo.phieu_thu WHERE receipt_id = @receipt_id;

    IF NOT EXISTS (
        SELECT 1 FROM dbo.phieu_thu
        WHERE invoice_id = @invoice_id AND status != 'PAID'
    )
    BEGIN
        UPDATE dbo.hoa_don SET status = 'PAID' WHERE invoice_id = @invoice_id;
    END

    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, old_value, new_value)
    VALUES ('phieu_thu', CAST(@receipt_id AS NVARCHAR),
            'UPDATE', @paid_by, GETDATE(), @old_status, 'PAID');
END;
GO

-- 4d. Xoa phong (kiem tra rac buoc)
IF OBJECT_ID('dbo.sp_DeletePhong', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_DeletePhong;
GO
CREATE PROCEDURE dbo.sp_DeletePhong
    @room_id    INT,
    @deleted_by NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @room_name NVARCHAR(100);
    SELECT @room_name = room_name FROM dbo.room WHERE room_id = @room_id;

    IF @room_name IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay phong.', 16, 1);
        RETURN;
    END

    -- Xoa sinh vien khoi phong
    UPDATE dbo.student SET room_id = NULL WHERE room_id = @room_id;

    -- Xoa hop dong
    DELETE FROM dbo.hop_dong WHERE room_id = @room_id;

    -- Xoa phong
    DELETE FROM dbo.room WHERE room_id = @room_id;

    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, old_value)
    VALUES ('room', CAST(@room_id AS NVARCHAR),
            'DELETE', @deleted_by, GETDATE(), @room_name);
END;
GO

-- 4e. Vo hieu hoa tai khoan (soft-delete)
IF OBJECT_ID('dbo.sp_DisableAccount', 'P') IS NOT NULL DROP PROCEDURE dbo.sp_DisableAccount;
GO
CREATE PROCEDURE dbo.sp_DisableAccount
    @username   NVARCHAR(100),
    @admin_user NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.account
    SET deleted = 1, token_version = token_version + 1
    WHERE username = @username;

    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, old_value, new_value)
    VALUES ('account', @username, 'UPDATE', @admin_user, GETDATE(), 'active', 'disabled');
END;
GO

-- 4f. Lay phong trong theo toa (cho QUANLY)
IF OBJECT_ID('dbo.sp_GetAvailableRoomsByBuilding', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_GetAvailableRoomsByBuilding;
GO
CREATE PROCEDURE dbo.sp_GetAvailableRoomsByBuilding
    @building_id INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT r.room_id, r.room_name, r.capacity, r.price, r.status,
           COUNT(s.student_id) AS so_sinh_vien
    FROM dbo.room r
    LEFT JOIN dbo.student s ON s.room_id = r.room_id
    WHERE r.building_id = @building_id
      AND r.status != N'Hết chỗ'
    GROUP BY r.room_id, r.room_name, r.capacity, r.price, r.status
    HAVING COUNT(s.student_id) < r.capacity
    ORDER BY r.room_name;
END;
GO

-- 4g. Bao cao cong no sinh vien theo toa
IF OBJECT_ID('dbo.sp_ReportDebtByBuilding', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ReportDebtByBuilding;
GO
CREATE PROCEDURE dbo.sp_ReportDebtByBuilding
    @building_id INT = NULL  -- NULL = tat ca toa
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        tn.building_id,
        tn.building_name,
        s.student_id,
        s.full_name,
        COUNT(pt.receipt_id)             AS so_phieu_chua_thanh_toan,
        COALESCE(SUM(pt.amount_due), 0) AS tong_no
    FROM dbo.student s
    JOIN dbo.room r ON s.room_id = r.room_id
    JOIN dbo.toa_nha tn ON r.building_id = tn.building_id
    JOIN dbo.phieu_thu pt ON pt.student_id = s.student_id AND pt.status = 'UNPAID'
    WHERE (@building_id IS NULL OR tn.building_id = @building_id)
    GROUP BY tn.building_id, tn.building_name, s.student_id, s.full_name
    ORDER BY tong_no DESC;
END;
GO

-- ============================================================
-- 5. TRIGGERS
-- ============================================================

-- 5a. Audit log khi cap nhat hoa don
IF OBJECT_ID('dbo.trg_HoaDon_Audit', 'TR') IS NOT NULL DROP TRIGGER dbo.trg_HoaDon_Audit;
GO
CREATE TRIGGER dbo.trg_HoaDon_Audit
ON dbo.hoa_don
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, old_value, new_value)
    SELECT
        'hoa_don',
        CAST(i.invoice_id AS NVARCHAR),
        'UPDATE',
        SYSTEM_USER,
        GETDATE(),
        CONCAT('status=', d.status, ' amount=', d.amount),
        CONCAT('status=', i.status, ' amount=', i.amount)
    FROM inserted i
    JOIN deleted d ON i.invoice_id = d.invoice_id
    WHERE i.status != d.status OR i.amount != d.amount;
END;
GO

-- 5b. Audit log khi xoa phieu thu
IF OBJECT_ID('dbo.trg_PhieuThu_DeleteAudit', 'TR') IS NOT NULL DROP TRIGGER dbo.trg_PhieuThu_DeleteAudit;
GO
CREATE TRIGGER dbo.trg_PhieuThu_DeleteAudit
ON dbo.phieu_thu
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, old_value)
    SELECT
        'phieu_thu',
        CAST(d.receipt_id AS NVARCHAR),
        'DELETE',
        SYSTEM_USER,
        GETDATE(),
        CONCAT('student=', d.student_id, ' amount=', d.amount_due, ' status=', d.status)
    FROM deleted d;
END;
GO

-- 5c. Audit log khi cap nhat tai khoan (doi mat khau, doi role)
IF OBJECT_ID('dbo.trg_Account_Audit', 'TR') IS NOT NULL DROP TRIGGER dbo.trg_Account_Audit;
GO
CREATE TRIGGER dbo.trg_Account_Audit
ON dbo.account
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Chi ghi log khi doi role hoac deleted
    IF UPDATE(role) OR UPDATE(deleted)
    BEGIN
        INSERT INTO dbo.audit_log (table_name, record_id, action, changed_by, changed_at, old_value, new_value)
        SELECT
            'account',
            i.username,
            'UPDATE',
            SYSTEM_USER,
            GETDATE(),
            CONCAT('role=', d.role, ' deleted=', CAST(d.deleted AS NVARCHAR)),
            CONCAT('role=', i.role, ' deleted=', CAST(i.deleted AS NVARCHAR))
        FROM inserted i
        JOIN deleted d ON i.username = d.username;
    END
END;
GO

-- 5d. Tu dong tao phieu thu khi sinh them hoa don (neu co sinh vien trong phong)
IF OBJECT_ID('dbo.trg_AutoCreatePhieuThu', 'TR') IS NOT NULL DROP TRIGGER dbo.trg_AutoCreatePhieuThu;
GO
CREATE TRIGGER dbo.trg_AutoCreatePhieuThu
ON dbo.hoa_don
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.phieu_thu (student_id, invoice_id, amount_due, status)
    SELECT
        s.student_id,
        i.invoice_id,
        i.amount,
        'UNPAID'
    FROM inserted i
    JOIN dbo.room r ON r.room_id = i.room_id
    JOIN dbo.student s ON s.room_id = r.room_id;
END;
GO

-- ============================================================
-- 6. KIEM TRA KET QUA
-- ============================================================
SELECT 'ROLES'       AS loai, COUNT(*) AS so_luong FROM dbo.role
UNION ALL
SELECT 'PERMISSIONS', COUNT(*) FROM dbo.permission
UNION ALL
SELECT 'ROLE_PERMS',  COUNT(*) FROM dbo.role_permission
UNION ALL
SELECT 'INDEXES (chi muc tao them)',
       COUNT(*) FROM sys.indexes
       WHERE name LIKE 'idx_%'
         AND OBJECT_NAME(object_id) IN
           ('account','student','room','hop_dong','hoa_don','phieu_thu','phan_hoi','audit_log');
GO

PRINT N'Script Part 2 da chay thanh cong!';
GO
