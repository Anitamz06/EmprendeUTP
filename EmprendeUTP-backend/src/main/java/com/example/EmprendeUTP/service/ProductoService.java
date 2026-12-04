package com.example.EmprendeUTP.service;

import com.example.EmprendeUTP.model.Producto;
import com.example.EmprendeUTP.repository.ProductoRepository;
import com.example.EmprendeUTP.repository.ReservaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/*
 * Capa Service: aquí va la lógica de negocio.
 * Usa el Repository, que es quien habla con la BD.
 */
@Service
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final ReservaRepository reservaRepository;

    // Inyección de dependencias por constructor
    public ProductoService(ProductoRepository productoRepository, ReservaRepository reservaRepository) {
        this.productoRepository = productoRepository;
        this.reservaRepository = reservaRepository;
    }

    // CREATE
    @Transactional
    public Producto crear(Producto producto) {
        return productoRepository.save(producto);
    }

    // READ: todos
    @Transactional(readOnly = true)
    public List<Producto> listar() {
        return productoRepository.findAll();
    }

    // READ: uno por id
    @Transactional(readOnly = true)
    public Producto buscarPorId(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No existe el producto con id: " + id));
    }

    // READ: productos de un emprendimiento
    @Transactional(readOnly = true)
    public List<Producto> listarPorEmprendimiento(Long emprendimientoId) {
        return productoRepository.findByEmprendimientoIdOrderByIdAsc(emprendimientoId);
    }

    // READ: catálogo público (solo visibles)
    @Transactional(readOnly = true)
    public List<Producto> listarCatalogo() {
        return productoRepository.findByVisibleEnCatalogoTrueOrderByIdDesc();
    }

    // UPDATE: copia solo los campos editables
    @Transactional
    public Producto actualizar(Long id, Producto datos) {
        Producto producto = buscarPorId(id); // si no existe, lanza el error
        producto.setNombre(datos.getNombre());
        producto.setCategoria(datos.getCategoria());
        producto.setPrecio(datos.getPrecio());
        producto.setStock(datos.getStock());
        producto.setImagenUrl(datos.getImagenUrl());
        producto.setVisibleEnCatalogo(datos.getVisibleEnCatalogo());
        return productoRepository.save(producto);
    }

    // DELETE: no se permite si el producto tiene reservas
    @Transactional
    public void eliminar(Long id) {
        Producto producto = buscarPorId(id);
        if (reservaRepository.existsByProducto_Id(id)) {
            throw new IllegalStateException("Este producto ya tiene reservas y no se puede eliminar. Puedes marcarlo como agotado.");
        }
        productoRepository.delete(producto);
    }
}
