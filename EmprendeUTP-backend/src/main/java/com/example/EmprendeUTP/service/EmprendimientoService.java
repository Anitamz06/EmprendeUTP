package com.example.EmprendeUTP.service;

import com.example.EmprendeUTP.model.Emprendimiento;
import com.example.EmprendeUTP.repository.EmprendimientoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/*
 * Capa Service: aquí va la lógica de negocio.
 * Usa el Repository, que es quien habla con la BD.
 */
@Service
public class EmprendimientoService {

    private final EmprendimientoRepository emprendimientoRepository;

    // Inyección de dependencias por constructor
    public EmprendimientoService(EmprendimientoRepository emprendimientoRepository) {
        this.emprendimientoRepository = emprendimientoRepository;
    }

    // CREATE
    @Transactional
    public Emprendimiento crear(Emprendimiento emprendimiento) {
        return emprendimientoRepository.save(emprendimiento);
    }

    // READ: todos
    @Transactional(readOnly = true)
    public List<Emprendimiento> listar() {
        return emprendimientoRepository.findAll();
    }

    // READ: uno por id
    @Transactional(readOnly = true)
    public Emprendimiento buscarPorId(Long id) {
        return emprendimientoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No existe el emprendimiento con id: " + id));
    }

    // READ: el emprendimiento de un usuario, o null si todavía no tiene
    @Transactional(readOnly = true)
    public Emprendimiento buscarPorUsuario(Long usuarioId) {
        return emprendimientoRepository.findByUsuarioId(usuarioId).orElse(null);
    }

    // UPDATE: copia solo los campos editables
    @Transactional
    public Emprendimiento actualizar(Long id, Emprendimiento datos) {
        Emprendimiento emprendimiento = buscarPorId(id); // si no existe, lanza el error
        emprendimiento.setNombre(datos.getNombre());
        emprendimiento.setDescripcion(datos.getDescripcion());
        emprendimiento.setCategoria(datos.getCategoria());
        emprendimiento.setAbierto(datos.getAbierto());
        emprendimiento.setHorarioTexto(datos.getHorarioTexto());
        emprendimiento.setPuntoEntrega(datos.getPuntoEntrega());
        emprendimiento.setWhatsapp(datos.getWhatsapp());
        emprendimiento.setLogoUrl(datos.getLogoUrl());
        emprendimiento.setInstagram(datos.getInstagram());
        emprendimiento.setTiktok(datos.getTiktok());
        emprendimiento.setUbicacionPabellon(datos.getUbicacionPabellon());
        emprendimiento.setUbicacionDetalle(datos.getUbicacionDetalle());
        return emprendimientoRepository.save(emprendimiento);
    }

    // DELETE
    @Transactional
    public void eliminar(Long id) {
        Emprendimiento emprendimiento = buscarPorId(id);
        emprendimientoRepository.delete(emprendimiento);
    }
}
