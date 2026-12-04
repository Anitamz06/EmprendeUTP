package com.example.EmprendeUTP.service;

import com.example.EmprendeUTP.model.Emprendimiento;
import com.example.EmprendeUTP.model.Producto;
import com.example.EmprendeUTP.model.Reserva;
import com.example.EmprendeUTP.model.Usuario;
import com.example.EmprendeUTP.repository.EmprendimientoRepository;
import com.example.EmprendeUTP.repository.ProductoRepository;
import com.example.EmprendeUTP.repository.ReservaRepository;
import com.example.EmprendeUTP.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/*
 * Capa Service: aquí va la lógica de negocio.
 * Usa el Repository, que es quien habla con la BD.
 * Regla que no se cumple → IllegalStateException (el Controller responde 409).
 */
@Service
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final ProductoRepository productoRepository;
    private final UsuarioRepository usuarioRepository;
    private final EmprendimientoRepository emprendimientoRepository;

    // Inyección de dependencias por constructor
    public ReservaService(ReservaRepository reservaRepository,
                          ProductoRepository productoRepository,
                          UsuarioRepository usuarioRepository,
                          EmprendimientoRepository emprendimientoRepository) {
        this.reservaRepository = reservaRepository;
        this.productoRepository = productoRepository;
        this.usuarioRepository = usuarioRepository;
        this.emprendimientoRepository = emprendimientoRepository;
    }

    // RESERVAR: valida reglas, descuenta stock y guarda (precio y total los calcula el backend)
    @Transactional
    public Reserva reservar(Reserva datos) {
        Usuario comprador = usuarioRepository.findById(datos.getComprador().getId())
                .orElseThrow(() -> new RuntimeException("No existe el usuario con id: " + datos.getComprador().getId()));
        Producto producto = productoRepository.findById(datos.getProducto().getId())
                .orElseThrow(() -> new RuntimeException("No existe el producto con id: " + datos.getProducto().getId()));
        Emprendimiento emprendimiento = producto.getEmprendimiento();
        Integer cantidad = datos.getCantidad();

        if (!"comprador".equals(comprador.getRol())) {
            throw new IllegalStateException("Solo las cuentas de comprador pueden reservar.");
        }
        if (cantidad == null || cantidad < 1) {
            throw new IllegalStateException("La cantidad debe ser al menos 1.");
        }
        if (!Boolean.TRUE.equals(producto.getVisibleEnCatalogo())) {
            throw new IllegalStateException("Este producto ya no está disponible.");
        }
        if (!Boolean.TRUE.equals(emprendimiento.getAbierto())) {
            throw new IllegalStateException("El emprendimiento está cerrado en este momento.");
        }
        if (producto.getStock() < cantidad) {
            throw new IllegalStateException("Ya no hay stock suficiente para esa cantidad (quedan " + producto.getStock() + ").");
        }

        producto.setStock(producto.getStock() - cantidad);
        productoRepository.save(producto);

        // Sin stock en ningún producto → el negocio se cierra
        if (!productoRepository.existsByEmprendimiento_IdAndStockGreaterThan(emprendimiento.getId(), 0)) {
            emprendimiento.setAbierto(false);
            emprendimientoRepository.save(emprendimiento);
        }

        Reserva reserva = new Reserva();
        reserva.setComprador(comprador);
        reserva.setProducto(producto);
        reserva.setCantidad(cantidad);
        reserva.setPrecioUnitario(producto.getPrecio());
        reserva.setTotal(producto.getPrecio().multiply(BigDecimal.valueOf(cantidad)));
        reserva.setPuntoEntrega(puntoDeEntregaActual(emprendimiento));
        reserva.setEstado("Confirmada");
        reserva.setCreadaEn(LocalDateTime.now());
        return reservaRepository.save(reserva);
    }

    // Ubicación del día o, si no la marcó, el punto habitual
    private String puntoDeEntregaActual(Emprendimiento emprendimiento) {
        String pabellon = emprendimiento.getUbicacionPabellon();
        if (pabellon == null || pabellon.isBlank()) {
            return emprendimiento.getPuntoEntrega();
        }
        String detalle = emprendimiento.getUbicacionDetalle();
        return (detalle == null || detalle.isBlank()) ? pabellon : pabellon + " · " + detalle;
    }

    // CAMBIAR ESTADO: solo en orden o cancelar; cancelar devuelve el stock
    @Transactional
    public Reserva cambiarEstado(Long id, String nuevoEstado) {
        Reserva reserva = buscarPorId(id);
        String actual = reserva.getEstado();

        boolean permitido =
                ("Confirmada".equals(actual) && ("En el punto de recojo".equals(nuevoEstado) || "Cancelada".equals(nuevoEstado)))
                || ("En el punto de recojo".equals(actual) && ("Entregada".equals(nuevoEstado) || "Cancelada".equals(nuevoEstado)));
        if (!permitido) {
            throw new IllegalStateException("No se puede pasar de \"" + actual + "\" a \"" + nuevoEstado + "\".");
        }

        if ("Cancelada".equals(nuevoEstado)) {
            Producto producto = reserva.getProducto();
            producto.setStock(producto.getStock() + reserva.getCantidad());
            productoRepository.save(producto);
        }

        reserva.setEstado(nuevoEstado);
        return reservaRepository.save(reserva);
    }

    // READ: todos
    @Transactional(readOnly = true)
    public List<Reserva> listar() {
        return reservaRepository.findAll();
    }

    // READ: uno por id
    @Transactional(readOnly = true)
    public Reserva buscarPorId(Long id) {
        return reservaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No existe la reserva con id: " + id));
    }

    // READ: "Mis reservas" de un comprador
    @Transactional(readOnly = true)
    public List<Reserva> listarPorComprador(Long compradorId) {
        return reservaRepository.findByComprador_IdOrderByIdDesc(compradorId);
    }

    // READ: "Pedidos" de un emprendimiento
    @Transactional(readOnly = true)
    public List<Reserva> listarPorEmprendimiento(Long emprendimientoId) {
        return reservaRepository.findByProducto_Emprendimiento_IdOrderByIdDesc(emprendimientoId);
    }

    // POPULARES: ids de los más reservados (sin contar canceladas)
    @Transactional(readOnly = true)
    public List<Long> idsPopulares(int cuantos) {
        Map<Long, Integer> unidadesPorProducto = new HashMap<>();
        for (Reserva reserva : reservaRepository.findByEstadoNot("Cancelada")) {
            Long productoId = reserva.getProducto().getId();
            unidadesPorProducto.put(productoId, unidadesPorProducto.getOrDefault(productoId, 0) + reserva.getCantidad());
        }

        List<Long> ids = new ArrayList<>(unidadesPorProducto.keySet());
        ids.sort((a, b) -> unidadesPorProducto.get(b) - unidadesPorProducto.get(a));
        return ids.size() > cuantos ? ids.subList(0, cuantos) : ids;
    }

    // UPDATE: solo el estado (la app usa cambiarEstado)
    @Transactional
    public Reserva actualizar(Long id, Reserva datos) {
        Reserva reserva = buscarPorId(id); // si no existe, lanza el error
        reserva.setEstado(datos.getEstado());
        return reservaRepository.save(reserva);
    }

    // DELETE
    @Transactional
    public void eliminar(Long id) {
        Reserva reserva = buscarPorId(id);
        reservaRepository.delete(reserva);
    }
}
