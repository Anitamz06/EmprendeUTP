package com.example.EmprendeUTP.repository;

import com.example.EmprendeUTP.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Long> {

    // Productos de un emprendimiento (los más antiguos primero)
    List<Producto> findByEmprendimientoIdOrderByIdAsc(Long emprendimientoId);

    // Catálogo: solo visibles, los más nuevos primero
    List<Producto> findByVisibleEnCatalogoTrueOrderByIdDesc();

    // ¿El emprendimiento tiene algún producto con stock?
    boolean existsByEmprendimiento_IdAndStockGreaterThan(Long emprendimientoId, Integer stock);
}
