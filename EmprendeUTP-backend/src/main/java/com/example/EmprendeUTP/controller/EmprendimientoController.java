package com.example.EmprendeUTP.controller;

import com.example.EmprendeUTP.model.Emprendimiento;
import com.example.EmprendeUTP.service.EmprendimientoService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/*
 * Capa Controller: recibe las peticiones HTTP y las delega al Service.
 * No lleva lógica de negocio, solo traduce HTTP <--> Service.
 */
@RestController
@RequestMapping("/api/emprendimientos")
public class EmprendimientoController {

    private final EmprendimientoService emprendimientoService;

    public EmprendimientoController(EmprendimientoService emprendimientoService) {
        this.emprendimientoService = emprendimientoService;
    }

    // GET /api/emprendimientos
    @GetMapping
    public List<Emprendimiento> listar() {
        return emprendimientoService.listar();
    }

    // GET /api/emprendimientos/{id}
    @GetMapping("/{id}")
    public Emprendimiento buscarPorId(@PathVariable Long id) {
        return emprendimientoService.buscarPorId(id);
    }

    // GET /api/emprendimientos/usuario/{usuarioId}  ->  200 con su emprendimiento | 204 si no tiene
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<Emprendimiento> buscarPorUsuario(@PathVariable Long usuarioId) {
        Emprendimiento emprendimiento = emprendimientoService.buscarPorUsuario(usuarioId);
        if (emprendimiento == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(emprendimiento);
    }

    // POST /api/emprendimientos
    @PostMapping
    public ResponseEntity<Emprendimiento> crear(@RequestBody Emprendimiento emprendimiento) {
        return ResponseEntity.status(HttpStatus.CREATED).body(emprendimientoService.crear(emprendimiento));
    }

    // PUT /api/emprendimientos/{id}
    @PutMapping("/{id}")
    public Emprendimiento actualizar(@PathVariable Long id, @RequestBody Emprendimiento emprendimiento) {
        return emprendimientoService.actualizar(id, emprendimiento);
    }

    // DELETE /api/emprendimientos/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        emprendimientoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
