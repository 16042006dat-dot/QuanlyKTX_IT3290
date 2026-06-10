package com.example.myweb.Service;

import com.example.myweb.Entity.AuditLog;
import com.example.myweb.Repository.AuditLogRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuditLogService {

    private final AuditLogRepository repo;

    public AuditLogService(AuditLogRepository repo) {
        this.repo = repo;
    }

    public void log(String tableName, String recordId, String action, String oldValue, String newValue) {
        AuditLog entry = new AuditLog();
        entry.setTableName(tableName);
        entry.setRecordId(recordId);
        entry.setAction(action);
        entry.setOldValue(oldValue);
        entry.setNewValue(newValue);
        entry.setChangedAt(LocalDateTime.now());

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        entry.setChangedBy(auth != null ? auth.getName() : "system");

        repo.save(entry);
    }
}
