/* =============================================================
   QLKTX - Database RBAC bang GRANT/REVOKE (SQL Server)
   Tables: users, students, courses, orders
   Roles : app_admin, app_staff, app_student, report_user
   Users : admin_db, staff_db, student_db, report_db
   ============================================================= */

USE QLKTX;
GO

/* -------------------------------------------------------------
   1. BANG (tao neu chua co)
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.users', N'U') IS NULL
CREATE TABLE dbo.users (
    user_id     INT IDENTITY(1,1) PRIMARY KEY,
    username    NVARCHAR(50)  NOT NULL UNIQUE,
    full_name   NVARCHAR(100) NOT NULL,
    email       NVARCHAR(120) NULL,
    status      NVARCHAR(20)  NOT NULL DEFAULT N'ACTIVE',
    created_at  DATETIME2     NOT NULL DEFAULT SYSDATETIME()
);
GO

IF OBJECT_ID(N'dbo.students', N'U') IS NULL
CREATE TABLE dbo.students (
    student_id  INT IDENTITY(1,1) PRIMARY KEY,
    user_id     INT NOT NULL,
    student_code NVARCHAR(20) NOT NULL UNIQUE,
    class_name  NVARCHAR(50) NULL,
    CONSTRAINT FK_students_users FOREIGN KEY (user_id) REFERENCES dbo.users(user_id)
);
GO

IF OBJECT_ID(N'dbo.courses', N'U') IS NULL
CREATE TABLE dbo.courses (
    course_id   INT IDENTITY(1,1) PRIMARY KEY,
    course_code NVARCHAR(20)  NOT NULL UNIQUE,
    title       NVARCHAR(150) NOT NULL,
    credits     INT           NOT NULL DEFAULT 3,
    price       DECIMAL(12,2) NOT NULL DEFAULT 0
);
GO

IF OBJECT_ID(N'dbo.orders', N'U') IS NULL
CREATE TABLE dbo.orders (
    order_id    INT IDENTITY(1,1) PRIMARY KEY,
    student_id  INT NOT NULL,
    course_id   INT NOT NULL,
    amount      DECIMAL(12,2) NOT NULL DEFAULT 0,
    order_date  DATETIME2     NOT NULL DEFAULT SYSDATETIME(),
    status      NVARCHAR(20)  NOT NULL DEFAULT N'NEW',
    CONSTRAINT FK_orders_students FOREIGN KEY (student_id) REFERENCES dbo.students(student_id),
    CONSTRAINT FK_orders_courses  FOREIGN KEY (course_id)  REFERENCES dbo.courses(course_id)
);
GO

/* -------------------------------------------------------------
   2. INDEX (that, duoc dung o VIEW/PROC ben duoi)
   ------------------------------------------------------------- */
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_users_status' AND object_id = OBJECT_ID(N'dbo.users'))
    CREATE INDEX IX_users_status ON dbo.users(status) INCLUDE (full_name, email);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_student' AND object_id = OBJECT_ID(N'dbo.orders'))
    CREATE INDEX IX_orders_student ON dbo.orders(student_id) INCLUDE (amount, status, order_date);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_orders_course' AND object_id = OBJECT_ID(N'dbo.orders'))
    CREATE INDEX IX_orders_course ON dbo.orders(course_id) INCLUDE (amount);
GO

/* -------------------------------------------------------------
   3. VIEW (that) - tong hop don hang theo sinh vien
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.vw_student_orders', N'V') IS NOT NULL
    DROP VIEW dbo.vw_student_orders;
GO
CREATE VIEW dbo.vw_student_orders
AS
SELECT  s.student_id,
        s.student_code,
        u.full_name,
        u.status            AS user_status,
        COUNT(o.order_id)   AS total_orders,
        ISNULL(SUM(o.amount), 0) AS total_amount
FROM        dbo.students s
JOIN        dbo.users    u ON u.user_id   = s.user_id          -- dung PK index
LEFT JOIN   dbo.orders   o ON o.student_id = s.student_id      -- dung IX_orders_student
GROUP BY    s.student_id, s.student_code, u.full_name, u.status;
GO

/* -------------------------------------------------------------
   4. STORED PROCEDURE (that) - tao don hang, co dung index + bang
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.sp_place_order', N'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_place_order;
GO
CREATE PROCEDURE dbo.sp_place_order
    @student_id INT,
    @course_id  INT
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT EXISTS (SELECT 1 FROM dbo.students WHERE student_id = @student_id)
        THROW 50001, N'Sinh vien khong ton tai', 1;

    DECLARE @price DECIMAL(12,2);
    SELECT @price = price FROM dbo.courses WHERE course_id = @course_id;   -- dung PK index
    IF @price IS NULL
        THROW 50002, N'Khoa hoc khong ton tai', 1;

    INSERT INTO dbo.orders (student_id, course_id, amount, status)
    VALUES (@student_id, @course_id, @price, N'NEW');

    SELECT * FROM dbo.vw_student_orders WHERE student_id = @student_id;    -- dung VIEW
END;
GO

/* -------------------------------------------------------------
   5. TRIGGER (that) - tu tinh lai amount va chan don trung
   ------------------------------------------------------------- */
IF OBJECT_ID(N'dbo.trg_orders_after_insert', N'TR') IS NOT NULL
    DROP TRIGGER dbo.trg_orders_after_insert;
GO
CREATE TRIGGER dbo.trg_orders_after_insert
ON dbo.orders
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    -- chan sinh vien dat trung 1 khoa hoc da co
    IF EXISTS (
        SELECT 1
        FROM dbo.orders o
        JOIN inserted i ON i.student_id = o.student_id AND i.course_id = o.course_id
        GROUP BY o.student_id, o.course_id
        HAVING COUNT(*) > 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50003, N'Sinh vien da dat khoa hoc nay', 1;
        RETURN;
    END;

    -- dong bo amount theo gia khoa hoc hien tai
    UPDATE o
    SET o.amount = c.price
    FROM dbo.orders o
    JOIN inserted i ON i.order_id = o.order_id
    JOIN dbo.courses c ON c.course_id = o.course_id;
END;
GO

/* -------------------------------------------------------------
   6. DATABASE ROLES
   ------------------------------------------------------------- */
IF DATABASE_PRINCIPAL_ID(N'app_admin')   IS NULL CREATE ROLE app_admin;
IF DATABASE_PRINCIPAL_ID(N'app_staff')   IS NULL CREATE ROLE app_staff;
IF DATABASE_PRINCIPAL_ID(N'app_student') IS NULL CREATE ROLE app_student;
IF DATABASE_PRINCIPAL_ID(N'report_user') IS NULL CREATE ROLE report_user;
GO

/* -------------------------------------------------------------
   7. LOGIN + DATABASE USER mau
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
   8. GRANT quyen cho ROLE
   ------------------------------------------------------------- */
-- app_admin: toan quyen tren tat ca bang (cap o muc schema dbo)
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::dbo TO app_admin;
GRANT EXECUTE ON dbo.sp_place_order TO app_admin;

-- app_staff: chi SELECT, UPDATE tren users, courses
GRANT SELECT, UPDATE ON dbo.users   TO app_staff;
GRANT SELECT, UPDATE ON dbo.courses TO app_staff;

-- app_student: chi SELECT tren users, courses + duoc xem VIEW va goi PROC dat hang
GRANT SELECT ON dbo.users   TO app_student;
GRANT SELECT ON dbo.courses TO app_student;
GRANT SELECT ON dbo.vw_student_orders TO app_student;
GRANT EXECUTE ON dbo.sp_place_order   TO app_student;

-- report_user: chi SELECT toan database
GRANT SELECT TO report_user;
GO

/* -------------------------------------------------------------
   9. REVOKE quyen khong can thiet
   ------------------------------------------------------------- */
-- staff khong duoc ghi/xoa du lieu hoc phi tren courses (chi sua thong tin)
REVOKE INSERT, DELETE ON dbo.courses FROM app_staff;
-- student tuyet doi khong duoc ghi tren users/courses
REVOKE INSERT, UPDATE, DELETE ON dbo.users   FROM app_student;
REVOKE INSERT, UPDATE, DELETE ON dbo.courses FROM app_student;
-- report chi doc, thu hoi moi quyen ghi neu lo cap
REVOKE INSERT, UPDATE, DELETE ON SCHEMA::dbo FROM report_user;
GO

/* -------------------------------------------------------------
   10. GAN USER VAO ROLE
   ------------------------------------------------------------- */
ALTER ROLE app_admin   ADD MEMBER admin_db;
ALTER ROLE app_staff   ADD MEMBER staff_db;
ALTER ROLE app_student ADD MEMBER student_db;
ALTER ROLE report_user ADD MEMBER report_db;
GO

/* -------------------------------------------------------------
   11. DU LIEU MAU + SU DUNG (proc/view/trigger/index)
   ------------------------------------------------------------- */
IF NOT EXISTS (SELECT 1 FROM dbo.users)
BEGIN
    INSERT INTO dbo.users (username, full_name, email) VALUES
        (N'nguyenvana', N'Nguyen Van A', N'a@ktx.edu.vn'),
        (N'tranthib',   N'Tran Thi B',   N'b@ktx.edu.vn');

    INSERT INTO dbo.students (user_id, student_code, class_name) VALUES
        (1, N'SV001', N'CNTT01'),
        (2, N'SV002', N'CNTT02');

    INSERT INTO dbo.courses (course_code, title, credits, price) VALUES
        (N'IT3290', N'Lap trinh huong doi tuong', 3, 1500000),
        (N'IT2000', N'Co so du lieu',             3, 1200000);
END;
GO

-- goi PROC (proc se chay TRIGGER + tra ket qua tu VIEW)
EXEC dbo.sp_place_order @student_id = 1, @course_id = 1;
GO

-- doc VIEW (dung IX_orders_student)
SELECT * FROM dbo.vw_student_orders ORDER BY total_amount DESC;
GO
