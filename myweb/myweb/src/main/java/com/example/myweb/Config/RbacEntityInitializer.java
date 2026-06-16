package com.example.myweb.Config;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.Permission;
import com.example.myweb.Entity.Role;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.PermissionRepository;
import com.example.myweb.Repository.RoleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * Nạp tầng RBAC dạng entity JPA (roles / permissions / role_permissions) từ {@link RbacSeedData},
 * và backfill account_roles: gán cho mỗi Account một Role trùng với cột role (String) hiện có.
 * Chạy sau AdminInitializer (@Order 1) và RbacDataInitializer (@Order 2).
 */
@Component
@Order(4)
public class RbacEntityInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(RbacEntityInitializer.class);

    private final PermissionRepository permissionRepo;
    private final RoleRepository roleRepo;
    private final AccountRepository accountRepo;

    public RbacEntityInitializer(PermissionRepository permissionRepo,
                                 RoleRepository roleRepo,
                                 AccountRepository accountRepo) {
        this.permissionRepo = permissionRepo;
        this.roleRepo = roleRepo;
        this.accountRepo = accountRepo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedPermissions();
        seedRoles();
        backfillAccountRoles();
        log.info("✅ RBAC entity: roles/permissions đã đồng bộ.");
    }

    private void seedPermissions() {
        for (String name : RbacSeedData.allPermissions()) {
            permissionRepo.findByName(name)
                    .orElseGet(() -> permissionRepo.save(new Permission(name)));
        }
    }

    private void seedRoles() {
        for (Map.Entry<String, Set<String>> e : RbacSeedData.ROLE_PERMISSIONS.entrySet()) {
            String roleName = e.getKey();
            Role role = roleRepo.findByName(roleName).orElseGet(() -> roleRepo.save(new Role(roleName)));

            Set<Permission> perms = new HashSet<>();
            for (String permName : e.getValue()) {
                permissionRepo.findByName(permName).ifPresent(perms::add);
            }
            role.setPermissions(perms);
            roleRepo.save(role);
        }
    }

    private void backfillAccountRoles() {
        int updated = 0;
        for (Account acc : accountRepo.findAll()) {
            String roleName = acc.getRole();
            if (roleName == null || roleName.isBlank()) continue;

            Role role = roleRepo.findByName(roleName.trim().toUpperCase()).orElse(null);
            if (role == null) continue;

            boolean already = acc.getRoles().stream()
                    .anyMatch(r -> r.getName().equalsIgnoreCase(roleName.trim()));
            if (!already) {
                acc.getRoles().add(role);
                accountRepo.save(acc);
                updated++;
            }
        }
        if (updated > 0) log.info("✅ RBAC entity: gán role cho {} tài khoản.", updated);
    }
}
