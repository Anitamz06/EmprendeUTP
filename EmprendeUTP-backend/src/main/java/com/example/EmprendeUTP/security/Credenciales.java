package com.example.EmprendeUTP.security;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


public record Credenciales(
        @NotBlank @Size(max = 100) String email,
        @NotBlank @Size(max = 100) String password) {
}
