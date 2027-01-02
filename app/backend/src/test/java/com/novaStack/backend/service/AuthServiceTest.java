package com.novaStack.backend.service;

import com.novaStack.backend.dto.auth.AuthenticatedResponseDTO;
import com.novaStack.backend.dto.auth.LoginRequestDTO;
import com.novaStack.backend.dto.auth.RegisterRequestDTO;
import com.novaStack.backend.model.User;
import com.novaStack.backend.repository.PendingUserRepository;
import com.novaStack.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.Assert;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PendingUserRepository pendingUserRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthService authService;

    //Login
    @Test
    void should_GenerateToken_When_CredentialsAreValid() {
        LoginRequestDTO dto = new LoginRequestDTO(
                "teste@email.com",
                "password123"
        );

        when(userRepository.findByEmail(dto.email())).thenReturn(
                Optional.of(new User(
                                "name",
                                "teste@email.com",
                                "password123"
                        )
                )
        );

        when(passwordEncoder.matches(dto.password(), "password123")).thenReturn(true);

        AuthenticatedResponseDTO result = authService.login(dto);

        assertNotNull(result);

    }

    @Test
    void should_ThrowAuthenticationException_When_UserDoesNotExist() {
        LoginRequestDTO dto = new LoginRequestDTO(
                "teste@email.com",
                "password123"
        );

        when(userRepository.findByEmail(dto.email())).thenReturn(
                Optional.empty());



        assertThrows(
                IllegalArgumentException.class,
                () -> authService.login(dto)
        );


        verify(passwordEncoder, never()).matches(anyString(), anyString());
    }

    @Test
    void    should_ThrowAuthenticationException_When_PasswordIsInvalid() {
        LoginRequestDTO dto = new LoginRequestDTO(
                "teste@email.com",
                "password123"
        );

        when(userRepository.findByEmail(dto.email())).thenReturn(
                Optional.of(new User(
                                "name",
                                "teste@email.com",
                                "password123"
                        )
                )
        );

        when(passwordEncoder.matches(dto.password(), "password123")).thenReturn(false);


        assertThrows(
                IllegalArgumentException.class,
                () -> authService.login(dto)
        );
    }


    //Register
    @Test
    void should_RegisterUser_When_RegistrationDataIsValid() {
        RegisterRequestDTO dto = new RegisterRequestDTO(
                "Teste",
                "teste@email.com",
                "password123"
        );

        when(userRepository.findByEmail("teste@email.com"))
                .thenReturn(Optional.empty());

        when(pendingUserRepository.existsByEmail("teste@email.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("password123"))
                .thenReturn("senha-criptografada");

        authService.register(dto);

        verify(pendingUserRepository).save(argThat(user ->
                user.getName().equals("Teste")
                        && user.getEmail().equals("teste@email.com")
                        && user.getPassword().equals("senha-criptografada")
        ));
    }

    @Test
    void should_RejectRegistration_When_EmailAlreadyExists(){
        RegisterRequestDTO dto = new RegisterRequestDTO(
                "Teste",
                "teste@email.com",
                "password123"
        );

        when(userRepository.findByEmail("teste@email.com"))
                .thenReturn(Optional.empty());

        when(pendingUserRepository.existsByEmail("teste@email.com"))
                .thenReturn(true);

        assertThrows(
                IllegalArgumentException.class,
                () -> authService.register(dto)
        );

        verify(pendingUserRepository, never()).save(any());

    }

    //Reset Password

}