-- ============================================================
-- SCRIPT PHAN 2: KIEN TRUC NANG CAO - QLKTX IT3290
-- Chay AFTER khi Spring Boot da khoi dong lan dau
-- (Hibernate ddl-auto=create da tao het bang)
--
-- Ten bang thuc te (theo @Table annotation trong Entity):
--   account, student, room, building, contract, invoice,
--   receipt, equipment, staff, parent, feedback, ra_vao, audit_log
--   (ElementCollection: student_phone, staff_phone, parent_phone)
-- ============================================================

USE QLKTX;
GO

-- ============================================================
-- 1. BANG ROLE / PERMISSION / ROLE_PERMISSION (RBAC)
-- ============================================================

IF OBJECT_ID('dbo.role_permission','U') IS NOT NULL DROP TABLE dbo.role_permission;
IF OBJECT_ID('dbo.permission','U')      IS NOT NULL DROP TABLE dbo.permission;
IF OBJECT_ID('dbo.role','U')            IS NOT NULL DROP TABLE dbo.role;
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
    role_code NVARCHAR(50)  NOT NULL REFERENCES dbo.role(role_code) ON DELETE CASCADE,
    perm_code NVARCHAR(100) NOT NULL REFERENCES dbo.permission(perm_code) ON DELETE CASCADE,
    PRIMARY KEY (role_code, perm_code)
);
GO

INSERT INTO dbo.role VALUES
  ('ADMIN',    N'Quan tri vien'),
  ('USER',     N'Sinh vien'),
  ('QUANLY',   N'Quan ly toa nha'),
  ('THUNGAN',  N'Thu ngan'),
  ('BAOVE',    N'Bao ve'),
  ('VESINH',   N'Ve sinh'),
  ('BAODUONG', N'Bao duong CSVC'),
  ('CSKH',     N'Cham soc khach hang'),
  ('PHUHUYNH', N'Phu huynh');

INSERT INTO dbo.permission VALUES
  ('STUDENT_VIEW','Xem sinh vien'),       ('STUDENT_CREATE','Tao sinh vien'),
  ('STUDENT_UPDATE','Sua sinh vien'),     ('STUDENT_DELETE','Xoa sinh vien'),
  ('ROOM_VIEW','Xem phong'),              ('ROOM_CREATE','Tao phong'),
  ('ROOM_UPDATE','Sua phong'),            ('ROOM_DELETE','Xoa phong'),
  ('ROOM_TRANSFER','Chuyen phong'),
  ('BUILDING_VIEW','Xem toa nha'),        ('BUILDING_MANAGE','Quan ly toa nha'),
  ('CONTRACT_VIEW','Xem hop dong'),       ('CONTRACT_CREATE','Tao hop dong'),
  ('CONTRACT_UPDATE','Sua hop dong'),     ('CONTRACT_DELETE','Xoa hop dong'),
  ('CONTRACT_APPROVE','Duyet hop dong'),  ('CONTRACT_CANCEL','Huy hop dong'),
  ('INVOICE_VIEW','Xem hoa don'),         ('INVOICE_CREATE','Tao hoa don'),
  ('INVOICE_UPDATE','Sua hoa don'),       ('INVOICE_DELETE','Xoa hoa don'),
  ('RECEIPT_VIEW','Xem phieu thu'),       ('RECEIPT_CREATE','Tao phieu thu'),
  ('RECEIPT_DELETE','Xoa phieu thu'),     ('RECEIPT_PAY','Thanh toan'),
  ('EQUIP_VIEW','Xem thiet bi'),          ('EQUIP_MANAGE','Quan ly thiet bi'),
  ('EQUIP_STATUS_UPDATE','Cap nhat thiet bi'),
  ('STAFF_VIEW','Xem nhan vien'),         ('STAFF_MANAGE','Quan ly nhan vien'),
  ('FEEDBACK_VIEW_ALL','Xem tat ca PH'), ('FEEDBACK_VIEW_ASSIGNED','Xem PH duoc giao'),
  ('FEEDBACK_STATUS_UPDATE','Cap nhat PH'),('FEEDBACK_ASSIGN','Phan cong PH'),
  ('RAVAO_VIEW','Xem ra vao'),            ('RAVAO_CREATE','Ghi ra vao'),
  ('RAVAO_DELETE','Xoa ra vao'),
  ('PARENT_VIEW','Xem phu huynh'),        ('PARENT_MANAGE','Quan ly phu huynh'),
  ('ACCOUNT_MANAGE','Quan ly tai khoan'), ('ACCOUNT_DISABLE','Vo hieu tai khoan'),
  ('RECEIPT_CONFIRM','Xac nhan thanh toan'),
  ('CONTRACT_REQUEST','Yeu cau hop dong');

INSERT INTO dbo.role_permission VALUES
-- ADMIN
('ADMIN','STUDENT_VIEW'),('ADMIN','STUDENT_CREATE'),('ADMIN','STUDENT_UPDATE'),('ADMIN','STUDENT_DELETE'),
('ADMIN','ROOM_VIEW'),('ADMIN','ROOM_CREATE'),('ADMIN','ROOM_UPDATE'),('ADMIN','ROOM_DELETE'),('ADMIN','ROOM_TRANSFER'),
('ADMIN','BUILDING_VIEW'),('ADMIN','BUILDING_MANAGE'),
('ADMIN','CONTRACT_VIEW'),('ADMIN','CONTRACT_CREATE'),('ADMIN','CONTRACT_UPDATE'),('ADMIN','CONTRACT_DELETE'),
('ADMIN','CONTRACT_APPROVE'),('ADMIN','CONTRACT_CANCEL'),
('ADMIN','INVOICE_VIEW'),('ADMIN','INVOICE_CREATE'),('ADMIN','INVOICE_UPDATE'),('ADMIN','INVOICE_DELETE'),
('ADMIN','RECEIPT_VIEW'),('ADMIN','RECEIPT_CREATE'),('ADMIN','RECEIPT_DELETE'),('ADMIN','RECEIPT_PAY'),
('ADMIN','EQUIP_VIEW'),('ADMIN','EQUIP_MANAGE'),('ADMIN','EQUIP_STATUS_UPDATE'),
('ADMIN','STAFF_VIEW'),('ADMIN','STAFF_MANAGE'),
('ADMIN','FEEDBACK_VIEW_ALL'),('ADMIN','FEEDBACK_STATUS_UPDATE'),('ADMIN','FEEDBACK_ASSIGN'),
('ADMIN','RAVAO_VIEW'),('ADMIN','RAVAO_CREATE'),('ADMIN','RAVAO_DELETE'),
('ADMIN','PARENT_VIEW'),('ADMIN','PARENT_MANAGE'),('ADMIN','ACCOUNT_MANAGE'),('ADMIN','ACCOUNT_DISABLE'),
('ADMIN','RECEIPT_CONFIRM'),('ADMIN','CONTRACT_REQUEST'),
-- USER
('USER','STUDENT_VIEW'),('USER','CONTRACT_VIEW'),('USER','CONTRACT_REQUEST'),
('USER','RECEIPT_VIEW'),('USER','RECEIPT_PAY'),
('USER','EQUIP_VIEW'),
('USER','FEEDBACK_VIEW_ASSIGNED'),('USER','FEEDBACK_STATUS_UPDATE'),
-- QUANLY
('QUANLY','STUDENT_VIEW'),
('QUANLY','ROOM_VIEW'),('QUANLY','ROOM_CREATE'),('QUANLY','ROOM_UPDATE'),('QUANLY','ROOM_DELETE'),('QUANLY','ROOM_TRANSFER'),
('QUANLY','BUILDING_VIEW'),
('QUANLY','CONTRACT_VIEW'),('QUANLY','CONTRACT_APPROVE'),('QUANLY','CONTRACT_CANCEL'),
('QUANLY','INVOICE_VIEW'),('QUANLY','RECEIPT_VIEW'),('QUANLY','RECEIPT_CONFIRM'),
('QUANLY','STAFF_VIEW'),('QUANLY','STAFF_MANAGE'),
('QUANLY','FEEDBACK_VIEW_ALL'),('QUANLY','FEEDBACK_STATUS_UPDATE'),
-- THUNGAN
('THUNGAN','INVOICE_VIEW'),('THUNGAN','INVOICE_CREATE'),('THUNGAN','INVOICE_UPDATE'),('THUNGAN','INVOICE_DELETE'),
('THUNGAN','RECEIPT_VIEW'),('THUNGAN','RECEIPT_CREATE'),('THUNGAN','RECEIPT_DELETE'),('THUNGAN','RECEIPT_PAY'),
('THUNGAN','RECEIPT_CONFIRM'),
-- BAOVE
('BAOVE','STUDENT_VIEW'),
('BAOVE','RAVAO_VIEW'),('BAOVE','RAVAO_CREATE'),('BAOVE','RAVAO_DELETE'),
('BAOVE','FEEDBACK_VIEW_ASSIGNED'),('BAOVE','FEEDBACK_STATUS_UPDATE'),
-- VESINH
('VESINH','FEEDBACK_VIEW_ASSIGNED'),('VESINH','FEEDBACK_STATUS_UPDATE'),
-- BAODUONG
('BAODUONG','EQUIP_VIEW'),('BAODUONG','EQUIP_STATUS_UPDATE'),
('BAODUONG','FEEDBACK_VIEW_ASSIGNED'),('BAODUONG','FEEDBACK_STATUS_UPDATE'),
-- CSKH
('CSKH','FEEDBACK_VIEW_ALL'),('CSKH','FEEDBACK_ASSIGN'),('CSKH','FEEDBACK_STATUS_UPDATE'),
-- PHUHUYNH
('PHUHUYNH','STUDENT_VIEW'),('PHUHUYNH','CONTRACT_VIEW'),
('PHUHUYNH','RECEIPT_VIEW'),('PHUHUYNH','PARENT_VIEW');
GO

-- ============================================================
-- 2. HAM KIEM TRA QUYEN (fn_HasPermission)
-- ============================================================

IF OBJECT_ID('dbo.fn_HasPermission','FN') IS NOT NULL DROP FUNCTION dbo.fn_HasPermission;
GO
CREATE FUNCTION dbo.fn_HasPermission(@userId NVARCHAR(50), @permName NVARCHAR(100))
RETURNS BIT
AS
BEGIN
    DECLARE @role NVARCHAR(50);
    SELECT @role = role FROM dbo.account WHERE username = @userId AND deleted = 0;
    IF @role IS NULL RETURN 0;
    IF EXISTS (
        SELECT 1 FROM dbo.role_permission
        WHERE role_code = @role AND perm_code = @permName
    ) RETURN 1;
    RETURN 0;
END;
GO

-- ============================================================
-- 3. CHI SO (INDEXES)
-- ============================================================

-- account
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_account_role' AND object_id=OBJECT_ID('account'))
    CREATE INDEX idx_account_role    ON dbo.account(role);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_account_deleted' AND object_id=OBJECT_ID('account'))
    CREATE INDEX idx_account_deleted ON dbo.account(deleted);

-- student
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_student_room' AND object_id=OBJECT_ID('student'))
    CREATE INDEX idx_student_room   ON dbo.student(room_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_student_parent' AND object_id=OBJECT_ID('student'))
    CREATE INDEX idx_student_parent ON dbo.student(parent_id);

-- room
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_room_building' AND object_id=OBJECT_ID('room'))
    CREATE INDEX idx_room_building ON dbo.room(building_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_room_status' AND object_id=OBJECT_ID('room'))
    CREATE INDEX idx_room_status   ON dbo.room(status);

-- building
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_building_staff' AND object_id=OBJECT_ID('building'))
    CREATE INDEX idx_building_staff ON dbo.building(staff_id);

-- contract
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_contract_student' AND object_id=OBJECT_ID('contract'))
    CREATE INDEX idx_contract_student ON dbo.contract(student_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_contract_room' AND object_id=OBJECT_ID('contract'))
    CREATE INDEX idx_contract_room    ON dbo.contract(room_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_contract_status' AND object_id=OBJECT_ID('contract'))
    CREATE INDEX idx_contract_status  ON dbo.contract(status);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_contract_end_date' AND object_id=OBJECT_ID('contract'))
    CREATE INDEX idx_contract_end_date ON dbo.contract(end_date);

-- invoice
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_invoice_room' AND object_id=OBJECT_ID('invoice'))
    CREATE INDEX idx_invoice_room       ON dbo.invoice(room_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_invoice_status' AND object_id=OBJECT_ID('invoice'))
    CREATE INDEX idx_invoice_status     ON dbo.invoice(status);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_invoice_issue_date' AND object_id=OBJECT_ID('invoice'))
    CREATE INDEX idx_invoice_issue_date ON dbo.invoice(issue_date DESC);

-- receipt
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_receipt_student' AND object_id=OBJECT_ID('receipt'))
    CREATE INDEX idx_receipt_student     ON dbo.receipt(student_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_receipt_invoice' AND object_id=OBJECT_ID('receipt'))
    CREATE INDEX idx_receipt_invoice     ON dbo.receipt(invoice_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_receipt_status' AND object_id=OBJECT_ID('receipt'))
    CREATE INDEX idx_receipt_status      ON dbo.receipt(status);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_receipt_payment_date' AND object_id=OBJECT_ID('receipt'))
    CREATE INDEX idx_receipt_payment_date ON dbo.receipt(payment_date DESC);

-- equipment
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_equipment_room' AND object_id=OBJECT_ID('equipment'))
    CREATE INDEX idx_equipment_room   ON dbo.equipment(room_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_equipment_status' AND object_id=OBJECT_ID('equipment'))
    CREATE INDEX idx_equipment_status ON dbo.equipment(status);

-- staff
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_staff_supervisor' AND object_id=OBJECT_ID('staff'))
    CREATE INDEX idx_staff_supervisor         ON dbo.staff(supervisor_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_staff_assigned_building' AND object_id=OBJECT_ID('staff'))
    CREATE INDEX idx_staff_assigned_building  ON dbo.staff(assigned_building_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_staff_position' AND object_id=OBJECT_ID('staff'))
    CREATE INDEX idx_staff_position           ON dbo.staff(position);

-- feedback
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_feedback_student' AND object_id=OBJECT_ID('feedback'))
    CREATE INDEX idx_feedback_student       ON dbo.feedback(student_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_feedback_status' AND object_id=OBJECT_ID('feedback'))
    CREATE INDEX idx_feedback_status        ON dbo.feedback(status);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_feedback_category' AND object_id=OBJECT_ID('feedback'))
    CREATE INDEX idx_feedback_category      ON dbo.feedback(category);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_feedback_assigned_staff' AND object_id=OBJECT_ID('feedback'))
    CREATE INDEX idx_feedback_assigned_staff ON dbo.feedback(assigned_staff_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_feedback_created_at' AND object_id=OBJECT_ID('feedback'))
    CREATE INDEX idx_feedback_created_at    ON dbo.feedback(created_at DESC);

-- ra_vao
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_ravao_building' AND object_id=OBJECT_ID('ra_vao'))
    CREATE INDEX idx_ravao_building    ON dbo.ra_vao(building_id);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_ravao_recorded_by' AND object_id=OBJECT_ID('ra_vao'))
    CREATE INDEX idx_ravao_recorded_by ON dbo.ra_vao(recorded_by);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_ravao_record_time' AND object_id=OBJECT_ID('ra_vao'))
    CREATE INDEX idx_ravao_record_time ON dbo.ra_vao(record_time DESC);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_ravao_type' AND object_id=OBJECT_ID('ra_vao'))
    CREATE INDEX idx_ravao_type        ON dbo.ra_vao(type);

-- audit_log
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_audit_table' AND object_id=OBJECT_ID('audit_log'))
    CREATE INDEX idx_audit_table      ON dbo.audit_log(table_name);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_audit_changed_at' AND object_id=OBJECT_ID('audit_log'))
    CREATE INDEX idx_audit_changed_at ON dbo.audit_log(changed_at DESC);
IF NOT EXISTS(SELECT 1 FROM sys.indexes WHERE name='idx_audit_changed_by' AND object_id=OBJECT_ID('audit_log'))
    CREATE INDEX idx_audit_changed_by ON dbo.audit_log(changed_by);
GO

-- ============================================================
-- 3. VIEWS BAO CAO
-- ============================================================

-- 3a. Dashboard tong hop (dem so luong chinh)
IF OBJECT_ID('dbo.v_dashboard_stats','V') IS NOT NULL DROP VIEW dbo.v_dashboard_stats;
GO
CREATE VIEW dbo.v_dashboard_stats AS
SELECT
    (SELECT COUNT(*) FROM dbo.student)                                          AS total_students,
    (SELECT COUNT(*) FROM dbo.room)                                             AS total_rooms,
    (SELECT COUNT(*) FROM dbo.room WHERE status = N'Trống')                     AS empty_rooms,
    (SELECT COUNT(*) FROM dbo.building)                                         AS total_buildings,
    (SELECT COUNT(*) FROM dbo.staff)                                            AS total_staff,
    (SELECT COUNT(*) FROM dbo.contract WHERE status NOT IN (N'Đã hủy'))        AS active_contracts,
    (SELECT COUNT(*) FROM dbo.receipt  WHERE status = 'UNPAID')                AS unpaid_receipts,
    (SELECT COALESCE(SUM(amount_due),0) FROM dbo.receipt WHERE status='UNPAID') AS total_unpaid_amount,
    (SELECT COUNT(*) FROM dbo.feedback WHERE status = N'Chưa xử lý')           AS pending_feedbacks,
    (SELECT COUNT(*) FROM dbo.invoice  WHERE status = 'UNPAID')                AS unpaid_invoices;
GO

-- 3b. Doanh thu hang thang
IF OBJECT_ID('dbo.v_monthly_revenue','V') IS NOT NULL DROP VIEW dbo.v_monthly_revenue;
GO
CREATE VIEW dbo.v_monthly_revenue AS
SELECT
    YEAR(payment_date)  AS nam,
    MONTH(payment_date) AS thang,
    COUNT(receipt_id)                   AS so_phieu_thanh_toan,
    SUM(amount_due)                     AS doanh_thu,
    AVG(amount_due)                     AS tb_moi_phieu
FROM dbo.receipt
WHERE status = 'PAID' AND payment_date IS NOT NULL
GROUP BY YEAR(payment_date), MONTH(payment_date);
GO

-- 3c. Tong hop hoa don + phieu thu theo toa nha
IF OBJECT_ID('dbo.v_invoice_summary','V') IS NOT NULL DROP VIEW dbo.v_invoice_summary;
GO
CREATE VIEW dbo.v_invoice_summary AS
SELECT
    b.building_id,
    b.building_name,
    r.room_id,
    r.room_name,
    i.invoice_id,
    i.issue_date,
    i.status        AS invoice_status,
    i.water_usage,
    i.electricity_usage,
    COUNT(rc.receipt_id)                                                         AS so_phieu_thu,
    COALESCE(SUM(CASE WHEN rc.status='PAID'   THEN rc.amount_due ELSE 0 END),0) AS tong_da_thu,
    COALESCE(SUM(CASE WHEN rc.status='UNPAID' THEN rc.amount_due ELSE 0 END),0) AS tong_chua_thu
FROM dbo.invoice i
JOIN dbo.room r    ON r.room_id    = i.room_id
LEFT JOIN dbo.building b ON b.building_id = r.building_id
LEFT JOIN dbo.receipt rc ON rc.invoice_id = i.invoice_id
GROUP BY b.building_id, b.building_name, r.room_id, r.room_name,
         i.invoice_id, i.issue_date, i.status, i.water_usage, i.electricity_usage;
GO

-- 3d. Cong suat su dung phong theo toa nha
IF OBJECT_ID('dbo.v_room_occupancy','V') IS NOT NULL DROP VIEW dbo.v_room_occupancy;
GO
CREATE VIEW dbo.v_room_occupancy AS
SELECT
    b.building_id,
    b.building_name,
    r.room_id,
    r.room_name,
    r.capacity,
    r.price,
    r.status,
    COUNT(s.student_id)                                                           AS so_sinh_vien,
    CAST(COUNT(s.student_id) AS FLOAT) / NULLIF(r.capacity,0) * 100             AS ty_le_ly_phan_tram
FROM dbo.room r
LEFT JOIN dbo.building b ON b.building_id = r.building_id
LEFT JOIN dbo.student  s ON s.room_id     = r.room_id
GROUP BY b.building_id, b.building_name, r.room_id, r.room_name, r.capacity, r.price, r.status;
GO

-- 3e. Cong no sinh vien (phieu thu chua thanh toan)
IF OBJECT_ID('dbo.v_student_debt','V') IS NOT NULL DROP VIEW dbo.v_student_debt;
GO
CREATE VIEW dbo.v_student_debt AS
SELECT
    s.student_id,
    s.full_name,
    r.room_name,
    b.building_name,
    COUNT(rc.receipt_id)             AS so_phieu_chua_tt,
    COALESCE(SUM(rc.amount_due), 0) AS tong_no
FROM dbo.student s
LEFT JOIN dbo.room     r  ON r.room_id     = s.room_id
LEFT JOIN dbo.building b  ON b.building_id = r.building_id
LEFT JOIN dbo.receipt  rc ON rc.student_id = s.student_id AND rc.status = 'UNPAID'
GROUP BY s.student_id, s.full_name, r.room_name, b.building_name;
GO

-- 3f. Tong quan nhan vien theo toa nha
IF OBJECT_ID('dbo.v_staff_overview','V') IS NOT NULL DROP VIEW dbo.v_staff_overview;
GO
CREATE VIEW dbo.v_staff_overview AS
SELECT
    st.staff_id,
    st.full_name,
    st.position,
    sup.full_name           AS supervisor_name,
    ab.building_name        AS assigned_building,
    b.building_name         AS managed_building,
    ac.username             AS account_username,
    ac.deleted              AS account_disabled
FROM dbo.staff st
LEFT JOIN dbo.staff    sup ON sup.staff_id    = st.supervisor_id
LEFT JOIN dbo.building ab  ON ab.building_id  = st.assigned_building_id
LEFT JOIN dbo.building b   ON b.staff_id      = st.staff_id
LEFT JOIN dbo.account  ac  ON ac.staff_id     = st.staff_id;
GO

-- 3g. Tong quan hop dong (con hieu luc + sap het han)
IF OBJECT_ID('dbo.v_contract_overview','V') IS NOT NULL DROP VIEW dbo.v_contract_overview;
GO
CREATE VIEW dbo.v_contract_overview AS
SELECT
    c.contract_id,
    c.start_date,
    c.end_date,
    c.deposit,
    c.status,
    s.student_id,
    s.full_name AS student_name,
    r.room_name,
    b.building_name,
    DATEDIFF(DAY, GETDATE(), c.end_date) AS ngay_con_lai,
    CASE
        WHEN c.end_date < CAST(GETDATE() AS DATE) AND c.status NOT IN (N'Đã hủy') THEN 1
        ELSE 0
    END AS da_het_han
FROM dbo.contract c
JOIN dbo.student  s ON s.student_id  = c.student_id
JOIN dbo.room     r ON r.room_id     = c.room_id
LEFT JOIN dbo.building b ON b.building_id = r.building_id;
GO

-- 3h. Phan hoi theo trang thai va nhan vien phu trach
IF OBJECT_ID('dbo.v_feedback_overview','V') IS NOT NULL DROP VIEW dbo.v_feedback_overview;
GO
CREATE VIEW dbo.v_feedback_overview AS
SELECT
    f.feedback_id,
    f.category,
    f.content,
    f.status,
    f.created_at,
    s.student_id,
    s.full_name AS student_name,
    r.room_name,
    b.building_name,
    st.full_name AS assigned_staff_name,
    st.position  AS assigned_staff_position
FROM dbo.feedback f
JOIN dbo.student   s  ON s.student_id   = f.student_id
LEFT JOIN dbo.room     r  ON r.room_id      = s.room_id
LEFT JOIN dbo.building b  ON b.building_id  = r.building_id
LEFT JOIN dbo.staff    st ON st.staff_id    = f.assigned_staff_id;
GO

-- 3i. Lich su ra vao gan nhat (30 ngay)
IF OBJECT_ID('dbo.v_recent_ravao','V') IS NOT NULL DROP VIEW dbo.v_recent_ravao;
GO
CREATE VIEW dbo.v_recent_ravao AS
SELECT TOP 500
    rv.record_id,
    rv.type,
    rv.person_name,
    rv.vehicle_plate,
    rv.reason,
    rv.record_time,
    b.building_name,
    st.full_name AS recorded_by_name
FROM dbo.ra_vao rv
LEFT JOIN dbo.building b  ON b.building_id = rv.building_id
LEFT JOIN dbo.staff    st ON st.staff_id   = rv.recorded_by
WHERE rv.record_time >= DATEADD(DAY, -30, GETDATE())
ORDER BY rv.record_time DESC;
GO

-- 3j. Audit log 30 ngay gan nhat
IF OBJECT_ID('dbo.v_recent_audit','V') IS NOT NULL DROP VIEW dbo.v_recent_audit;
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

-- 4a. Tao hoa don moi
IF OBJECT_ID('dbo.sp_CreateInvoice','P') IS NOT NULL DROP PROCEDURE dbo.sp_CreateInvoice;
GO
CREATE PROCEDURE dbo.sp_CreateInvoice
    @room_id          INT,
    @issue_date       DATE,
    @water_usage      FLOAT = NULL,
    @electricity_usage FLOAT = NULL,
    @status           NVARCHAR(50) = 'UNPAID',
    @created_by       NVARCHAR(100),
    @new_invoice_id   INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.invoice (room_id, issue_date, status, water_usage, electricity_usage)
    VALUES (@room_id, @issue_date, @status, @water_usage, @electricity_usage);

    SET @new_invoice_id = SCOPE_IDENTITY();

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,new_value)
    VALUES('invoice', CAST(@new_invoice_id AS NVARCHAR), 'CREATE', @created_by, GETDATE(),
           CONCAT('room=',@room_id,' water=',@water_usage,' elec=',@electricity_usage));
END;
GO

-- 4b. Tao phieu thu
IF OBJECT_ID('dbo.sp_CreateReceipt','P') IS NOT NULL DROP PROCEDURE dbo.sp_CreateReceipt;
GO
CREATE PROCEDURE dbo.sp_CreateReceipt
    @student_id     NVARCHAR(50),
    @invoice_id     INT,
    @amount_due     DECIMAL(18,2),
    @status         NVARCHAR(50) = 'UNPAID',
    @created_by     NVARCHAR(100),
    @new_receipt_id INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.receipt (student_id, invoice_id, amount_due, status)
    VALUES (@student_id, @invoice_id, @amount_due, @status);

    SET @new_receipt_id = SCOPE_IDENTITY();

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,new_value)
    VALUES('receipt', CAST(@new_receipt_id AS NVARCHAR), 'CREATE', @created_by, GETDATE(),
           CONCAT('student=',@student_id,' invoice=',@invoice_id,' amount=',@amount_due));
END;
GO

-- 4c. Xac nhan thanh toan phieu thu
IF OBJECT_ID('dbo.sp_ConfirmPayment','P') IS NOT NULL DROP PROCEDURE dbo.sp_ConfirmPayment;
GO
CREATE PROCEDURE dbo.sp_ConfirmPayment
    @receipt_id INT,
    @paid_by    NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @old_status NVARCHAR(50), @invoice_id INT;

    SELECT @old_status = status, @invoice_id = invoice_id
    FROM dbo.receipt WHERE receipt_id = @receipt_id;

    IF @old_status IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay phieu thu.', 16, 1); RETURN;
    END
    IF @old_status = 'PAID'
    BEGIN
        RAISERROR(N'Phieu thu nay da duoc thanh toan.', 16, 1); RETURN;
    END

    UPDATE dbo.receipt
    SET status = 'PAID', payment_date = GETDATE()
    WHERE receipt_id = @receipt_id;

    -- Cap nhat hoa don neu tat ca phieu thu da thanh toan
    IF NOT EXISTS (
        SELECT 1 FROM dbo.receipt
        WHERE invoice_id = @invoice_id AND status != 'PAID'
    )
        UPDATE dbo.invoice SET status = 'PAID' WHERE invoice_id = @invoice_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('receipt',CAST(@receipt_id AS NVARCHAR),'UPDATE',@paid_by,GETDATE(),@old_status,'PAID');
END;
GO

-- 4d. Tao hop dong
IF OBJECT_ID('dbo.sp_CreateContract','P') IS NOT NULL DROP PROCEDURE dbo.sp_CreateContract;
GO
CREATE PROCEDURE dbo.sp_CreateContract
    @student_id      NVARCHAR(50),
    @room_id         INT,
    @start_date      DATE,
    @end_date        DATE,
    @deposit         DECIMAL(18,2) = 0,
    @status          NVARCHAR(50)  = N'Chờ duyệt',
    @created_by      NVARCHAR(100),
    @new_contract_id INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    -- Kiem tra phong con cho
    DECLARE @current_count INT, @capacity INT;
    SELECT @current_count = COUNT(*), @capacity = r.capacity
    FROM dbo.student s
    JOIN dbo.room    r ON r.room_id = @room_id
    WHERE s.room_id = @room_id
    GROUP BY r.capacity;

    IF ISNULL(@current_count,0) >= ISNULL(@capacity,0)
    BEGIN
        RAISERROR(N'Phong da day.', 16, 1); RETURN;
    END

    INSERT INTO dbo.contract(student_id, room_id, start_date, end_date, deposit, status)
    VALUES(@student_id, @room_id, @start_date, @end_date, @deposit, @status);

    SET @new_contract_id = SCOPE_IDENTITY();

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,new_value)
    VALUES('contract',CAST(@new_contract_id AS NVARCHAR),'CREATE',@created_by,GETDATE(),
           CONCAT('student=',@student_id,' room=',@room_id,' status=',@status));
END;
GO

-- 4e. Duyet hop dong
IF OBJECT_ID('dbo.sp_ApproveContract','P') IS NOT NULL DROP PROCEDURE dbo.sp_ApproveContract;
GO
CREATE PROCEDURE dbo.sp_ApproveContract
    @contract_id INT,
    @approved_by NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @old_status NVARCHAR(50), @student_id NVARCHAR(50), @room_id INT;

    SELECT @old_status = status, @student_id = student_id, @room_id = room_id
    FROM dbo.contract WHERE contract_id = @contract_id;

    IF @old_status IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay hop dong.', 16, 1); RETURN;
    END

    UPDATE dbo.contract SET status = N'Đã duyệt' WHERE contract_id = @contract_id;

    -- Gan phong cho sinh vien neu chua co phong
    UPDATE dbo.student SET room_id = @room_id
    WHERE student_id = @student_id AND (room_id IS NULL OR room_id != @room_id);

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('contract',CAST(@contract_id AS NVARCHAR),'UPDATE',@approved_by,GETDATE(),@old_status,N'Đã duyệt');
END;
GO

-- 4f. Huy hop dong
IF OBJECT_ID('dbo.sp_CancelContract','P') IS NOT NULL DROP PROCEDURE dbo.sp_CancelContract;
GO
CREATE PROCEDURE dbo.sp_CancelContract
    @contract_id INT,
    @cancelled_by NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @old_status NVARCHAR(50), @student_id NVARCHAR(50);

    SELECT @old_status = status, @student_id = student_id
    FROM dbo.contract WHERE contract_id = @contract_id;

    IF @old_status IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay hop dong.', 16, 1); RETURN;
    END

    UPDATE dbo.contract SET status = N'Đã hủy' WHERE contract_id = @contract_id;

    -- Thu hoi phong neu sinh vien chi co hop dong nay dang active
    IF NOT EXISTS (
        SELECT 1 FROM dbo.contract
        WHERE student_id = @student_id AND status = N'Đã duyệt' AND contract_id != @contract_id
    )
        UPDATE dbo.student SET room_id = NULL WHERE student_id = @student_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('contract',CAST(@contract_id AS NVARCHAR),'UPDATE',@cancelled_by,GETDATE(),@old_status,N'Đã hủy');
END;
GO

-- 4g. Chuyen phong sinh vien
IF OBJECT_ID('dbo.sp_TransferStudent','P') IS NOT NULL DROP PROCEDURE dbo.sp_TransferStudent;
GO
CREATE PROCEDURE dbo.sp_TransferStudent
    @student_id    NVARCHAR(50),
    @from_room_id  INT,
    @to_room_id    INT,
    @transferred_by NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    -- Kiem tra phong dich con cho
    DECLARE @to_count INT, @to_capacity INT;
    SELECT @to_count    = COUNT(s.student_id),
           @to_capacity = r.capacity
    FROM dbo.room r
    LEFT JOIN dbo.student s ON s.room_id = r.room_id
    WHERE r.room_id = @to_room_id
    GROUP BY r.capacity;

    IF ISNULL(@to_count,0) >= ISNULL(@to_capacity,0)
    BEGIN
        RAISERROR(N'Phong dich da day.', 16, 1); RETURN;
    END

    UPDATE dbo.student SET room_id = @to_room_id WHERE student_id = @student_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('student',@student_id,'UPDATE',@transferred_by,GETDATE(),
           CONCAT('room=',@from_room_id), CONCAT('room=',@to_room_id));
END;
GO

-- 4h. Xoa phong (cascade)
IF OBJECT_ID('dbo.sp_DeleteRoom','P') IS NOT NULL DROP PROCEDURE dbo.sp_DeleteRoom;
GO
CREATE PROCEDURE dbo.sp_DeleteRoom
    @room_id    INT,
    @deleted_by NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @room_name NVARCHAR(100);
    SELECT @room_name = room_name FROM dbo.room WHERE room_id = @room_id;

    IF @room_name IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay phong.', 16, 1); RETURN;
    END

    -- Kiem tra co phieu thu chua thanh toan khong
    IF EXISTS (
        SELECT 1 FROM dbo.receipt rc
        JOIN dbo.invoice i ON i.invoice_id = rc.invoice_id
        WHERE i.room_id = @room_id AND rc.status = 'UNPAID'
    )
    BEGIN
        RAISERROR(N'Phong con phieu thu chua thanh toan. Khong the xoa.', 16, 1); RETURN;
    END

    UPDATE dbo.student  SET room_id = NULL WHERE room_id = @room_id;
    DELETE FROM dbo.contract WHERE room_id = @room_id;
    DELETE FROM dbo.room WHERE room_id = @room_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value)
    VALUES('room',CAST(@room_id AS NVARCHAR),'DELETE',@deleted_by,GETDATE(),@room_name);
END;
GO

-- 4i. Cap nhat trang thai phan hoi
IF OBJECT_ID('dbo.sp_UpdateFeedbackStatus','P') IS NOT NULL DROP PROCEDURE dbo.sp_UpdateFeedbackStatus;
GO
CREATE PROCEDURE dbo.sp_UpdateFeedbackStatus
    @feedback_id INT,
    @new_status  NVARCHAR(50),
    @updated_by  NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @old_status NVARCHAR(50);
    SELECT @old_status = status FROM dbo.feedback WHERE feedback_id = @feedback_id;

    IF @old_status IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay phan hoi.', 16, 1); RETURN;
    END

    UPDATE dbo.feedback SET status = @new_status WHERE feedback_id = @feedback_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('feedback',CAST(@feedback_id AS NVARCHAR),'UPDATE',@updated_by,GETDATE(),@old_status,@new_status);
END;
GO

-- 4j. Phan cong phan hoi cho nhan vien
IF OBJECT_ID('dbo.sp_AssignFeedback','P') IS NOT NULL DROP PROCEDURE dbo.sp_AssignFeedback;
GO
CREATE PROCEDURE dbo.sp_AssignFeedback
    @feedback_id       INT,
    @assigned_staff_id INT,
    @assigned_by       NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.feedback
    SET assigned_staff_id = @assigned_staff_id,
        status = N'Đang xử lý'
    WHERE feedback_id = @feedback_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,new_value)
    VALUES('feedback',CAST(@feedback_id AS NVARCHAR),'UPDATE',@assigned_by,GETDATE(),
           CONCAT('assigned_staff=',@assigned_staff_id,' status=Dang xu ly'));
END;
GO

-- 4k. Cap nhat trang thai thiet bi
IF OBJECT_ID('dbo.sp_UpdateEquipmentStatus','P') IS NOT NULL DROP PROCEDURE dbo.sp_UpdateEquipmentStatus;
GO
CREATE PROCEDURE dbo.sp_UpdateEquipmentStatus
    @equipment_id INT,
    @new_status   NVARCHAR(50),
    @updated_by   NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @old_status NVARCHAR(50);
    SELECT @old_status = status FROM dbo.equipment WHERE equipment_id = @equipment_id;

    IF @old_status IS NULL
    BEGIN
        RAISERROR(N'Khong tim thay thiet bi.', 16, 1); RETURN;
    END

    UPDATE dbo.equipment SET status = @new_status WHERE equipment_id = @equipment_id;

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('equipment',CAST(@equipment_id AS NVARCHAR),'UPDATE',@updated_by,GETDATE(),@old_status,@new_status);
END;
GO

-- 4l. Vo hieu hoa tai khoan (soft-delete)
IF OBJECT_ID('dbo.sp_DisableAccount','P') IS NOT NULL DROP PROCEDURE dbo.sp_DisableAccount;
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

    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    VALUES('account',@username,'UPDATE',@admin_user,GETDATE(),'active','disabled');
END;
GO

-- 4m. Phong trong theo toa nha
IF OBJECT_ID('dbo.sp_GetAvailableRooms','P') IS NOT NULL DROP PROCEDURE dbo.sp_GetAvailableRooms;
GO
CREATE PROCEDURE dbo.sp_GetAvailableRooms
    @building_id INT = NULL  -- NULL = tat ca toa
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        r.room_id, r.room_name, r.capacity, r.price, r.status,
        b.building_id, b.building_name,
        COUNT(s.student_id)                         AS so_sinh_vien,
        r.capacity - COUNT(s.student_id)            AS cho_trong
    FROM dbo.room r
    LEFT JOIN dbo.building b ON b.building_id = r.building_id
    LEFT JOIN dbo.student  s ON s.room_id     = r.room_id
    WHERE (@building_id IS NULL OR r.building_id = @building_id)
    GROUP BY r.room_id, r.room_name, r.capacity, r.price, r.status, b.building_id, b.building_name
    HAVING COUNT(s.student_id) < r.capacity
    ORDER BY b.building_name, r.room_name;
END;
GO

-- 4n. Bao cao cong no theo toa
IF OBJECT_ID('dbo.sp_ReportDebt','P') IS NOT NULL DROP PROCEDURE dbo.sp_ReportDebt;
GO
CREATE PROCEDURE dbo.sp_ReportDebt
    @building_id INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        b.building_id, b.building_name,
        s.student_id, s.full_name,
        COUNT(rc.receipt_id)             AS so_phieu_chua_tt,
        COALESCE(SUM(rc.amount_due), 0) AS tong_no
    FROM dbo.student s
    JOIN dbo.room     r  ON r.room_id     = s.room_id
    JOIN dbo.building b  ON b.building_id = r.building_id
    JOIN dbo.receipt  rc ON rc.student_id = s.student_id AND rc.status = 'UNPAID'
    WHERE (@building_id IS NULL OR b.building_id = @building_id)
    GROUP BY b.building_id, b.building_name, s.student_id, s.full_name
    ORDER BY tong_no DESC;
END;
GO

-- 4o. Ghi nhan ra vao toa nha
IF OBJECT_ID('dbo.sp_RecordAccess','P') IS NOT NULL DROP PROCEDURE dbo.sp_RecordAccess;
GO
CREATE PROCEDURE dbo.sp_RecordAccess
    @type          NVARCHAR(10),   -- 'Ra' hoac 'Vao'
    @person_name   NVARCHAR(200),
    @vehicle_plate NVARCHAR(20)  = NULL,
    @reason        NVARCHAR(500) = NULL,
    @building_id   INT,
    @recorded_by   INT,           -- staff_id
    @new_record_id INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.ra_vao(type, person_name, vehicle_plate, reason, record_time, building_id, recorded_by)
    VALUES(@type, @person_name, @vehicle_plate, @reason, GETDATE(), @building_id, @recorded_by);

    SET @new_record_id = SCOPE_IDENTITY();
END;
GO

-- ============================================================
-- 5. TRIGGERS
-- ============================================================

-- 5a. Audit khi cap nhat invoice
IF OBJECT_ID('dbo.trg_invoice_update','TR') IS NOT NULL DROP TRIGGER dbo.trg_invoice_update;
GO
CREATE TRIGGER dbo.trg_invoice_update ON dbo.invoice AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    SELECT 'invoice', CAST(i.invoice_id AS NVARCHAR), 'UPDATE', SYSTEM_USER, GETDATE(),
           CONCAT('status=',d.status),
           CONCAT('status=',i.status)
    FROM inserted i JOIN deleted d ON i.invoice_id = d.invoice_id
    WHERE i.status != d.status;
END;
GO

-- 5b. Audit khi xoa invoice
IF OBJECT_ID('dbo.trg_invoice_delete','TR') IS NOT NULL DROP TRIGGER dbo.trg_invoice_delete;
GO
CREATE TRIGGER dbo.trg_invoice_delete ON dbo.invoice AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value)
    SELECT 'invoice', CAST(d.invoice_id AS NVARCHAR), 'DELETE', SYSTEM_USER, GETDATE(),
           CONCAT('room=',d.room_id,' status=',d.status)
    FROM deleted d;
END;
GO

-- 5c. Audit khi cap nhat / xoa receipt
IF OBJECT_ID('dbo.trg_receipt_update','TR') IS NOT NULL DROP TRIGGER dbo.trg_receipt_update;
GO
CREATE TRIGGER dbo.trg_receipt_update ON dbo.receipt AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    SELECT 'receipt', CAST(i.receipt_id AS NVARCHAR), 'UPDATE', SYSTEM_USER, GETDATE(),
           CONCAT('status=',d.status), CONCAT('status=',i.status)
    FROM inserted i JOIN deleted d ON i.receipt_id = d.receipt_id
    WHERE i.status != d.status;
END;
GO

IF OBJECT_ID('dbo.trg_receipt_delete','TR') IS NOT NULL DROP TRIGGER dbo.trg_receipt_delete;
GO
CREATE TRIGGER dbo.trg_receipt_delete ON dbo.receipt AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value)
    SELECT 'receipt', CAST(d.receipt_id AS NVARCHAR), 'DELETE', SYSTEM_USER, GETDATE(),
           CONCAT('student=',d.student_id,' amount=',d.amount_due,' status=',d.status)
    FROM deleted d;
END;
GO

-- 5d. Audit khi cap nhat / xoa contract
IF OBJECT_ID('dbo.trg_contract_update','TR') IS NOT NULL DROP TRIGGER dbo.trg_contract_update;
GO
CREATE TRIGGER dbo.trg_contract_update ON dbo.contract AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    SELECT 'contract', CAST(i.contract_id AS NVARCHAR), 'UPDATE', SYSTEM_USER, GETDATE(),
           CONCAT('status=',d.status), CONCAT('status=',i.status)
    FROM inserted i JOIN deleted d ON i.contract_id = d.contract_id
    WHERE i.status != d.status;
END;
GO

IF OBJECT_ID('dbo.trg_contract_delete','TR') IS NOT NULL DROP TRIGGER dbo.trg_contract_delete;
GO
CREATE TRIGGER dbo.trg_contract_delete ON dbo.contract AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value)
    SELECT 'contract', CAST(d.contract_id AS NVARCHAR), 'DELETE', SYSTEM_USER, GETDATE(),
           CONCAT('student=',d.student_id,' room=',d.room_id,' status=',d.status)
    FROM deleted d;
END;
GO

-- 5e. Audit khi cap nhat / xoa feedback
IF OBJECT_ID('dbo.trg_feedback_update','TR') IS NOT NULL DROP TRIGGER dbo.trg_feedback_update;
GO
CREATE TRIGGER dbo.trg_feedback_update ON dbo.feedback AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    SELECT 'feedback', CAST(i.feedback_id AS NVARCHAR), 'UPDATE', SYSTEM_USER, GETDATE(),
           CONCAT('status=',d.status,' staff=',ISNULL(CAST(d.assigned_staff_id AS NVARCHAR),'null')),
           CONCAT('status=',i.status,' staff=',ISNULL(CAST(i.assigned_staff_id AS NVARCHAR),'null'))
    FROM inserted i JOIN deleted d ON i.feedback_id = d.feedback_id
    WHERE i.status != d.status OR ISNULL(i.assigned_staff_id,0) != ISNULL(d.assigned_staff_id,0);
END;
GO

-- 5f. Audit khi cap nhat account (role / deleted)
IF OBJECT_ID('dbo.trg_account_update','TR') IS NOT NULL DROP TRIGGER dbo.trg_account_update;
GO
CREATE TRIGGER dbo.trg_account_update ON dbo.account AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    IF UPDATE(role) OR UPDATE(deleted)
    BEGIN
        INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
        SELECT 'account', i.username, 'UPDATE', SYSTEM_USER, GETDATE(),
               CONCAT('role=',d.role,' deleted=',CAST(d.deleted AS NVARCHAR)),
               CONCAT('role=',i.role,' deleted=',CAST(i.deleted AS NVARCHAR))
        FROM inserted i JOIN deleted d ON i.username = d.username;
    END
END;
GO

-- 5g. Audit khi cap nhat / xoa equipment
IF OBJECT_ID('dbo.trg_equipment_update','TR') IS NOT NULL DROP TRIGGER dbo.trg_equipment_update;
GO
CREATE TRIGGER dbo.trg_equipment_update ON dbo.equipment AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value,new_value)
    SELECT 'equipment', CAST(i.equipment_id AS NVARCHAR), 'UPDATE', SYSTEM_USER, GETDATE(),
           d.status, i.status
    FROM inserted i JOIN deleted d ON i.equipment_id = d.equipment_id
    WHERE i.status != d.status;
END;
GO

IF OBJECT_ID('dbo.trg_equipment_delete','TR') IS NOT NULL DROP TRIGGER dbo.trg_equipment_delete;
GO
CREATE TRIGGER dbo.trg_equipment_delete ON dbo.equipment AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value)
    SELECT 'equipment', CAST(d.equipment_id AS NVARCHAR), 'DELETE', SYSTEM_USER, GETDATE(),
           CONCAT('name=',d.equipment_name,' room=',d.room_id)
    FROM deleted d;
END;
GO

-- 5h. Audit khi xoa student
IF OBJECT_ID('dbo.trg_student_delete','TR') IS NOT NULL DROP TRIGGER dbo.trg_student_delete;
GO
CREATE TRIGGER dbo.trg_student_delete ON dbo.student AFTER DELETE AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO dbo.audit_log(table_name,record_id,action,changed_by,changed_at,old_value)
    SELECT 'student', d.student_id, 'DELETE', SYSTEM_USER, GETDATE(),
           CONCAT('name=',d.full_name,' room=',ISNULL(CAST(d.room_id AS NVARCHAR),'null'))
    FROM deleted d;
END;
GO

-- 5i. Tu dong tao phieu thu cho tat ca sinh vien trong phong khi them hoa don
IF OBJECT_ID('dbo.trg_auto_create_receipt','TR') IS NOT NULL DROP TRIGGER dbo.trg_auto_create_receipt;
GO
CREATE TRIGGER dbo.trg_auto_create_receipt ON dbo.invoice AFTER INSERT AS
BEGIN
    SET NOCOUNT ON;
    -- Chi tao phieu thu khi phong co sinh vien
    INSERT INTO dbo.receipt(student_id, invoice_id, amount_due, status)
    SELECT
        s.student_id,
        i.invoice_id,
        -- Tinh so tien tam thoi theo gia phong (co the chinh sau)
        r.price,
        'UNPAID'
    FROM inserted i
    JOIN dbo.room    r ON r.room_id = i.room_id
    JOIN dbo.student s ON s.room_id = r.room_id;
END;
GO

-- 5j. Tu dong cap nhat trang thai phong khi sinh vien vao / ra
IF OBJECT_ID('dbo.trg_update_room_status','TR') IS NOT NULL DROP TRIGGER dbo.trg_update_room_status;
GO
CREATE TRIGGER dbo.trg_update_room_status ON dbo.student AFTER UPDATE AS
BEGIN
    SET NOCOUNT ON;
    -- Cap nhat phong cu (neu sinh vien roi di)
    UPDATE dbo.room
    SET status = N'Trống'
    WHERE room_id IN (
        SELECT DISTINCT d.room_id FROM deleted d
        WHERE d.room_id IS NOT NULL
          AND NOT EXISTS (SELECT 1 FROM dbo.student s WHERE s.room_id = d.room_id)
    );

    -- Cap nhat phong moi (neu sinh vien moi vao)
    UPDATE r SET status = CASE WHEN COUNT_SV.cnt >= r.capacity THEN N'Hết chỗ' ELSE N'Đang ở' END
    FROM dbo.room r
    JOIN (
        SELECT room_id, COUNT(*) AS cnt
        FROM dbo.student
        WHERE room_id IN (SELECT DISTINCT room_id FROM inserted WHERE room_id IS NOT NULL)
        GROUP BY room_id
    ) AS COUNT_SV ON COUNT_SV.room_id = r.room_id;
END;
GO

-- ============================================================
-- 6. KIEM TRA KET QUA
-- ============================================================
SELECT 'ROLES'        AS loai, COUNT(*) AS so_luong FROM dbo.role
UNION ALL SELECT 'PERMISSIONS',  COUNT(*) FROM dbo.permission
UNION ALL SELECT 'ROLE_PERMS',   COUNT(*) FROM dbo.role_permission;

SELECT
    (SELECT COUNT(*) FROM sys.indexes   WHERE name LIKE 'idx_%') AS indexes_tao_them,
    (SELECT COUNT(*) FROM sys.views     WHERE name LIKE 'v_%')   AS views,
    (SELECT COUNT(*) FROM sys.procedures WHERE name LIKE 'sp_%') AS stored_procedures,
    (SELECT COUNT(*) FROM sys.triggers  WHERE name LIKE 'trg_%') AS triggers;
GO

PRINT N'=== Script Part 2 da chay thanh cong! ===';
GO
