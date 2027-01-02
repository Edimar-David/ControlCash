package com.novaStack.backend.dto.transactions;

import com.novaStack.backend.model.TYPE;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequestDTO(
        @NotNull(message = "Tipo é obrigatório")
        TYPE type,

        @Size(max = 100, message = "Descrição deve ter no máximo 100 caracteres")
        String description,

        @NotNull(message = "Valor é obrigatório")
        @Positive(message = "Valor deve ser maior que zero")
        BigDecimal amount,

        @Size(max = 50, message = "Categoria deve ter no máximo 50 caracteres")
        String category,

        @NotNull(message = "Data é obrigatória")
        LocalDate date
) {
}
