package com.example.myweb.Repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.example.myweb.Entity.Account;

@Repository
public interface AccountRepository extends JpaRepository<Account, String> {
    Optional<Account> findByUsername(String username);
    Optional<Account> findByStaff_StaffId(Integer staffId);

    // Nạp kèm roles + permissions cho JwtFilter (tránh LazyInitializationException)
    @Query("SELECT DISTINCT a FROM Account a " +
           "LEFT JOIN FETCH a.roles r " +
           "LEFT JOIN FETCH r.permissions " +
           "WHERE a.username = :username")
    Optional<Account> findWithRolesByUsername(@Param("username") String username);
}
