package com.example.EmprendeUTP.service;

import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/*
 * Capa Service: aquí va la lógica de negocio.
 * Usa el Repository, que es quien habla con la BD.
 */
@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    // Inyección de dependencias por constructor
    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // CREATE
    @Transactional
    public Usuario crear(Usuario usuario) {
        if (usuario.getEmail() != null) {
            usuario.setEmail(usuario.getEmail().trim().toLowerCase());
        }
        if (usuario.getPassword() != null && !usuario.getPassword().isBlank()) {
            usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        }
        return usuarioRepository.save(usuario);
    }

    // READ: todos
    @Transactional(readOnly = true)
    public List<Usuario> listar() {
        return usuarioRepository.findAll();
    }

    // READ: uno por id
    @Transactional(readOnly = true)
    public Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No existe el usuario con id: " + id));
    }

    // READ: uno por email
    @Transactional(readOnly = true)
    public Optional<Usuario> buscarPorEmail(String email) {
        if (email == null) return Optional.empty();
        return usuarioRepository.findByEmail(email.trim().toLowerCase());
    }

    // UPDATE: busca el registro y copia solo los campos que se pueden cambiar
    @Transactional
    public Usuario actualizar(Long id, Usuario datos) {
        Usuario usuario = buscarPorId(id); // si no existe, lanza el error
        usuario.setNombre(datos.getNombre());
        usuario.setEmail(datos.getEmail());
        usuario.setRol(datos.getRol());
        usuario.setEstadoSolicitud(datos.getEstadoSolicitud());
        return usuarioRepository.save(usuario);
    }

    // DELETE
    @Transactional
    public void eliminar(Long id) {
        Usuario usuario = buscarPorId(id);
        usuarioRepository.delete(usuario);
    }

    // REGISTRO: siempre como comprador y clave cifrada con BCrypt; null si el correo ya existe (409)
    @Transactional
    public Usuario registrar(Usuario datos) {
        String email = datos.getEmail().trim().toLowerCase();
        if (usuarioRepository.findByEmail(email).isPresent()) {
            return null;
        }
        datos.setEmail(email);
        datos.setPassword(passwordEncoder.encode(datos.getPassword()));
        datos.setRol("comprador");
        datos.setEstadoSolicitud("ninguna");
        return usuarioRepository.save(datos);
    }

    // LOGIN: verifica correo y hash BCrypt
    @Transactional(readOnly = true)
    public Usuario login(String email, String password) {
        return usuarioRepository.findByEmail(email.trim().toLowerCase())
                .filter(u -> passwordEncoder.matches(password, u.getPassword()))
                .orElse(null);
    }
}
