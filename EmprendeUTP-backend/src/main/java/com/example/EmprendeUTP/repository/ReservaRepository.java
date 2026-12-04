package com.example.EmprendeUTP.repository;

import com.example.EmprendeUTP.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// El "_" indica una relación: Comprador_Id = comprador.id
@Repository
public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    // "Mis reservas" del comprador
    List<Reserva> findByComprador_IdOrderByIdDesc(Long compradorId);

    // "Pedidos" de un emprendimiento (reserva → producto → emprendimiento)
    List<Reserva> findByProducto_Emprendimiento_IdOrderByIdDesc(Long emprendimientoId);

    // Para los populares: reservas no canceladas
    List<Reserva> findByEstadoNot(String estado);

    // ¿El producto tiene reservas?
    boolean existsByProducto_Id(Long productoId);
}
