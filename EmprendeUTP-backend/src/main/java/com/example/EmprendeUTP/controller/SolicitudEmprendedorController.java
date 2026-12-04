package com.example.EmprendeUTP.controller;

import com.example.EmprendeUTP.model.SolicitudEmprendedor;
import com.example.EmprendeUTP.service.SolicitudEmprendedorService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/*
 * Capa Controller: recibe las peticiones HTTP y las delega al Service.
 * No lleva lógica de negocio, solo traduce HTTP <--> Service.
 */
@RestController
@RequestMapping("/api/solicitudes")
public class SolicitudEmprendedorController {

    private final SolicitudEmprendedorService solicitudEmprendedorService;

    public SolicitudEmprendedorController(SolicitudEmprendedorService solicitudEmprendedorService) {
        this.solicitudEmprendedorService = solicitudEmprendedorService;
    }

    // GET /api/solicitudes
    @GetMapping
    public List<SolicitudEmprendedor> listar() {
        return solicitudEmprendedorService.listar();
    }

    // GET /api/solicitudes/{id}
    @GetMapping("/{id}")
    public SolicitudEmprendedor buscarPorId(@PathVariable Long id) {
        return solicitudEmprendedorService.buscarPorId(id);
    }

    // GET /api/solicitudes/usuario/{usuarioId}/ultima  ->  200 con la solicitud | 204 si nunca envió una
    @GetMapping("/usuario/{usuarioId}/ultima")
    public ResponseEntity<SolicitudEmprendedor> ultimaDe(@PathVariable Long usuarioId) {
        SolicitudEmprendedor solicitud = solicitudEmprendedorService.ultimaDe(usuarioId);
        if (solicitud == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(solicitud);
    }

    // POST /api/solicitudes  (el usuario envía su solicitud; el JSON trae "usuario": { "id": ... })
    @PostMapping
    public ResponseEntity<SolicitudEmprendedor> enviar(@RequestBody SolicitudEmprendedor solicitudEmprendedor) {
        return ResponseEntity.status(HttpStatus.CREATED).body(solicitudEmprendedorService.enviar(solicitudEmprendedor));
    }

    // PUT /api/solicitudes/{id}/aprobar
    @PutMapping("/{id}/aprobar")
    public SolicitudEmprendedor aprobar(@PathVariable Long id) {
        return solicitudEmprendedorService.aprobar(id);
    }

    // PUT /api/solicitudes/{id}/rechazar  (el JSON trae { "motivo": "..." })
    @PutMapping("/{id}/rechazar")
    public SolicitudEmprendedor rechazar(@PathVariable Long id, @RequestBody SolicitudEmprendedor datos) {
        return solicitudEmprendedorService.rechazar(id, datos.getMotivo());
    }

    // PUT /api/solicitudes/{id}
    @PutMapping("/{id}")
    public SolicitudEmprendedor actualizar(@PathVariable Long id, @RequestBody SolicitudEmprendedor solicitudEmprendedor) {
        return solicitudEmprendedorService.actualizar(id, solicitudEmprendedor);
    }

    // DELETE /api/solicitudes/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        solicitudEmprendedorService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
