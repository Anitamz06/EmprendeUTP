package com.example.EmprendeUTP.service;

import com.example.EmprendeUTP.model.Emprendimiento;
import com.example.EmprendeUTP.model.SolicitudEmprendedor;
import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.repository.EmprendimientoRepository;
import com.example.EmprendeUTP.repository.SolicitudEmprendedorRepository;
import com.example.EmprendeUTP.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/*
 * Capa Service: aquí va la lógica de negocio.
 * Usa el Repository, que es quien habla con la BD.
 * Usa solicitudes, usuarios y emprendimientos.
 */
@Service
public class SolicitudEmprendedorService {

    private final SolicitudEmprendedorRepository solicitudEmprendedorRepository;
    private final UsuarioRepository usuarioRepository;
    private final EmprendimientoRepository emprendimientoRepository;

    // Inyección de dependencias por constructor
    public SolicitudEmprendedorService(SolicitudEmprendedorRepository solicitudEmprendedorRepository,
                                       UsuarioRepository usuarioRepository,
                                       EmprendimientoRepository emprendimientoRepository) {
        this.solicitudEmprendedorRepository = solicitudEmprendedorRepository;
        this.usuarioRepository = usuarioRepository;
        this.emprendimientoRepository = emprendimientoRepository;
    }

    // ENVIAR: guarda la solicitud y deja al usuario "pendiente"
    @Transactional
    public SolicitudEmprendedor enviar(SolicitudEmprendedor datos) {
        Usuario usuario = usuarioRepository.findById(datos.getUsuario().getId())
                .orElseThrow(() -> new RuntimeException("No existe el usuario con id: " + datos.getUsuario().getId()));

        datos.setUsuario(usuario);
        datos.setEstado("pendiente");
        datos.setMotivo(null);
        datos.setFecha(LocalDate.now());

        usuario.setEstadoSolicitud("pendiente");
        usuarioRepository.save(usuario);
        return solicitudEmprendedorRepository.save(datos);
    }

    // READ: todos
    @Transactional(readOnly = true)
    public List<SolicitudEmprendedor> listar() {
        return solicitudEmprendedorRepository.findAll();
    }

    // READ: uno por id
    @Transactional(readOnly = true)
    public SolicitudEmprendedor buscarPorId(Long id) {
        return solicitudEmprendedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No existe la solicitud con id: " + id));
    }

    // READ: última solicitud de un usuario (null si no tiene)
    @Transactional(readOnly = true)
    public SolicitudEmprendedor ultimaDe(Long usuarioId) {
        return solicitudEmprendedorRepository.findFirstByUsuarioIdOrderByIdDesc(usuarioId).orElse(null);
    }

    // APROBAR: solicitud aprobada + usuario emprendedor + emprendimiento creado (una transacción)
    @Transactional
    public SolicitudEmprendedor aprobar(Long id) {
        SolicitudEmprendedor solicitud = buscarPorId(id);
        solicitud.setEstado("aprobada");
        solicitud.setMotivo(null);

        Usuario usuario = solicitud.getUsuario();
        usuario.setRol("emprendedor");
        usuario.setEstadoSolicitud("aprobada");
        usuarioRepository.save(usuario);

        // No duplica el emprendimiento
        if (emprendimientoRepository.findByUsuarioId(usuario.getId()).isEmpty()) {
            Emprendimiento emprendimiento = new Emprendimiento();
            emprendimiento.setUsuario(usuario);
            emprendimiento.setNombre(solicitud.getNombreEmprendimiento());
            emprendimiento.setDescripcion(solicitud.getDescripcion());
            emprendimiento.setCategoria(solicitud.getCategoria());
            emprendimiento.setPuntoEntrega(solicitud.getPuntoEntrega());
            emprendimiento.setWhatsapp(solicitud.getWhatsapp());
            emprendimiento.setInstagram(solicitud.getInstagram());
            emprendimiento.setTiktok(solicitud.getTiktok());
            emprendimiento.setAbierto(false);
            emprendimientoRepository.save(emprendimiento);
        }
        return solicitudEmprendedorRepository.save(solicitud);
    }

    // RECHAZAR: guarda el motivo
    @Transactional
    public SolicitudEmprendedor rechazar(Long id, String motivo) {
        SolicitudEmprendedor solicitud = buscarPorId(id);
        solicitud.setEstado("rechazada");
        solicitud.setMotivo(motivo);

        Usuario usuario = solicitud.getUsuario();
        usuario.setEstadoSolicitud("rechazada");
        usuarioRepository.save(usuario);
        return solicitudEmprendedorRepository.save(solicitud);
    }

    // UPDATE: solo estado y motivo (la app usa aprobar/rechazar)
    @Transactional
    public SolicitudEmprendedor actualizar(Long id, SolicitudEmprendedor datos) {
        SolicitudEmprendedor solicitudEmprendedor = buscarPorId(id); // si no existe, lanza el error
        solicitudEmprendedor.setEstado(datos.getEstado());
        solicitudEmprendedor.setMotivo(datos.getMotivo());
        return solicitudEmprendedorRepository.save(solicitudEmprendedor);
    }

    // DELETE
    @Transactional
    public void eliminar(Long id) {
        SolicitudEmprendedor solicitudEmprendedor = buscarPorId(id);
        solicitudEmprendedorRepository.delete(solicitudEmprendedor);
    }
}
