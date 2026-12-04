package com.example.EmprendeUTP.security;

import com.example.EmprendeUTP.model.Usuario;

import java.time.Instant;
import java.util.List;


public record TokenEmitido(String token, Instant expiraEn, List<String> roles, Usuario usuario) {
}
