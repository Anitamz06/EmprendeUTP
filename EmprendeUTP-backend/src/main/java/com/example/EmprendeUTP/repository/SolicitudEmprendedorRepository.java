package com.example.EmprendeUTP.repository;

import com.example.EmprendeUTP.model.SolicitudEmprendedor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SolicitudEmprendedorRepository extends JpaRepository<SolicitudEmprendedor, Long> {

    // La última solicitud de un usuario
    Optional<SolicitudEmprendedor> findFirstByUsuarioIdOrderByIdDesc(Long usuarioId);
}
