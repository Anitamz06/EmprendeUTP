package com.example.EmprendeUTP.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

// Oculta campos internos de Hibernate en el JSON
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "productos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "emprendimiento_id", nullable = false)
    private Emprendimiento emprendimiento;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, length = 50)
    private String categoria;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Column(nullable = false)
    private Integer stock = 0;

    // Imagen en base64 (texto largo)
    @Column(columnDefinition = "TEXT")
    private String imagenUrl;

    // false = oculto por el admin
    @Column(nullable = false)
    private Boolean visibleEnCatalogo = true;

    // Valores por defecto antes del INSERT
    @PrePersist
    private void asignarValoresPorDefecto() {
        if (stock == null) stock = 0;
        if (visibleEnCatalogo == null) visibleEnCatalogo = true;
    }
}
