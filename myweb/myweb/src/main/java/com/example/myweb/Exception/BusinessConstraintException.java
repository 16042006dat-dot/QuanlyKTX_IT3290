package com.example.myweb.Exception;

/**
 * Exception khi vi phạm ràng buộc nghiệp vụ (business constraint)
 * Ví dụ: Xóa sinh viên còn hợp đồng hiệu lực
 */
public class BusinessConstraintException extends RuntimeException {
    private String field;
    private Object rejectedValue;

    public BusinessConstraintException(String message) {
        super(message);
    }

    public BusinessConstraintException(String message, String field) {
        super(message);
        this.field = field;
    }

    public BusinessConstraintException(String message, String field, Object rejectedValue) {
        super(message);
        this.field = field;
        this.rejectedValue = rejectedValue;
    }

    public String getField() { return field; }
    public void setField(String field) { this.field = field; }

    public Object getRejectedValue() { return rejectedValue; }
    public void setRejectedValue(Object rejectedValue) { this.rejectedValue = rejectedValue; }
}