package com.example.EmprendeUTP.controller;

import com.example.EmprendeUTP.model.Producto;
import com.example.EmprendeUTP.service.ProductoService;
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
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    // GET /api/productos
    @GetMapping
    public List<Producto> listar() {
        return productoService.listar();
    }

    // GET /api/productos/{id}
    @GetMapping("/{id}")
    public Producto buscarPorId(@PathVariable Long id) {
        return productoService.buscarPorId(id);
    }

    // GET /api/productos/catalogo  (cada producto trae anidado su emprendimiento)
    @GetMapping("/catalogo")
    public List<Producto> listarCatalogo() {
        return productoService.listarCatalogo();
    }

    // GET /api/productos/emprendimiento/{emprendimientoId}
    @GetMapping("/emprendimiento/{emprendimientoId}")
    public List<Producto> listarPorEmprendimiento(@PathVariable Long emprendimientoId) {
        return productoService.listarPorEmprendimiento(emprendimientoId);
    }

    // POST /api/productos
    @PostMapping
    public ResponseEntity<Producto> crear(@RequestBody Producto producto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.crear(producto));
    }

    // PUT /api/productos/{id}
    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable Long id, @RequestBody Producto producto) {
        return productoService.actualizar(id, producto);
    }

    // DELETE /api/productos/{id}  ->  204 | 409 con { "mensaje": "..." } si tiene reservas
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {
        try {
            productoService.eliminar(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("mensaje", e.getMessage()));
        }
    }
}
