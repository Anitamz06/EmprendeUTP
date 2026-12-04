package com.example.EmprendeUTP.controller;

import com.example.EmprendeUTP.model.Reserva;
import com.example.EmprendeUTP.service.ReservaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/*
 * Capa Controller: recibe las peticiones HTTP y las delega al Service.
 * No lleva lógica de negocio, solo traduce HTTP <--> Service.
 */
@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    // GET /api/reservas
    @GetMapping
    public List<Reserva> listar() {
        return reservaService.listar();
    }

    // GET /api/reservas/populares  ->  [ids de productos], los más reservados primero
    @GetMapping("/populares")
    public List<Long> populares() {
        return reservaService.idsPopulares(4);
    }

    // GET /api/reservas/comprador/{usuarioId}  ("Mis reservas")
    @GetMapping("/comprador/{usuarioId}")
    public List<Reserva> listarPorComprador(@PathVariable Long usuarioId) {
        return reservaService.listarPorComprador(usuarioId);
    }

    // GET /api/reservas/emprendimiento/{emprendimientoId}  ("Pedidos")
    @GetMapping("/emprendimiento/{emprendimientoId}")
    public List<Reserva> listarPorEmprendimiento(@PathVariable Long emprendimientoId) {
        return reservaService.listarPorEmprendimiento(emprendimientoId);
    }

    // GET /api/reservas/{id}
    @GetMapping("/{id}")
    public Reserva buscarPorId(@PathVariable Long id) {
        return reservaService.buscarPorId(id);
    }

    // POST /api/reservas  ->  201 | 409 con { "mensaje": "..." }
    @PostMapping
    public ResponseEntity<?> reservar(@RequestBody Reserva reserva) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(reservaService.reservar(reserva));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
        }
    }

    // PUT /api/reservas/{id}/estado  (el JSON trae { "estado": "..." })
    @PutMapping("/{id}/estado")
    public ResponseEntity<?> cambiarEstado(@PathVariable Long id, @RequestBody Reserva datos) {
        try {
            return ResponseEntity.ok(reservaService.cambiarEstado(id, datos.getEstado()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
        }
    }

    // PUT /api/reservas/{id}
    @PutMapping("/{id}")
    public Reserva actualizar(@PathVariable Long id, @RequestBody Reserva reserva) {
        return reservaService.actualizar(id, reserva);
    }

    // DELETE /api/reservas/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        reservaService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
