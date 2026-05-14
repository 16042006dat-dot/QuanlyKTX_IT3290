package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "accounts")
public class Account {

    @Id
    private String username;

    private String password;

    private String role; // ADMIN / USER

    @OneToOne
    @JoinColumn(name = "mssv", referencedColumnName = "mssv", unique = true)
    @JsonIgnoreProperties("account")
    private Student student; // Liên kết tới Student (cho USER); NULL nếu là ADMIN

    // GETTER SETTER
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
}