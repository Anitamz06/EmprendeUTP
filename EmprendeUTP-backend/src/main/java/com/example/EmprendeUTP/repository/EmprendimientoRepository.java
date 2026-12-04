package com.example.EmprendeUTP.repository;

import com.example.EmprendeUTP.model.Emprendimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EmprendimientoRepository extends JpaRepository<Emprendimiento, Long> {

    // El emprendimiento de un usuario
    Optional<Emprendimiento> findByUsuarioId(Long usuarioId);
}
