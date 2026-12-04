package com.example.EmprendeUTP.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

// Oculta campos internos de Hibernate en el JSON
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "solicitudes_emprendedor")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SolicitudEmprendedor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false, length = 100)
    private String nombreEmprendimiento;

    @Column(nullable = false, length = 50)
    private String categoria;

    @Column(nullable = false, length = 300)
    private String descripcion;

    @Column(nullable = false, length = 100)
    private String puntoEntrega;

    @Column(nullable = false, length = 20)
    private String whatsapp;

    // Opcionales; se copian al emprendimiento al aprobar
    @Column(length = 100)
    private String instagram;

    @Column(length = 100)
    private String tiktok;

    @Column(nullable = false, length = 20)
    private String estado = "pendiente";

    @Column(length = 300)
    private String motivo;

    @Column(nullable = false)
    private LocalDate fecha = LocalDate.now();

    // Valores por defecto antes del INSERT
    @PrePersist
    private void asignarValoresPorDefecto() {
        if (estado == null) estado = "pendiente";
        if (fecha == null) fecha = LocalDate.now();
    }
}
