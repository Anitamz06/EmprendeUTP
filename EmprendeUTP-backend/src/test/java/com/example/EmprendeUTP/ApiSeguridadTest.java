package com.example.EmprendeUTP;

import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.repository.UsuarioRepository;
import com.example.EmprendeUTP.security.JwtConfig;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.Instant;
import java.util.Base64;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiSeguridadTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JwtEncoder encoder;

    @Autowired
    UsuarioRepository usuarioRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @BeforeEach
    void prepararUsuarios() {
        crearSiNoExiste("u24000001@utp.edu.pe", "Comprador Prueba", "Comprador123!", "comprador");
        crearSiNoExiste("u24000002@utp.edu.pe", "Emprendedor Prueba", "Emprendedor123!", "emprendedor");
    }

    private void crearSiNoExiste(String email, String nombre, String password, String rol) {
        if (usuarioRepository.findByEmail(email).isEmpty()) {
            Usuario u = new Usuario();
            u.setNombre(nombre);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode(password));
            u.setRol(rol);
            u.setEstadoSolicitud("ninguna");
            usuarioRepository.save(u);
        }
    }

    private ResultActions login(String email, String password) throws Exception {
        return mvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)));
    }

    private String token(String email, String password) throws Exception {
        String cuerpo = login(email, password)
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return JsonPath.read(cuerpo, "$.token");
    }

    private ResultActions pedir(String ruta, String token) throws Exception {
        return mvc.perform(get(ruta).header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    private String firmar(String emisor, Instant emitido, Instant expira) {
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(emisor)
                .subject("u24207359@utp.edu.pe")
                .issuedAt(emitido)
                .expiresAt(expira)
                .claim("nombre", "Prueba")
                .claim(JwtConfig.CLAIM_ROLES, List.of("ADMIN"))
                .build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
    }

    @Test
    void rutasPublicasNoPidenToken() throws Exception {
        mvc.perform(get("/api/productos/catalogo")).andExpect(status().isOk());
        mvc.perform(get("/api/reservas/populares")).andExpect(status().isOk());
    }

    @Test
    void loginAdminDevuelveJwtYUsuarioSinPassword() throws Exception {
        login("U24207359@utp.edu.pe", "Anita06110520##")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.roles", contains("ADMIN")))
                .andExpect(jsonPath("$.usuario.email").value("u24207359@utp.edu.pe"))
                .andExpect(jsonPath("$.usuario.password").doesNotExist());
    }

    @Test
    void registroCifraPasswordYDevuelveJwtComoComprador() throws Exception {
        mvc.perform(post("/api/auth/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Nuevo Alumno\",\"email\":\"U24999999@utp.edu.pe\",\"password\":\"Clave123!\",\"rol\":\"admin\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.roles", contains("COMPRADOR")))
                .andExpect(jsonPath("$.usuario.rol").value("comprador"))
                .andExpect(jsonPath("$.usuario.password").doesNotExist());

        Usuario guardado = usuarioRepository.findByEmail("u24999999@utp.edu.pe").orElseThrow();
        assertThat(guardado.getPassword()).startsWith("$2");
    }

    @Test
    void credencialesInvalidasDan401() throws Exception {
        login("u24000001@utp.edu.pe", "Incorrecta123!")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensaje").value("Correo o contraseña incorrectos"));
    }

    @Test
    void sinTokenEnRutaProtegidaDa401() throws Exception {
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/solicitudes")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void cadaRolAccedeSoloALoSuyo() throws Exception {
        String tokenComprador = token("u24000001@utp.edu.pe", "Comprador123!");
        String tokenEmprendedor = token("u24000002@utp.edu.pe", "Emprendedor123!");
        String tokenAdmin = token("u24207359@utp.edu.pe", "Anita06110520##");

        // Comprador
        pedir("/api/auth/me", tokenComprador).andExpect(status().isOk());
        pedir("/api/reservas/comprador/1", tokenComprador).andExpect(status().isOk());
        pedir("/api/usuarios", tokenComprador).andExpect(status().isForbidden());
        pedir("/api/productos", tokenComprador).andExpect(status().isForbidden());
        pedir("/api/productos/emprendimiento/1", tokenComprador).andExpect(status().isForbidden());

        // Emprendedor
        pedir("/api/productos/emprendimiento/1", tokenEmprendedor).andExpect(status().isOk());
        pedir("/api/reservas/comprador/1", tokenEmprendedor).andExpect(status().isForbidden());
        pedir("/api/usuarios", tokenEmprendedor).andExpect(status().isForbidden());

        // Admin
        pedir("/api/usuarios", tokenAdmin).andExpect(status().isOk());
        pedir("/api/productos", tokenAdmin).andExpect(status().isOk());
        pedir("/api/solicitudes", tokenAdmin).andExpect(status().isOk());
    }

    @Test
    void tokenAlteradoExpiradoODeOtroEmisorEsRechazado() throws Exception {
        String[] partes = token("u24000001@utp.edu.pe", "Comprador123!").split("\\.");
        String contenido = new String(Base64.getUrlDecoder().decode(partes[1]));
        String alterado = contenido.replace("\"COMPRADOR\"", "\"ADMIN\"");
        String falso = partes[0] + "." + Base64.getUrlEncoder().withoutPadding()
                .encodeToString(alterado.getBytes()) + "." + partes[2];

        pedir("/api/usuarios", falso).andExpect(status().isUnauthorized());

        Instant ahora = Instant.now();
        String expirado = firmar(JwtConfig.EMISOR, ahora.minusSeconds(7200), ahora.minusSeconds(3600));
        pedir("/api/auth/me", expirado).andExpect(status().isUnauthorized());

        String otroEmisor = firmar("otra-app", ahora, ahora.plusSeconds(600));
        pedir("/api/auth/me", otroEmisor).andExpect(status().isUnauthorized());
    }

    @Test
    void preflightCorsPermiteAuthorizationDesdeLiveServer() throws Exception {
        mvc.perform(options("/api/usuarios")
                        .header(HttpHeaders.ORIGIN, "http://127.0.0.1:5500")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "Authorization, Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://127.0.0.1:5500"));
    }
}
