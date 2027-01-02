package com.novaStack.backend.service;

import com.novaStack.backend.dto.transactions.SummaryDTO;
import com.novaStack.backend.dto.transactions.TransactionRequestDTO;
import com.novaStack.backend.dto.transactions.TransactionResponseDTO;
import com.novaStack.backend.model.TYPE;
import com.novaStack.backend.model.Transaction;
import com.novaStack.backend.model.User;
import com.novaStack.backend.repository.TransactionRepository;
import com.novaStack.backend.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TransactionService {


    EntityManager em;
    TransactionRepository repository;
    UserRepository userRepository;

    public TransactionService(EntityManager em, TransactionRepository repository, UserRepository userRepository) {
        this.em = em;
        this.repository = repository;
        this.userRepository = userRepository;
    }


    public TransactionResponseDTO create(TransactionRequestDTO dto) {

            if(dto.amount().compareTo(BigDecimal.ZERO) > 0) {

                User user = this.findUser();
                Transaction transaction = new Transaction(dto, user);
                repository.save(transaction);
                TransactionResponseDTO responseDTO = this.convertTransactionToResponseDTO(transaction);
                return responseDTO;
            }
            return null;
    }

    public @Nullable List<Transaction> findAll() {
        User user = this.findUser();
        List<Transaction> allTransactions = repository.findByUser(user);
        return allTransactions;
    }

    public TransactionResponseDTO findById(Long id) {
        User user = this.findUser();
        Transaction transaction = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Transação não encontrada."
                ));
            TransactionResponseDTO dto = new TransactionResponseDTO(
                    transaction.getId(),
                    transaction.getType(),
                    transaction.getDescription(),
                    transaction.getAmount(),
                    transaction.getCategory(),
                    transaction.getDate());
            return dto;

    }

    public TransactionResponseDTO update(Long id, TransactionRequestDTO dto) {
        User user = this.findUser();
        Transaction transaction = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Transação não encontrada."
                ));

        transaction.setDescription(dto.description());
        transaction.setDate(dto.date());
        transaction.setAmount(dto.amount());
        transaction.setType(dto.type());
        transaction.setCategory(dto.category());

        repository.save(transaction);

        TransactionResponseDTO responseDTO = this.convertTransactionToResponseDTO(transaction);
        return responseDTO;
    }

    public void delete(Long id) {
        User user = this.findUser();
        Transaction transaction = repository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Transação não encontrada."
                ));
        repository.delete(transaction);

    }



    public SummaryDTO summary(Integer month, Integer year) {

        User user = this.findUser();

        LocalDate start;
        LocalDate end;

        if (month != null && year != null) {
            start = LocalDate.of(year, month, 1);
            end = start.plusMonths(1);
        } else {
            start = LocalDate.of(2000, 1, 1);
            end = LocalDate.of(2100, 1, 1);
        }

        SummaryDTO summary = repository.findSummary(user , start, end );
        System.out.println(summary);
        return summary;
    }

    public List<TransactionResponseDTO> getPageTransactions(LocalDate startDate, LocalDate endDate, TYPE type, Integer page, Integer size) {
        User user = this.findUser();
        if(page == null) page = 0;
        if(size == null) size = 10;
        Pageable pageable = PageRequest.of(page, size);

        StringBuilder jpql = new StringBuilder("SELECT t FROM Transaction t WHERE ");
        jpql.append("t.user = :user");
        if (startDate != null) {
            jpql.append(" AND t.date > :startDate");
        }

        if (endDate != null) {
            jpql.append(" AND t.date < :endDate");
        }

        if (type != null) {
            jpql.append(" AND t.type = :type");
        }
            jpql.append(" ORDER BY t.date DESC");

        TypedQuery<Transaction> query = em.createQuery(jpql.toString(), Transaction.class);

        query.setParameter("user", user);
        if (startDate != null) query.setParameter("startDate", startDate);
        if (endDate != null) query.setParameter("endDate", endDate);
        if (type != null) query.setParameter("type", type);


        query.setFirstResult((int) pageable.getOffset());
        query.setMaxResults(pageable.getPageSize());

        List<Transaction> transactions = query.getResultList();

        List<TransactionResponseDTO> transactionsDTO =  transactions.stream().map(
                t -> new TransactionResponseDTO(
                                            t.getId(),
                                            t.getType(),
                                            t.getDescription(),
                                            t.getAmount(),
                                            t.getCategory(),
                                            t.getDate()
                                            ))
                .collect(Collectors.toList());

        transactionsDTO.forEach(System.out::println);
        return transactionsDTO;
    }



    private TransactionResponseDTO convertTransactionToResponseDTO(Transaction transaction){
        TransactionResponseDTO responseDTO = new TransactionResponseDTO(
                transaction.getId(),
                transaction.getType(),
                transaction.getDescription(),
                transaction.getAmount(),
                transaction.getCategory(),
                transaction.getDate()
        );
        return responseDTO;
    }

    private User findUser(){
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String emailUser = authentication.getName();
        User user = (User) authentication.getPrincipal();
        return user;
    }
}
