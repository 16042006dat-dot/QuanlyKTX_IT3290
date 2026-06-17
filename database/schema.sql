/* =============================================================
   QLKTX - SCHEMA DAY DU (CREATE TABLE)
   Ten bang/cot khop voi @Table / @Column trong cac Entity JPA.
   Hibernate (ddl-auto=update) cung tu tao cac bang nay khi chay app;
   file nay dung de tao tay / tham khao cau truc CSDL.
   Chay tren database QLKTX.
   ============================================================= */

USE QLKTX;
GO

-- =============================================================
-- 1. Student  (@Table "student")
-- =============================================================
CREATE TABLE Student (
    student_id      NVARCHAR(255) PRIMARY KEY,
    full_name       NVARCHAR(255) NOT NULL,
    gender          NVARCHAR(255) NULL,
    id_card         NVARCHAR(255) NULL,
    major           NVARCHAR(255) NULL,
    major_code      NVARCHAR(255) NULL,
    mother_address  NVARCHAR(255) NULL,
    mother_name     NVARCHAR(255) NULL,
    mother_phone    NVARCHAR(255) NULL,
    phone           NVARCHAR(255) NULL,
    priority_group  NVARCHAR(255) NULL,
    province        NVARCHAR(255) NULL,
    ward            NVARCHAR(255) NULL,
    avatar_url      NVARCHAR(MAX) NULL,
    birth_date      DATE NULL,
    father_date     DATE NULL,          -- entity: father_date
    mother_date     DATE NULL,          -- entity: mother_date
    room_id         INT NULL,
    address         NVARCHAR(500) NULL,
    class_name      NVARCHAR(255) NULL,
    contact_info    NVARCHAR(255) NULL,
    course          NVARCHAR(255) NULL,
    district        NVARCHAR(255) NULL,
    email           NVARCHAR(255) NULL,
    ethnicity       NVARCHAR(255) NULL,
    father_address  NVARCHAR(255) NULL,
    father_name     NVARCHAR(255) NULL,
    father_phone    NVARCHAR(255) NULL
);
GO

-- @ElementCollection phoneNumbers -> bang student_phone
CREATE TABLE student_phone (
    student_id NVARCHAR(255) NOT NULL,
    phone      NVARCHAR(255) NULL,
    FOREIGN KEY (student_id) REFERENCES Student(student_id)
);
GO

-- =============================================================
-- 2. Building (@Table "building")  - FK staff_id (manager) them sau khi co Staff
-- =============================================================
CREATE TABLE Building (
    building_id   INT PRIMARY KEY,
    floor_count   INT NOT NULL,
    staff_id      INT NULL,
    start_date    DATE NOT NULL,
    building_name NVARCHAR(255) NOT NULL
);
GO

-- =============================================================
-- 3. Room (@Table "room")
-- =============================================================
CREATE TABLE Room (
    room_id     INT PRIMARY KEY,
    building_id INT NOT NULL,
    capacity    INT NOT NULL,
    price       FLOAT NOT NULL,
    room_name   NVARCHAR(255) NOT NULL,
    status      NVARCHAR(255) NOT NULL,
    FOREIGN KEY (building_id) REFERENCES Building(building_id)
);
GO

ALTER TABLE Student
ADD CONSTRAINT FK_Student_Room FOREIGN KEY (room_id) REFERENCES Room(room_id);
GO

-- =============================================================
-- 4. Staff (@Table "staff")  - tu tham chieu supervisor + assigned_building_id
-- =============================================================
CREATE TABLE Staff (
    staff_id            INT PRIMARY KEY,
    assigned_building_id INT NULL,       -- entity: assigned_building_id
    supervisor_id       INT NULL,
    full_name           NVARCHAR(255) NOT NULL,
    position            NVARCHAR(255) NULL,
    FOREIGN KEY (assigned_building_id) REFERENCES Building(building_id),
    FOREIGN KEY (supervisor_id) REFERENCES Staff(staff_id)
);
GO

ALTER TABLE Building
ADD CONSTRAINT FK_Building_Staff FOREIGN KEY (staff_id) REFERENCES Staff(staff_id);
GO

-- @ElementCollection phoneNumbers -> bang staff_phone
CREATE TABLE staff_phone (
    staff_id INT NOT NULL,
    phone    NVARCHAR(255) NULL,
    FOREIGN KEY (staff_id) REFERENCES Staff(staff_id)
);
GO

-- =============================================================
-- 5. Contract (@Table "contract")
-- =============================================================
CREATE TABLE Contract (
    contract_id INT PRIMARY KEY,
    deposit     FLOAT NOT NULL,
    end_date    DATE NOT NULL,
    room_id     INT NOT NULL,
    start_date  DATE NOT NULL,
    status      NVARCHAR(255) NOT NULL,
    student_id  NVARCHAR(255) NOT NULL,
    FOREIGN KEY (room_id) REFERENCES Room(room_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id)
);
GO

-- =============================================================
-- 6. Invoice (@Table "invoice")
-- =============================================================
CREATE TABLE Invoice (
    invoice_id        INT PRIMARY KEY,
    electricity_usage FLOAT NULL,
    issue_date        DATE NOT NULL,
    room_id           INT NOT NULL,
    water_usage       FLOAT NULL,
    status            NVARCHAR(255) NOT NULL,
    FOREIGN KEY (room_id) REFERENCES Room(room_id)
);
GO

-- =============================================================
-- 7. Receipt (@Table "receipt")
-- =============================================================
CREATE TABLE Receipt (
    receipt_id   INT PRIMARY KEY,
    amount_due   FLOAT NOT NULL,
    invoice_id   INT NOT NULL,
    payment_date DATE NULL,
    status       NVARCHAR(255) NOT NULL,
    student_id   NVARCHAR(255) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES Invoice(invoice_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id)
);
GO

-- =============================================================
-- 8. Equipment (@Table "equipment")
-- =============================================================
CREATE TABLE Equipment (
    equipment_id   INT PRIMARY KEY,
    provided_date  DATE NOT NULL,        -- entity: provided_date
    room_id        INT NULL,
    equipment_name NVARCHAR(255) NOT NULL,
    status         NVARCHAR(255) NOT NULL,
    FOREIGN KEY (room_id) REFERENCES Room(room_id)
);
GO

-- =============================================================
-- 9. Feedback (@Table "feedback")
-- =============================================================
CREATE TABLE Feedback (
    feedback_id       INT PRIMARY KEY,
    assigned_staff_id INT NULL,
    created_at        DATETIME2(7) NULL,
    content           NVARCHAR(1000) NOT NULL,
    category          NVARCHAR(255) NOT NULL,
    status            NVARCHAR(255) NOT NULL,
    student_id        NVARCHAR(255) NOT NULL,
    FOREIGN KEY (assigned_staff_id) REFERENCES Staff(staff_id),
    FOREIGN KEY (student_id) REFERENCES Student(student_id)
);
GO

-- =============================================================
-- 10. ra_vao (@Table "ra_vao")  - log ra/vao
-- =============================================================
CREATE TABLE ra_vao (
    record_id     INT PRIMARY KEY,
    building_id   INT NOT NULL,
    recorded_by   INT NULL,
    record_time   DATETIME2(7) NULL,
    person_name   NVARCHAR(255) NOT NULL,
    reason        NVARCHAR(255) NULL,
    type          NVARCHAR(255) NOT NULL,
    vehicle_plate NVARCHAR(255) NULL,
    FOREIGN KEY (building_id) REFERENCES Building(building_id),
    FOREIGN KEY (recorded_by) REFERENCES Staff(staff_id)
);
GO

-- =============================================================
-- 11. Account (@Table "account")  - dang nhap; gan voi Student HOAC Staff
-- =============================================================
CREATE TABLE account (
    username      NVARCHAR(255) PRIMARY KEY,
    password      NVARCHAR(255) NULL,
    role          NVARCHAR(255) NULL,
    token_version INT NOT NULL DEFAULT 0,
    deleted       BIT NOT NULL DEFAULT 0,
    student_id    NVARCHAR(255) NULL UNIQUE,
    staff_id      INT NULL UNIQUE,
    FOREIGN KEY (student_id) REFERENCES Student(student_id),
    FOREIGN KEY (staff_id) REFERENCES Staff(staff_id)
);
GO

-- =============================================================
-- 12. RBAC moi (entity Role / Permission + bang noi)
-- =============================================================
CREATE TABLE roles (
    id   BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL UNIQUE
);
GO

CREATE TABLE permissions (
    id   BIGINT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(255) NOT NULL UNIQUE
);
GO

-- Role <-> Permission (Role.@JoinTable "role_permissions")
CREATE TABLE role_permissions (
    role_id       BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    FOREIGN KEY (role_id) REFERENCES roles(id),
    FOREIGN KEY (permission_id) REFERENCES permissions(id)
);
GO

-- Account <-> Role (Account.@JoinTable "account_roles")
CREATE TABLE account_roles (
    username NVARCHAR(255) NOT NULL,
    role_id  BIGINT NOT NULL,
    PRIMARY KEY (username, role_id),
    FOREIGN KEY (username) REFERENCES account(username),
    FOREIGN KEY (role_id) REFERENCES roles(id)
);
GO

-- =============================================================
-- 13. RBAC cu (bang tho cho PermissionService) - KHONG co FK
--     (RbacDataInitializer tao lai bang nay khi khoi dong)
-- =============================================================
CREATE TABLE role_permission (
    role_code NVARCHAR(50)  NOT NULL,
    perm_code NVARCHAR(100) NOT NULL,
    CONSTRAINT PK_role_permission PRIMARY KEY (role_code, perm_code)
);
GO

-- =============================================================
-- 14. Audit log (@Table "audit_log")
-- =============================================================
CREATE TABLE audit_log (
    log_id     BIGINT IDENTITY(1,1) PRIMARY KEY,
    table_name NVARCHAR(100) NOT NULL,
    record_id  NVARCHAR(100) NULL,
    action     NVARCHAR(20)  NOT NULL,
    changed_by NVARCHAR(100) NULL,
    changed_at DATETIME2(7)  NOT NULL,
    old_value  NVARCHAR(MAX) NULL,
    new_value  NVARCHAR(MAX) NULL
);
GO

-- =============================================================
-- 15. Notifications (@Table "ktx_notifications") + comments + reactions
-- =============================================================
CREATE TABLE ktx_notifications (
    id         BIGINT IDENTITY(1,1) PRIMARY KEY,
    title      NVARCHAR(255) NOT NULL,
    content    NVARCHAR(MAX) NOT NULL,
    image_url  NVARCHAR(255) NULL,
    created_at DATETIME2(7)  NOT NULL,
    created_by NVARCHAR(255) NULL
);
GO

CREATE TABLE notification_comments (
    id                 BIGINT IDENTITY(1,1) PRIMARY KEY,
    notification_id    BIGINT NOT NULL,
    username           NVARCHAR(255) NOT NULL,
    content            NVARCHAR(MAX) NOT NULL,
    parent_comment_id  BIGINT NULL,
    created_at         DATETIME2(7) NOT NULL,
    is_read_by_admin   BIT NOT NULL DEFAULT 0,
    is_read_by_student BIT NOT NULL DEFAULT 0,
    FOREIGN KEY (notification_id) REFERENCES ktx_notifications(id)
);
GO

CREATE TABLE notification_reactions (
    id              BIGINT IDENTITY(1,1) PRIMARY KEY,
    notification_id BIGINT NOT NULL,
    username        NVARCHAR(255) NOT NULL,
    reaction_type   NVARCHAR(255) NOT NULL,   -- LIKE / DISLIKE
    CONSTRAINT UQ_reaction_noti_user UNIQUE (notification_id, username),
    FOREIGN KEY (notification_id) REFERENCES ktx_notifications(id)
);
GO
