import { getLotesDisponibles, getProductoById } from "@/db/queries/productos";

export interface VentaItemRequest {
  producto_id: number;
  cantidad: number;
}

export interface VentaDetalleLinea {
  producto_id: number;
  lote_id: number;
  cantidad: number;
  precio_venta: number;
  precio_costo: number;
}

export async function resolveVentaDetalleLineas(
  items: VentaItemRequest[]
): Promise<VentaDetalleLinea[]> {
  const result: VentaDetalleLinea[] = [];

  for (const item of items) {
    if (item.cantidad <= 0) {
      throw new Error(`Cantidad inválida para producto ${item.producto_id}`);
    }

    const producto = await getProductoById(item.producto_id);
    if (!producto) {
      throw new Error(`Producto no encontrado: ${item.producto_id}`);
    }

    const lotes = await getLotesDisponibles(item.producto_id);
    const totalDisponible = lotes.reduce((sum, lote) => sum + lote.cantidad_restante, 0);
    if (totalDisponible < item.cantidad) {
      throw new Error(`Stock insuficiente para producto ${producto.nombre} (disponible ${totalDisponible}, solicitado ${item.cantidad})`);
    }

    let cantidadPendiente = item.cantidad;
    for (const lote of lotes) {
      if (cantidadPendiente <= 0) break;
      const cantidadConsumida = Math.min(cantidadPendiente, lote.cantidad_restante);
      if (cantidadConsumida <= 0) continue;

      result.push({
        producto_id: item.producto_id,
        lote_id: lote.lote_id,
        cantidad: cantidadConsumida,
        precio_venta: producto.precio_venta,
        precio_costo: lote.precio_costo,
      });
      cantidadPendiente -= cantidadConsumida;
    }
  }

  return result;
}
