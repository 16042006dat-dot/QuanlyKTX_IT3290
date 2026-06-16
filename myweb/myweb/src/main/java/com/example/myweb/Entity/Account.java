package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "account")
public class Account {

    @Id
    @Column(name = "username")
    private String username;

    @Column(name = "password")
    private String password;

    @Column(name = "role")
    private String role;

    @Column(name = "token_version", nullable = false)
    private int tokenVersion = 0;

    @Column(name = "deleted", nullable = false)
    private boolean deleted = false;

    @OneToOne
    @JoinColumn(name = "student_id", referencedColumnName = "student_id", unique = true)
    @JsonIgnoreProperties("account")
    private Student student;

    // Một tài khoản gắn HOẶC với sinh viên (USER) HOẶC với nhân viên
    @OneToOne
    @JoinColumn(name = "staff_id", referencedColumnName = "staff_id", unique = true)
    @JsonIgnoreProperties({"subordinates", "supervisor", "buildings", "phoneNumbers"})
    private NhanVien staff;

    // RBAC: một tài khoản có 1 hoặc nhiều Role (bổ sung, không thay cột role String ở trên)
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "account_roles",
        joinColumns = @JoinColumn(name = "username"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    @JsonIgnore
    private Set<Role> roles = new HashSet<>();

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public NhanVien getStaff() { return staff; }
    public void setStaff(NhanVien staff) { this.staff = staff; }

    public int getTokenVersion() { return tokenVersion; }
    public void setTokenVersion(int tokenVersion) { this.tokenVersion = tokenVersion; }

    public boolean isDeleted() { return deleted; }
    public void setDeleted(boolean deleted) { this.deleted = deleted; }

    public Set<Role> getRoles() { return roles; }
    public void setRoles(Set<Role> roles) { this.roles = roles; }
}
