/* =============================================================
   QLKTX - Database RBAC (GRANT/REVOKE) + INDEX + VIEW + PROC + TRIGGER
   Ap dung tren dung bang that cua du an KTX:
     student, room, building, invoice, contract, receipt
   Cac bang do JPA (Hibernate ddl-auto=update) tao san khi chay app.
   Chay file nay SAU khi app da khoi dong it nhat 1 lan.
   ============================================================= */

USE QLKTX;
GO

/* -------------------------------------------------------------
   1. INDEX (that, duoc VIEW/PROC ben duoi su dung)
   ------------------------------------------------------------- */
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_student_room' AND object_id = OBJECT_ID(N'dbo.student'))
    CREATE INDEX IX_student_room ON dbo.student(room_id) INCLUDE (full_name, class_name);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_receipt_student' AND object_id = OBJECT_ID(N'dbo.receipt'))
    CREATE INDEX IX_receipt_student ON dbo.receipt(student_id) INCLUDE (amount_due, status, payment_date);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_invoice_room' AND object_id = OBJECT_ID(N'dbo.invoice'))
    CREATE INDEX IX_invoice_room ON dbo.invoice(room_id) INCLUDE (status);
GO

/* -------------------------------------------------------------
   2. VIEW (that) - tong hop cong no/thanh toan theo sinh vien
      JOIN student -> room -> building -> receipt
      (dung IX_student_room, IX_receipt_student)
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.vw_student_payment', N'V') IS NOT NULL
    DROP VIEW dbo.vw_student_payment;
GO
CREATE VIEW dbo.vw_student_payment
AS
SELECT  s.student_id                                                   AS studentId,
        s.full_name                                                    AS fullName,
        r.room_name                                                    AS roomName,
        b.building_name                                                AS buildingName,
        COUNT(rc.receipt_id)                                           AS totalReceipts,
        ISNULL(SUM(rc.amount_due), 0)                                  AS totalAmount,
        ISNULL(SUM(CASE WHEN rc.status = N'PAID' THEN rc.amount_due ELSE 0 END), 0) AS totalPaid,
        ISNULL(SUM(CASE WHEN rc.status <> N'PAID' THEN rc.amount_due ELSE 0 END), 0) AS totalUnpaid
FROM        dbo.student  s
LEFT JOIN   dbo.room     r  ON r.room_id     = s.room_id          -- IX_student_room
LEFT JOIN   dbo.building b  ON b.building_id = r.building_id
LEFT JOIN   dbo.receipt  rc ON rc.student_id = s.student_id       -- IX_receipt_student
GROUP BY    s.student_id, s.full_name, r.room_name, b.building_name;
GO

/* -------------------------------------------------------------
   3. STORED PROCEDURE (that) - bao cao thanh toan 1 sinh vien
      doc tu VIEW o tren
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.sp_student_payment_report', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_student_payment_report;
GO
CREATE PROCEDURE dbo.sp_student_payment_report
    @student_id NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.student WHERE student_id = @student_id)
        THROW 50001, N'Sinh vien khong ton tai', 1;

    SELECT * FROM dbo.vw_student_payment WHERE studentId = @student_id;   -- dung VIEW
END;
GO

/* -------------------------------------------------------------
   4. TRIGGER (that) - khi tat ca receipt cua 1 invoice da PAID
      thi tu dong dat invoice.status = 'PAID'
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.trg_receipt_after_update', N'TR') IS NOT NULL
    DROP TRIGGER dbo.trg_receipt_after_update;
GO
CREATE TRIGGER dbo.trg_receipt_after_update
ON dbo.receipt
AFTER UPDATE, INSERT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE inv
    SET inv.status = N'PAID'
    FROM dbo.invoice inv
    WHERE inv.invoice_id IN (SELECT DISTINCT invoice_id FROM inserted WHERE invoice_id IS NOT NULL)
      AND NOT EXISTS (
            SELECT 1 FROM dbo.receipt rc
            WHERE rc.invoice_id = inv.invoice_id
              AND (rc.status IS NULL OR rc.status <> N'PAID')
      );
END;
GO

/* -------------------------------------------------------------
   5. DATABASE ROLES
   ------------------------------------------------------------- */
IF DATABASE_PRINCIPAL_ID(N'app_admin')   IS NULL CREATE ROLE app_admin;
IF DATABASE_PRINCIPAL_ID(N'app_staff')   IS NULL CREATE ROLE app_staff;
IF DATABASE_PRINCIPAL_ID(N'app_student') IS NULL CREATE ROLE app_student;
IF DATABASE_PRINCIPAL_ID(N'report_user') IS NULL CREATE ROLE report_user;
GO

/* -------------------------------------------------------------
   6. LOGIN + DATABASE USER mau
   ------------------------------------------------------------- */
IF SUSER_ID(N'admin_db')   IS NULL CREATE LOGIN admin_db   WITH PASSWORD = N'Admin@123',   CHECK_POLICY = OFF;
IF SUSER_ID(N'staff_db')   IS NULL CREATE LOGIN staff_db   WITH PASSWORD = N'Staff@123',   CHECK_POLICY = OFF;
IF SUSER_ID(N'student_db') IS NULL CREATE LOGIN student_db WITH PASSWORD = N'Student@123', CHECK_POLICY = OFF;
IF SUSER_ID(N'report_db')  IS NULL CREATE LOGIN report_db  WITH PASSWORD = N'Report@123',  CHECK_POLICY = OFF;
GO

IF DATABASE_PRINCIPAL_ID(N'admin_db')   IS NULL CREATE USER admin_db   FOR LOGIN admin_db;
IF DATABASE_PRINCIPAL_ID(N'staff_db')   IS NULL CREATE USER staff_db   FOR LOGIN staff_db;
IF DATABASE_PRINCIPAL_ID(N'student_db') IS NULL CREATE USER student_db FOR LOGIN student_db;
IF DATABASE_PRINCIPAL_ID(N'report_db')  IS NULL CREATE USER report_db  FOR LOGIN report_db;
GO

/* -------------------------------------------------------------
   7. GRANT quyen cho ROLE (tren bang KTX that)
   ------------------------------------------------------------- */
-- app_admin: toan quyen tren tat ca bang (cap o muc schema dbo)
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::dbo TO app_admin;
GRANT EXECUTE ON dbo.sp_student_payment_report TO app_admin;

-- app_staff: chi SELECT, UPDATE tren student, room
GRANT SELECT, UPDATE ON dbo.student TO app_staff;
GRANT SELECT, UPDATE ON dbo.room    TO app_staff;
GRANT SELECT ON dbo.vw_student_payment TO app_staff;
GRANT EXECUTE ON dbo.sp_student_payment_report TO app_staff;

-- app_student: chi SELECT tren student, room + xem VIEW + goi PROC bao cao
GRANT SELECT ON dbo.student TO app_student;
GRANT SELECT ON dbo.room    TO app_student;
GRANT SELECT ON dbo.vw_student_payment TO app_student;
GRANT EXECUTE ON dbo.sp_student_payment_report TO app_student;

-- report_user: chi SELECT toan database
GRANT SELECT TO report_user;
GO

/* -------------------------------------------------------------
   8. REVOKE quyen khong can thiet
   ------------------------------------------------------------- */
-- student tuyet doi khong duoc ghi tren student/room
REVOKE INSERT, UPDATE, DELETE ON dbo.student FROM app_student;
REVOKE INSERT, UPDATE, DELETE ON dbo.room    FROM app_student;
-- staff khong duoc xoa du lieu sinh vien/phong
REVOKE DELETE ON dbo.student FROM app_staff;
REVOKE DELETE ON dbo.room    FROM app_staff;
-- report chi doc, thu hoi moi quyen ghi neu lo cap
REVOKE INSERT, UPDATE, DELETE ON SCHEMA::dbo FROM report_user;
GO

/* -------------------------------------------------------------
   9. GAN USER VAO ROLE
   ------------------------------------------------------------- */
ALTER ROLE app_admin   ADD MEMBER admin_db;
ALTER ROLE app_staff   ADD MEMBER staff_db;
ALTER ROLE app_student ADD MEMBER student_db;
ALTER ROLE report_user ADD MEMBER report_db;
GO

/* -------------------------------------------------------------
   10. SU DUNG (demo) - doc VIEW + goi PROC
   ------------------------------------------------------------- */
SELECT TOP 20 * FROM dbo.vw_student_payment ORDER BY totalUnpaid DESC;
GO

DECLARE @sid NVARCHAR(50) = (SELECT TOP 1 student_id FROM dbo.student);
IF @sid IS NOT NULL
    EXEC dbo.sp_student_payment_report @student_id = @sid;
GO
