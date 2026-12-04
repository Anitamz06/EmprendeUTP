package com.example.EmprendeUTP.config;

import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/*
 * Al arrancar Spring Boot: crea el admin si no existe y asegura que las claves esten cifradas con BCrypt.
 */
@Component
public class DatosIniciales implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public DatosIniciales(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        String emailAdmin = "u24207359@utp.edu.pe";
        if (usuarioRepository.findByEmail(emailAdmin).isEmpty()) {
            Usuario admin = new Usuario();
            admin.setNombre("Administrador EmprendeUTP");
            admin.setEmail(emailAdmin);
            admin.setPassword(passwordEncoder.encode("Anita06110520##"));
            admin.setRol("admin");
            admin.setEstadoSolicitud("ninguna");
            usuarioRepository.save(admin);
        }

        // Migra contraseñas existentes en texto plano a BCrypt sin alterar las ya cifradas
        for (Usuario usuario : usuarioRepository.findAll()) {
            String pass = usuario.getPassword();
            if (pass != null && !esHashBcrypt(pass)) {
                usuario.setPassword(passwordEncoder.encode(pass));
                usuarioRepository.save(usuario);
            }
        }
    }

    private boolean esHashBcrypt(String password) {
        return password.startsWith("$2a$") || password.startsWith("$2b$") || password.startsWith("$2y$");
    }
}
