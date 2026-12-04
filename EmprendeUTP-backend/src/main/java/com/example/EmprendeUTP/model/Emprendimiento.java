package com.example.EmprendeUTP.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

// Oculta campos internos de Hibernate en el JSON
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "emprendimientos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Emprendimiento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, unique = true)
    private Usuario usuario;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 300)
    private String descripcion;

    @Column(nullable = false, length = 50)
    private String categoria;

    // Empieza cerrado
    @Column(nullable = false)
    private Boolean abierto = false;

    @Column(length = 100)
    private String horarioTexto;

    @Column(nullable = false, length = 100)
    private String puntoEntrega;

    @Column(length = 20)
    private String whatsapp;

    // Logo en base64 (texto largo)
    @Column(columnDefinition = "TEXT")
    private String logoUrl;

    @Column(length = 100)
    private String instagram;

    @Column(length = 100)
    private String tiktok;

    // Ubicación del día (se marca al abrir)
    @Column(length = 100)
    private String ubicacionPabellon;

    @Column(length = 100)
    private String ubicacionDetalle;

    // Valores por defecto antes del INSERT
    @PrePersist
    private void asignarValoresPorDefecto() {
        if (abierto == null) abierto = false;
    }
}
