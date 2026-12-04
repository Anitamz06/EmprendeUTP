package com.example.EmprendeUTP.controller;

import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.security.Credenciales;
import com.example.EmprendeUTP.security.JwtService;
import com.example.EmprendeUTP.security.TokenEmitido;
import com.example.EmprendeUTP.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/*
 * Controller de autenticación con JWT: registro, login y usuario actual (/me).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(UsuarioService usuarioService,
                          AuthenticationManager authenticationManager,
                          JwtService jwtService) {
        this.usuarioService = usuarioService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    // POST /api/auth/registro  ->  201 creado con JWT | 409 el correo ya existe
    @PostMapping("/registro")
    public ResponseEntity<TokenEmitido> registro(@RequestBody Usuario usuario) {
        Usuario creado = usuarioService.registrar(usuario);
        if (creado == null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(jwtService.emitir(creado));
    }

    // POST /api/auth/login  ->  200 con JWT y usuario | 401 correo o contraseña incorrectos
    @PostMapping("/login")
    public ResponseEntity<TokenEmitido> login(@Valid @RequestBody Credenciales credenciales) {
        String emailNormalizado = credenciales.email().trim().toLowerCase();
        Authentication auth = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(emailNormalizado, credenciales.password()));
        return ResponseEntity.ok(jwtService.emitir(auth));
    }

    // GET /api/auth/me  ->  200 con usuario actualizado y JWT renovado (útil si cambió el rol)
    @GetMapping("/me")
    public ResponseEntity<TokenEmitido> me(@AuthenticationPrincipal Jwt jwt) {
        return usuarioService.buscarPorEmail(jwt.getSubject())
                .map(usuario -> ResponseEntity.ok(jwtService.emitir(usuario)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Map<String, String>> credencialesInvalidas() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("mensaje", "Correo o contraseña incorrectos"));
    }
}
