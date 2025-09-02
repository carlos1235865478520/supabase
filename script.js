// ============================
// ====== REFERENCIAS INICIALES ======
// ============================
const contenedorProductos = document.getElementById('productos');
const form = document.getElementById('form-agregar');

// ============================
// ====== HEADER Y CARRITO ======
// ============================

// Asegura que haya header y botón de carrito; si no existen, los crea
function asegurarHeader() {
  if (!document.getElementById('carrito') || !document.getElementById('carrito-total')) {
    const header = document.createElement('header');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:#f5f5f5;border-bottom:1px solid #ddd;';
    header.innerHTML = `
      <div id="logo" style="font-weight:700">🛍️ Mi Tienda</div>
      <div style="display:flex;align-items:center;gap:12px;">
        <div id="carrito" style="cursor:pointer">🛒 Total: <span id="carrito-total">Bs.0.00</span></div>
        <button id="btn-registro">Registro</button>
      </div>
    `;
    document.body.insertBefore(header, document.body.firstChild);
  }
}
asegurarHeader();

const carritoIcon = document.getElementById('carrito');
const carritoTotalElemento = document.getElementById('carrito-total');

// ============================
// ====== CSS DINÁMICO DEL SIDEBAR ======
// ============================
(function inyectarCSSSidebar(){
  const css = `
    #carrito-sidebar { position:fixed; top:0; right:-420px; width:400px; height:100%; background:#fff; box-shadow:-4px 0 12px rgba(0,0,0,0.12); transition:right .25s ease; z-index:2000; display:flex; flex-direction:column; padding:12px; }
    #carrito-sidebar.activo { right:0; }
    #carrito-sidebar .cab { display:flex; justify-content:space-between; align-items:center; }
    #carrito-sidebar .lista { flex:1; overflow:auto; margin-top:12px; }
    .carrito-item { display:flex; gap:8px; align-items:center; padding:8px 0; border-bottom:1px solid #eee; }
    .carrito-item img{ width:56px; height:56px; object-fit:cover; border-radius:6px; }
    .carrito-item .info{ flex:1; }
    .carrito-item .controles{ display:flex; align-items:center; gap:6px; }
    #carrito-sidebar .footer { margin-top:10px; display:flex; justify-content:space-between; align-items:center; gap:8px; }
    #carrito-sidebar .btn { padding:8px 10px; cursor:pointer; border:none; border-radius:6px; }
    #carrito-sidebar .btn-confirm { background:#2d9f4a; color:#fff; }
    #carrito-sidebar .btn-close{ background:transparent; font-size:20px; cursor:pointer; border:none; }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
})();

// ============================
// ====== SIDEBAR DEL CARRITO ======
// ============================
function crearSidebarSiNoExiste() {
  if (document.getElementById('carrito-sidebar')) return;

  const sidebar = document.createElement('div');
  sidebar.id = 'carrito-sidebar';
  sidebar.innerHTML = `
    <div class="cab">
      <h3>🛒 Tu carrito</h3>
      <button class="btn-close" id="cerrar-sidebar">&times;</button>
    </div>
    <div class="lista" id="carrito-lista"></div>
    <div class="footer">
      <div><strong>Total:</strong> <span id="carrito-total-sidebar">Bs.0.00</span></div>
      <button class="btn btn-confirm" id="confirmar-compra">✔️ Confirmar</button>
    </div>
  `;
  document.body.appendChild(sidebar);

  document.getElementById('cerrar-sidebar').addEventListener('click', () => sidebar.classList.remove('activo'));

  // Cierra el sidebar si se hace click fuera de él
  window.addEventListener('click', (e) => {
    const s = document.getElementById('carrito-sidebar');
    if (!s || !s.classList.contains('activo')) return;
    if (!s.contains(e.target) && !carritoIcon.contains(e.target)) {
      s.classList.remove('activo');
    }
  });
}
crearSidebarSiNoExiste();

// ============================
// ====== CARRITO EN MEMORIA ======
// ============================
let carrito = []; // array de objetos { id, nombre, img, precio_unid, stock, cantidad }

// Actualiza total en header y sidebar
function actualizarTotalHeader() {
  const total = carrito.reduce((acc, p) => acc + (p.precio_unid * p.cantidad), 0);
  carritoTotalElemento.textContent = `Bs.${total.toFixed(2)}`;
  const totalSidebar = document.getElementById('carrito-total-sidebar');
  if (totalSidebar) totalSidebar.textContent = `Bs.${total.toFixed(2)}`;
}

// Renderiza contenido del sidebar
function renderSidebar() {
  const lista = document.getElementById('carrito-lista');
  lista.innerHTML = '';
  if (carrito.length === 0) {
    lista.innerHTML = '<p>Carrito vacío</p>';
    actualizarTotalHeader();
    return;
  }

  carrito.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'carrito-item';
    div.innerHTML = `
      <img src="${item.img || ''}" alt="${item.nombre}">
      <div class="info"><strong>${item.nombre}</strong><br>Bs.${item.precio_unid.toFixed(2)}</div>
      <div class="controles">
        <button class="btn-menos">-</button>
        <span class="cantidad">${item.cantidad}</span>
        <button class="btn-mas">+</button>
        <button class="btn-eliminar" title="Eliminar">✖</button>
      </div>
    `;
    lista.appendChild(div);

    const btnMas = div.querySelector('.btn-mas');
    const btnMenos = div.querySelector('.btn-menos');
    const spanCant = div.querySelector('.cantidad');
    const btnEliminar = div.querySelector('.btn-eliminar');

    btnMas.addEventListener('click', () => {
      if (item.cantidad < item.stock) { item.cantidad++; spanCant.textContent = item.cantidad; actualizarTotalHeader(); }
      else alert('No hay más stock disponible.');
    });
    btnMenos.addEventListener('click', () => {
      if (item.cantidad > 1) { item.cantidad--; spanCant.textContent = item.cantidad; actualizarTotalHeader(); }
      else { carrito.splice(idx, 1); renderSidebar(); actualizarTotalHeader(); }
    });
    btnEliminar.addEventListener('click', () => { carrito.splice(idx, 1); renderSidebar(); actualizarTotalHeader(); });
  });

  actualizarTotalHeader();
}

// Abre sidebar al hacer click en icono del carrito
carritoIcon.addEventListener('click', () => {
  const s = document.getElementById('carrito-sidebar');
  s.classList.add('activo');
  renderSidebar();
});

// ============================
// ====== CONFIRMAR COMPRA ======
// ============================
document.getElementById('confirmar-compra').addEventListener('click', async () => {
  if (carrito.length === 0) { alert('Tu carrito está vacío'); return; }

  // Verificar stock en DB
  for (const item of carrito) {
    const { data, error } = await supabaseClient.from('productos').select('stock').eq('id', item.id).single();
    if (error || !data) { alert('Error comprobando stock.'); return; }
    if (data.stock < item.cantidad) { alert(`No hay suficiente stock de ${item.nombre}`); return; }
  }

  // Actualizar stock en DB
  for (const item of carrito) {
    const { error } = await supabaseClient.from('productos').update({ stock: item.stock - item.cantidad }).eq('id', item.id);
    if (error) { alert('Error actualizando stock.'); return; }
  }

  alert('Compra confirmada ✅');
  carrito = [];
  actualizarTotalHeader();
  document.getElementById('carrito-sidebar').classList.remove('activo');
  cargarProductos();
});

// ============================
// ====== CARGA DE PRODUCTOS ======
// ============================
async function cargarProductos() {
  const { data, error } = await supabaseClient.from('productos').select('*');
  if (error) { console.error('Error cargando productos:', error); return; }

  contenedorProductos.innerHTML = "";
  data.forEach(producto => crearCard(producto));
}

// ============================
// ====== CREAR CARD PRODUCTO ======
// ============================
function crearCard(producto) {
  const div = document.createElement('div');
  div.classList.add('card');
  div.innerHTML = `<img src="${producto.img}" alt="${producto.nombre}"><h3>${producto.nombre}</h3>`;
  contenedorProductos.appendChild(div);

  // Abrir modal al click
  div.addEventListener('click', () => abrirModal(producto));
}

// ============================
// ====== MODAL PRODUCTO ======
// ============================
function abrirModal(producto) {
  const modalFondo = document.createElement('div');
  modalFondo.classList.add('modal-fondo');

  const modalContenido = document.createElement('div');
  modalContenido.classList.add('modal-contenido');
  modalContenido.innerHTML = `
    <span class="cerrar">&times;</span>
    <p>Preciox1: <span class="precio">Bs.${producto.precio_unid}</span> <button class="editar-precio-unid">✏️</button></p>
    <p>Preciox5: <span class="precio">Bs.${producto.preciox5 || "-"}</span> <button class="editar-preciox5">✏️</button></p>
    <p>Preciox10: <span class="precio">Bs.${producto.preciox10 || "-"}</span> <button class="editar-preciox10">✏️</button></p>
    <p>Preciox20: <span class="precio">Bs.${producto.preciox20 || "-"}</span> <button class="editar-preciox20">✏️</button></p>
    <p>Contiene: <span class="precio">${producto.cantidadxcaja || "-"}</span> <button class="editar-cantidadxcaja">✏️</button></p>
    <p>Stock: <span class="stock">${producto.stock}</span> <button class="btn-aumentar-stock">+</button></p>
    <div class="cantidad-control">
      <button class="btn-menos">-</button>
      <input type="number" class="cantidad" value="0" min="0">
      <button class="btn-mas">+</button>
      <button class="btn-confirmar">✔️ Añadir al carrito</button>
    </div>
    <button class="btn-eliminar-modal">🗑️ Eliminar producto</button>
  `;
  modalFondo.appendChild(modalContenido);
  document.body.appendChild(modalFondo);

  // Cerrar modal
  modalContenido.querySelector('.cerrar').addEventListener('click', () => modalFondo.remove());
  modalFondo.addEventListener('click', e => { if (e.target === modalFondo) modalFondo.remove(); });

  // Cantidad de compra
  const cantidadInput = modalContenido.querySelector('.cantidad');
  let cantidad = 0;
  function actualizarCantidad(val) {
    cantidad = Math.max(0, Math.min(parseInt(val) || 0, producto.stock));
    cantidadInput.value = cantidad;
  }
  modalContenido.querySelector('.btn-mas').addEventListener('click', () => actualizarCantidad(cantidad + 1));
  modalContenido.querySelector('.btn-menos').addEventListener('click', () => actualizarCantidad(cantidad - 1));
  cantidadInput.addEventListener('input', e => actualizarCantidad(e.target.value));

  // Confirmar agrega al carrito en memoria
  modalContenido.querySelector('.btn-confirmar').addEventListener('click', () => {
    if (cantidad === 0) { alert('Selecciona una cantidad'); return; }
    if (cantidad > producto.stock) { alert('No hay suficiente stock'); return; }

    const existente = carrito.find(p => p.id === producto.id);
    if (existente) existente.cantidad = Math.min(existente.cantidad + cantidad, producto.stock);
    else carrito.push({ id: producto.id, nombre: producto.nombre, img: producto.img, precio_unid: Number(producto.precio_unid), stock: Number(producto.stock), cantidad });

    actualizarTotalHeader();
    modalFondo.remove();
  });

  // Aumentar stock
  modalContenido.querySelector('.btn-aumentar-stock').addEventListener('click', async e => {
    e.stopPropagation();
    const cantidadSumar = parseInt(prompt('Cantidad a agregar:', '0'));
    if (!cantidadSumar || cantidadSumar <= 0) return alert('Cantidad inválida');

    const { error } = await supabaseClient.from('productos').update({ stock: producto.stock + cantidadSumar }).eq('id', producto.id);
    if (!error) {
      producto.stock += cantidadSumar;
      modalContenido.querySelector('.stock').textContent = producto.stock;
    } else console.error('Error al aumentar stock', error);
  });

  // Editar otros campos
  const campos = [
    { selector: '.editar-precio-unid', columna: 'precio_unid', valor: producto.precio_unid },
    { selector: '.editar-preciox5', columna: 'preciox5', valor: producto.preciox5 },
    { selector: '.editar-preciox10', columna: 'preciox10', valor: producto.preciox10 },
    { selector: '.editar-preciox20', columna: 'preciox20', valor: producto.preciox20 },
    { selector: '.editar-cantidadxcaja', columna: 'cantidadxcaja', valor: producto.cantidadxcaja }
  ];
  campos.forEach(c => {
    const btn = modalContenido.querySelector(c.selector);
    if (!btn) return;
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      const nuevoValor = prompt(`Nuevo valor para ${c.columna}:`, c.valor);
      if (nuevoValor !== null && !isNaN(nuevoValor)) {
        const { error } = await supabaseClient.from('productos').update({ [c.columna]: parseFloat(nuevoValor) }).eq('id', producto.id);
        if (!error) { btn.previousElementSibling.textContent = nuevoValor; c.valor = nuevoValor; }
      }
    });
  });

  // Eliminar producto
  const btnEliminar = modalContenido.querySelector('.btn-eliminar-modal');
  if (btnEliminar) {
    btnEliminar.addEventListener('click', async e => {
      e.stopPropagation();
      if (confirm(`¿Deseas eliminar ${producto.nombre}?`)) {
        const { error } = await supabaseClient.from('productos').delete().eq('id', producto.id);
        if (!error) { modalFondo.remove(); cargarProductos(); }
      }
    });
  }
}

// ============================
// ====== AGREGAR PRODUCTO DESDE FORMULARIO ======
// ============================
form.addEventListener('submit', async e => {
  e.preventDefault();
  const nombre = document.getElementById('nombre').value;
  const precio_unid = parseFloat(document.getElementById('precioUnidad').value);
  const preciox5 = parseFloat(document.getElementById('precio5').value) || null;
  const preciox10 = parseFloat(document.getElementById('precio10').value) || null;
  const preciox20 = parseFloat(document.getElementById('precio20').value) || null;
  const cantidadxcaja = parseInt(document.getElementById('cantidadCaja').value) || null;
  const stock = parseInt(document.getElementById('stock').value);
  const img = document.getElementById('imagen').value;

  const { data: existing, error } = await supabaseClient.from('productos').select('*').eq('nombre', nombre);
  if (error) { console.error(error); return; }

  if (existing && existing.length > 0) {
    const productoExistente = existing[0];
    const { error: errUpdate } = await supabaseClient.from('productos').update({ stock: productoExistente.stock + stock }).eq('id', productoExistente.id);
    if (!errUpdate) { alert('Stock actualizado'); form.reset(); cargarProductos(); }
  } else {
    const { error: errInsert } = await supabaseClient.from('productos').insert([{ nombre, precio_unid, preciox5, preciox10, preciox20, cantidadxcaja, stock, img }]);
    if (!errInsert) { alert('Producto agregado'); form.reset(); cargarProductos(); }
  }
});

// ============================
// ====== CARGA INICIAL ======
// ============================
cargarProductos();

// Mostrar el modal al hacer clic en el botón
document.getElementById('btn-agregar-producto').addEventListener('click', () => {
  document.getElementById('modal-agregar-producto').style.display = 'flex';
});

// Cerrar el modal al hacer clic en la X o fuera del modal
document.getElementById('cerrar-modal-agregar').addEventListener('click', () => {
  document.getElementById('modal-agregar-producto').style.display = 'none';
});
document.getElementById('modal-agregar-producto').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal-agregar-producto')) {
    document.getElementById('modal-agregar-producto').style.display = 'none';
  }
});

const hamburguesa = document.getElementById('menu-hamburguesa');
const menuMovil = document.getElementById('menu-movil');

hamburguesa.addEventListener('click', () => {
  hamburguesa.classList.toggle('activo');
  if (hamburguesa.classList.contains('activo')) {
    menuMovil.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  } else {
    menuMovil.style.display = 'none';
    document.body.style.overflow = '';
  }
});

menuMovil.addEventListener('click', (e) => {
  if (e.target.tagName === 'A' || e.target === menuMovil) {
    menuMovil.style.display = 'none';
    hamburguesa.classList.remove('activo');
    document.body.style.overflow = '';
  }
});
