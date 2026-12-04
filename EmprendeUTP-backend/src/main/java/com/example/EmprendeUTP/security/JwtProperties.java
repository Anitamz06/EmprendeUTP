package com.example.EmprendeUTP.security;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;


@ConfigurationProperties("emprende.jwt")
public record JwtProperties(
        @DefaultValue("") String secreto,
        @DefaultValue("2h") Duration expiracion) {
}
