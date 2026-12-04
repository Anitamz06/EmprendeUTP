package com.example.EmprendeUTP.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Oculta campos internos de Hibernate en el JSON
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "reservas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Reserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Se reciben al reservar ({ id }), pero no se envían en el JSON
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario comprador;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "producto_id", nullable = false)
    private Producto producto;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precioUnitario;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;

    // Copia del punto de entrega al momento de reservar
    @Column(nullable = false, length = 210)
    private String puntoEntrega;

    // 30: "En el punto de recojo" tiene 21 caracteres
    @Column(nullable = false, length = 30)
    private String estado = "Confirmada";

    @Column(nullable = false)
    private LocalDateTime creadaEn = LocalDateTime.now();

    // Valores por defecto antes del INSERT
    @PrePersist
    private void asignarValoresPorDefecto() {
        if (estado == null) estado = "Confirmada";
        if (creadaEn == null) creadaEn = LocalDateTime.now();
    }

    // Datos para el JSON (cada getX() se envía como campo "x")

    public Long getProductoId() {
        return producto != null ? producto.getId() : null;
    }

    public String getNombreProducto() {
        return producto != null ? producto.getNombre() : null;
    }

    public String getCategoria() {
        return producto != null ? producto.getCategoria() : null;
    }

    public Long getEmprendimientoId() {
        return producto != null ? producto.getEmprendimiento().getId() : null;
    }

    public String getNombreEmprendimiento() {
        return producto != null ? producto.getEmprendimiento().getNombre() : null;
    }

    public String getEmailEmprendedor() {
        return producto != null ? producto.getEmprendimiento().getUsuario().getEmail() : null;
    }

    public Long getCompradorId() {
        return comprador != null ? comprador.getId() : null;
    }

    public String getNombreComprador() {
        return comprador != null ? comprador.getNombre() : null;
    }

    public String getEmailComprador() {
        return comprador != null ? comprador.getEmail() : null;
    }
}
