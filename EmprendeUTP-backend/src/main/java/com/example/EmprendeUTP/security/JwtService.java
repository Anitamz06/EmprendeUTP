package com.example.EmprendeUTP.security;

import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;


@Service
@RequiredArgsConstructor
public class JwtService {

    private final JwtEncoder encoder;
    private final JwtProperties props;
    private final UsuarioRepository usuarios;

    public TokenEmitido emitir(Authentication autenticacion) {
        Usuario usuario = usuarios.findByEmail(autenticacion.getName()).orElseThrow();
        return emitir(usuario);
    }

    public TokenEmitido emitir(Usuario usuario) {
        List<String> roles = List.of(usuario.getRol().toUpperCase());
        Instant ahora = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant expira = ahora.plus(props.expiracion());

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(JwtConfig.EMISOR)
                .subject(usuario.getEmail())
                .issuedAt(ahora)
                .expiresAt(expira)
                .id(UUID.randomUUID().toString())
                .claim("id", usuario.getId())
                .claim("nombre", usuario.getNombre())
                .claim(JwtConfig.CLAIM_ROLES, roles)
                .build();
        JwsHeader cabecera = JwsHeader.with(MacAlgorithm.HS256).type("JWT").build();
        String token = encoder.encode(JwtEncoderParameters.from(cabecera, claims)).getTokenValue();
        return new TokenEmitido(token, expira, roles, usuario);
    }
}
