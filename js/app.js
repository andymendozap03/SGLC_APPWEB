// ===== 1. DATOS =====
// Cada arreglo es una tabla. Para agregar un registro de ejemplo, copie una línea.

const pacientes = [
  { codigo: 'PAC-001', nombre: 'Ana Torres', correo: 'ana@example.test', estado: 'Activo' },
  { codigo: 'PAC-002', nombre: 'Luis Mendoza', correo: 'luis@example.test', estado: 'Activo' }
];

const medicos = [
  { codigo: 'MED-001', nombre: 'María López', especialidad: 'Medicina general', estado: 'Activo' }
];

const examenes = [
  { codigo: 'EX-001', nombre: 'Hemograma', categoria: 'Hematología' },
  { codigo: 'EX-002', nombre: 'Glucosa', categoria: 'Bioquímica' },
  { codigo: 'EX-003', nombre: 'Creatinina', categoria: 'Bioquímica' }
];

const solicitudes = [
  { codigo: 'SOL-001', paciente: 'Ana Torres', examenes: 'Hemograma', estado: 'Pendiente' }
];

// Hay un resultado por cada examen solicitado.
const resultados = [
  { codigo: 'SOL-001-EX-001', solicitud: 'SOL-001', paciente: 'Ana Torres', examen: 'Hemograma', resultado: '', estado: 'Pendiente' }
];

// Los registros protegidos no se pueden desactivar.
const usuarios = [
  { codigo: 'USU-001', usuario: 'admin', persona: 'Carla Ruiz', rol: 'Administrador', estado: 'Activo', protegido: true }
];

const roles = [
  { codigo: 'administrador', nombre: 'Administrador', permisos: 32, estado: 'Activo', protegido: true },
  { codigo: 'laboratorista', nombre: 'Laboratorista', permisos: 8, estado: 'Activo' },
  { codigo: 'contador', nombre: 'Contador', permisos: 3, estado: 'Activo' }
];

const laboratorio = { nombre: '', ruc: '', direccion: '', telefono: '', correo: '', zona_horaria: '' };

const actividad = [];


// ===== 2. NAVEGACIÓN =====
// Muestra solo la sección que se eligió en el menú y oculta las demás.

const secciones = document.querySelectorAll('main > section');
const enlaces = document.querySelectorAll('#menu a');
const menu = document.querySelector('#menu nav');
const botonMenu = document.querySelector('#boton-menu');

function mostrarSeccion() {
  // Si la dirección no corresponde a ninguna sección, se abre el inicio.
  const existe = [...secciones].some(seccion => '#' + seccion.id === location.hash);
  const elegida = existe ? location.hash : '#inicio';

  secciones.forEach(seccion => {
    seccion.hidden = '#' + seccion.id !== elegida;
  });
  enlaces.forEach(enlace => {
    enlace.classList.toggle('activo', enlace.hash === elegida);

    // Abre el submenú donde está el enlace elegido.
    const submenu = enlace.closest('details');
    if (submenu && enlace.hash === elegida) submenu.open = true;
  });

  abrirMenu(false);
  window.scrollTo(0, 0);
}

function abrirMenu(abierto) {
  menu.classList.toggle('abierto', abierto);
  botonMenu.setAttribute('aria-expanded', abierto);
}

window.addEventListener('hashchange', mostrarSeccion);
botonMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('abierto')));


// ===== 3. MOSTRAR LOS DATOS =====

// Dibuja una tabla con los datos de un arreglo.
// "columnas" son los nombres de los datos, en el orden de la tabla.
function dibujarTabla(idTabla, arreglo, columnas) {
  const cuerpo = document.querySelector('#' + idTabla + ' tbody');
  cuerpo.innerHTML = '';

  arreglo.forEach(registro => {
    const fila = cuerpo.insertRow();
    columnas.forEach((columna, i) => {
      // La primera celda es el encabezado de la fila (th), las demás son td.
      const celda = document.createElement(i === 0 ? 'th' : 'td');
      if (i === 0) celda.scope = 'row';
      fila.append(celda);

      if (columna === 'estado') celda.append(crearEstado(registro.estado));
      else if (columna === 'acciones') celda.append(crearBoton(registro));
      else celda.textContent = registro[columna];
    });
  });
}

// El color depende de la clase: activo, inactivo, pendiente...
function crearEstado(texto) {
  const estado = document.createElement('span');
  estado.textContent = texto;
  estado.className = 'estado ' + texto.toLowerCase();
  return estado;
}

// Botón para activar o desactivar un registro.
function crearBoton(registro) {
  if (registro.protegido) return 'Protegido';

  const activo = registro.estado === 'Activo';
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'boton-estado';
  boton.textContent = activo ? 'Desactivar' : 'Activar';
  boton.addEventListener('click', () => {
    registro.estado = activo ? 'Inactivo' : 'Activo';
    anotar(registro.codigo + (activo ? ' desactivado' : ' activado'));
  });
  return boton;
}

// Llena una lista desplegable. Los registros inactivos no aparecen.
function llenarLista(idLista, arreglo, crearTexto) {
  const lista = document.querySelector('#' + idLista);
  const anterior = lista.value;

  lista.length = 1; // deja solo la primera opción: "Seleccione..."
  arreglo.forEach(registro => {
    if (registro.estado !== 'Inactivo') lista.add(new Option(crearTexto(registro), registro.codigo));
  });

  lista.value = anterior;
  if (lista.selectedIndex === -1) lista.value = '';
}

// Crea una casilla por cada examen en el formulario de solicitudes.
function dibujarCasillas() {
  const contenedor = document.querySelector('#casillas-examenes');
  contenedor.innerHTML = '';

  examenes.forEach(examen => {
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.name = 'examenes';
    casilla.value = examen.codigo;

    const etiqueta = document.createElement('label');
    etiqueta.append(casilla, examen.nombre);
    contenedor.append(etiqueta);
  });
}

// Vuelve a mostrar todo. Se llama cada vez que cambia un arreglo.
function actualizar() {
  dibujarTabla('tabla-pacientes', pacientes, ['codigo', 'nombre', 'correo', 'estado', 'acciones']);
  dibujarTabla('tabla-medicos', medicos, ['codigo', 'nombre', 'especialidad', 'estado', 'acciones']);
  dibujarTabla('tabla-examenes', examenes, ['codigo', 'nombre', 'categoria']);
  dibujarTabla('tabla-solicitudes', solicitudes, ['codigo', 'paciente', 'examenes', 'estado']);
  dibujarTabla('tabla-resultados', resultados, ['solicitud', 'paciente', 'examen', 'resultado', 'estado']);
  dibujarTabla('tabla-usuarios', usuarios, ['codigo', 'usuario', 'persona', 'rol', 'estado', 'acciones']);
  dibujarTabla('tabla-roles', roles, ['codigo', 'nombre', 'permisos', 'estado', 'acciones']);
  dibujarTabla('tabla-actividad', actividad, ['hora', 'mensaje']);

  llenarLista('solicitud-paciente', pacientes, p => p.codigo + ' · ' + p.nombre);
  llenarLista('solicitud-medico', medicos, m => m.codigo + ' · ' + m.nombre);
  llenarLista('resultado-detalle', resultados, r => r.solicitud + ' · ' + r.paciente + ' · ' + r.examen);
  llenarLista('usuario-rol', roles, r => r.nombre);

  // Datos del laboratorio
  document.querySelectorAll('[data-dato]').forEach(celda => {
    celda.textContent = laboratorio[celda.dataset.dato] || 'Sin registrar';
  });

  // Tarjetas del inicio
  const totales = {
    pacientes: pacientes.length,
    medicos: medicos.length,
    examenes: examenes.length,
    solicitudes: solicitudes.length,
    pendientes: resultados.filter(r => r.estado === 'Pendiente').length,
    usuarios: usuarios.length
  };
  document.querySelectorAll('[data-total]').forEach(numero => {
    numero.textContent = totales[numero.dataset.total];
  });
  document.querySelector('#sin-actividad').hidden = actividad.length > 0;

  // Mantiene lo que se estaba buscando
  buscadores.forEach(filtrar);
}


// ===== 4. AVISOS Y BUSCADOR =====

let temporizador;

// Muestra un mensaje en la parte de abajo durante 4 segundos.
function avisar(mensaje, esError = false) {
  const aviso = document.querySelector('#aviso');
  aviso.textContent = mensaje;
  aviso.classList.toggle('error', esError);
  aviso.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => { aviso.hidden = true; }, 4000);
}

// Avisa, guarda el mensaje en "Actividad reciente" y actualiza la página.
function anotar(mensaje) {
  avisar(mensaje);
  actividad.unshift({ hora: new Date().toLocaleTimeString('es-EC'), mensaje: mensaje });
  actualizar();
}

const buscadores = document.querySelectorAll('[data-tabla]');

function sinTildes(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Oculta las filas que no contienen el texto buscado.
function filtrar(buscador) {
  const texto = sinTildes(buscador.value.trim());
  document.querySelectorAll('#' + buscador.dataset.tabla + ' tbody tr').forEach(fila => {
    fila.hidden = !sinTildes(fila.textContent).includes(texto);
  });
}

buscadores.forEach(buscador => {
  buscador.addEventListener('input', () => filtrar(buscador));
});


// ===== 5. VALIDACIONES =====

// Comprueba la cédula ecuatoriana con su último dígito (verificador).
function cedulaValida(cedula) {
  if (!/^\d{10}$/.test(cedula)) return false;

  const provincia = Number(cedula.slice(0, 2));
  if ((provincia < 1 || provincia > 24) && provincia !== 30) return false;
  if (Number(cedula[2]) > 5) return false;

  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let digito = Number(cedula[i]);
    if (i % 2 === 0) digito = digito * 2;
    if (digito > 9) digito = digito - 9;
    suma = suma + digito;
  }
  return (10 - suma % 10) % 10 === Number(cedula[9]);
}

function validarCedula(idFormulario) {
  const formulario = document.querySelector('#' + idFormulario);
  const tipo = formulario.elements.tipo_documento;
  const documento = formulario.elements.documento;

  formulario.addEventListener('input', () => {
    const incorrecta = tipo.value === 'cedula' && !cedulaValida(documento.value.trim());
    documento.setCustomValidity(incorrecta ? 'La cédula no es válida.' : '');
  });
}

validarCedula('formulario-paciente');
validarCedula('formulario-medico');
validarCedula('formulario-usuario');

// Las dos contraseñas deben ser iguales.
const contrasena = document.querySelector('#usuario-contrasena');
const confirmar = document.querySelector('#usuario-confirmar');

document.querySelector('#formulario-usuario').addEventListener('input', () => {
  const iguales = contrasena.value === confirmar.value;
  confirmar.setCustomValidity(iguales ? '' : 'Las contraseñas no coinciden.');
});

// Quita los espacios sobrantes, para que no se acepte un campo solo con espacios.
document.addEventListener('change', evento => {
  if (evento.target.matches('input[type="text"], textarea')) {
    evento.target.value = evento.target.value.trim();
  }
});

// Fechas: el formato AAAA-MM-DD es el que usa <input type="date">.
const hoy = new Date().toLocaleDateString('sv-SE');
document.querySelector('#nacimiento').max = hoy;
document.querySelector('#solicitud-fecha').defaultValue = hoy;
document.querySelector('#resultado-fecha').defaultValue = hoy;


// ===== 6. FORMULARIOS =====
// Todos hacen lo mismo: agregan un registro a su arreglo y lo anotan.

// Al enviar un formulario se ejecuta su función "guardar".
// Si guardar devuelve false, el formulario no se limpia.
function alEnviar(idFormulario, guardar) {
  const formulario = document.querySelector('#' + idFormulario);

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(formulario));
    if (guardar(datos) !== false) formulario.reset();
  });
}

// Crea el siguiente código. Ejemplo: PAC-003
function nuevoCodigo(prefijo, arreglo) {
  return prefijo + '-' + String(arreglo.length + 1).padStart(3, '0');
}

alEnviar('formulario-paciente', datos => {
  const nombre = datos.nombres + ' ' + datos.apellidos;
  pacientes.push({
    codigo: nuevoCodigo('PAC', pacientes),
    nombre: nombre,
    correo: datos.correo,
    estado: 'Activo'
  });
  anotar('Paciente registrado: ' + nombre);
});

alEnviar('formulario-medico', datos => {
  const nombre = datos.nombres + ' ' + datos.apellidos;
  medicos.push({
    codigo: nuevoCodigo('MED', medicos),
    nombre: nombre,
    especialidad: datos.especialidad,
    estado: 'Activo'
  });
  anotar('Médico registrado: ' + nombre);
});

alEnviar('formulario-examen', datos => {
  if (examenes.some(e => e.codigo.toLowerCase() === datos.codigo.toLowerCase())) {
    avisar('Ya existe un examen con ese código.', true);
    return false;
  }

  examenes.push({
    codigo: datos.codigo,
    nombre: datos.nombre,
    categoria: document.querySelector('#examen-categoria').selectedOptions[0].text
  });
  dibujarCasillas();
  anotar('Examen registrado: ' + datos.nombre);
});

alEnviar('formulario-solicitud', datos => {
  const casillas = [...document.querySelectorAll('#casillas-examenes input:checked')];
  if (casillas.length === 0) {
    avisar('Marque al menos un examen.', true);
    return false;
  }

  const codigo = nuevoCodigo('SOL', solicitudes);
  const paciente = pacientes.find(p => p.codigo === datos.paciente);
  const elegidos = casillas.map(casilla => examenes.find(e => e.codigo === casilla.value));

  solicitudes.push({
    codigo: codigo,
    paciente: paciente.nombre,
    examenes: elegidos.map(e => e.nombre).join(', '),
    estado: 'Pendiente'
  });

  // Cada examen solicitado queda pendiente en "Resultados e informes".
  elegidos.forEach(examen => {
    resultados.push({
      codigo: codigo + '-' + examen.codigo,
      solicitud: codigo,
      paciente: paciente.nombre,
      examen: examen.nombre,
      resultado: '',
      estado: 'Pendiente'
    });
  });

  anotar('Solicitud registrada: ' + codigo);
});

alEnviar('formulario-resultado', datos => {
  const registro = resultados.find(r => r.codigo === datos.detalle_solicitud);
  const texto = (datos.parametro + ': ' + datos.resultado + ' ' + datos.unidad).trim();

  // Un examen puede tener varios parámetros, por eso se suman al texto anterior.
  registro.resultado = registro.resultado ? registro.resultado + ', ' + texto : texto;
  registro.estado = 'Registrado';

  // Si ya no quedan exámenes pendientes, la solicitud está completa.
  const faltan = resultados.some(r => r.solicitud === registro.solicitud && r.estado === 'Pendiente');
  if (!faltan) solicitudes.find(s => s.codigo === registro.solicitud).estado = 'Completada';

  anotar('Resultado registrado: ' + registro.solicitud);
});


// ===== 7. ADMINISTRACIÓN =====

alEnviar('formulario-usuario', datos => {
  if (usuarios.some(u => u.usuario.toLowerCase() === datos.usuario.toLowerCase())) {
    avisar('Ese nombre de usuario ya existe.', true);
    return false;
  }

  // La contraseña no se muestra ni se guarda: eso le corresponde al servidor.
  usuarios.push({
    codigo: nuevoCodigo('USU', usuarios),
    usuario: datos.usuario,
    persona: datos.nombres + ' ' + datos.apellidos,
    rol: roles.find(r => r.codigo === datos.rol).nombre,
    estado: 'Activo'
  });
  anotar('Usuario registrado: ' + datos.usuario);
});

alEnviar('formulario-rol', datos => {
  if (roles.some(r => r.codigo === datos.codigo)) {
    avisar('Ya existe un rol con ese código.', true);
    return false;
  }

  roles.push({
    codigo: datos.codigo,
    nombre: datos.nombre,
    permisos: document.querySelectorAll('#formulario-rol input:checked').length,
    estado: 'Activo'
  });
  anotar('Rol registrado: ' + datos.nombre);
});

alEnviar('formulario-laboratorio', datos => {
  Object.assign(laboratorio, datos); // copia los datos del formulario
  anotar('Información del laboratorio actualizada');
  return false; // los datos se quedan escritos en el formulario
});


// ===== 8. AL ABRIR LA PÁGINA =====
dibujarCasillas();
actualizar();
mostrarSeccion();
