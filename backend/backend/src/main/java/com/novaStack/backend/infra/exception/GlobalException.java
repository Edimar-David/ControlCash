package com.novaStack.backend.infra.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalException {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ResponseError> catchGlobalException(Exception ex){
        System.out.println(ex.getMessage());
        ResponseError response = new ResponseError(
                "An unexpected error occurred",
                HttpStatus.INTERNAL_SERVER_ERROR,
                LocalDateTime.now()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ResponseError> handleResponseStatus(ResponseStatusException ex) {
        ResponseError response = new ResponseError(
                ex.getReason(),
                HttpStatus.valueOf(ex.getStatusCode().value()),
                LocalDateTime.now()
        );
        return ResponseEntity.status(ex.getStatusCode()).body(response);
    }


}

