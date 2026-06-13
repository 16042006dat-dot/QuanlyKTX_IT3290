package com.example.myweb.Entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "parent")
public class PhuHuynh {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "parent_id")
    private Integer parentId;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "address")
    private String address;

    @Column(name = "occupation")
    private String occupation;

    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Student> students = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "parent_phone", joinColumns = @JoinColumn(name = "parent_id"))
    @Column(name = "phone")
    private List<String> phoneNumbers = new ArrayList<>();

    @OneToOne(mappedBy = "parent", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnoreProperties("parent")
    private Account account;

    public void addStudent(Student student) {
        students.add(student);
        student.setParent(this);
    }

    public void removeStudent(Student student) {
        students.remove(student);
        student.setParent(null);
    }
}
