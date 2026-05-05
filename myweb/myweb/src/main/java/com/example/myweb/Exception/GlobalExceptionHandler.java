package com.example.myweb.Exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AppException.class)
    public ResponseEntity<?> handleAppException(AppException ex) {

        switch (ex.getMessage()) {
            case "USER_ID_EXISTS":
            case "ROOM_ID_EXISTS":
            case "HOPDONG_EXISTS":
                return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());

            case "USER_NOT_FOUND":
            case "ROOM_NOT_FOUND":
            case "HOPDONG_NOT_FOUND":
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ex.getMessage());

            case "ROOM_FULL":
            case "USER_ALREADY_HAS_ROOM":
            case "INVALID_USER_ROOM":
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());

            default:
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
        }
    }
}