package com.example.EmprendeUTP.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

// Oculta campos internos de Hibernate en el JSON
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "usuarios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(unique = true, nullable = false, length = 100)
    private String email;

    // Se recibe en el JSON, pero nunca se envía
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 20)
    private String rol = "comprador";

    @Column(nullable = false, length = 20)
    private String estadoSolicitud = "ninguna";

    // Valores por defecto antes del INSERT (si el JSON los trae en null)
    @PrePersist
    private void asignarValoresPorDefecto() {
        if (rol == null) rol = "comprador";
        if (estadoSolicitud == null) estadoSolicitud = "ninguna";
    }
}
