const calendario = document.getElementById("calendario");
const modal = document.getElementById("modal");
const cursosMañana = ["1° año","2° año","3°1 año","3°2 año","4°1 año","4°2 año","5°1 año","5°2 año"];
const cursosTarde = ["1°1 año","1°2 año","2°1 año","2°2 año","3° año","4° año","5° año"];
const registros = [];
let fechaSeleccionada = null;

let hoy = new Date();
let mesActual = hoy.getMonth();
let anioActual = hoy.getFullYear();

function generarHorarios() {
  const horarios = [];
  const bloques = [
    {inicio: "07:30", fin: "12:30"},
    {inicio: "13:30", fin: "18:30"}
  ];
  bloques.forEach(b => {
    let hora = b.inicio;
    while (hora <= b.fin) {
      horarios.push(hora);
      let [h, m] = hora.split(":").map(Number);
      m += 30;
      if (m >= 60) { h++; m = 0; }
      hora = `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
    }
  });
  return horarios;
}

const horarios = generarHorarios();
const selectInicio = document.getElementById("horaInicio");
const selectFin = document.getElementById("horaFin");
horarios.forEach(h => {
  let opt1 = document.createElement("option");
  opt1.value = h;
  opt1.textContent = h;
  selectInicio.appendChild(opt1);
  let opt2 = document.createElement("option");
  opt2.value = h;
  opt2.textContent = h;
  selectFin.appendChild(opt2);
});

function cargarCursos() {
  const turno = document.getElementById("turno").value;
  const cursoSelect = document.getElementById("curso");
  cursoSelect.innerHTML = "";
  const lista = turno === "Mañana" ? cursosMañana : turno === "Tarde" ? cursosTarde : [];
  lista.forEach(c => {
    let opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    cursoSelect.appendChild(opt);
  });
}

function validarHorario() {
  const inicio = document.getElementById("horaInicio").value;
  const fin = document.getElementById("horaFin").value;
  const recurso = document.getElementById("recurso").value;
  const errorMessage = document.getElementById("errorMessage");
  const btnRegistrar = document.getElementById("btnRegistrar");
  
  if (!inicio || !fin || !recurso || !fechaSeleccionada) {
    errorMessage.style.display = 'none';
    btnRegistrar.disabled = false;
    return;
  }
  
  const hayConflicto = registros.some(reserva => {
    return reserva.fecha === fechaSeleccionada && 
           reserva.recurso === recurso &&
           !(fin <= reserva.inicio || inicio >= reserva.fin);
  });
  
  if (hayConflicto) {
    errorMessage.style.display = 'block';
    btnRegistrar.disabled = true;
  } else {
    errorMessage.style.display = 'none';
    btnRegistrar.disabled = false;
  }
}

function generarCalendario(anio, mes) {
  calendario.innerHTML = "";
  const primerDia = new Date(anio, mes, 1);
  const ultimoDia = new Date(anio, mes + 1, 0);
  const inicioSemana = primerDia.getDay();
  const diasMes = ultimoDia.getDate();

  document.getElementById("mesActual").textContent =
    new Date(anio, mes).toLocaleDateString("es-ES", { month: "long", year: "numeric" });

  for (let i = 0; i < inicioSemana; i++) {
    calendario.innerHTML += `<div></div>`;
  }

  for (let dia = 1; dia <= diasMes; dia++) {
    const fechaStr = `${anio}-${String(mes+1).padStart(2,"0")}-${String(dia).padStart(2,"0")}`;
    let reservasHTML = "";
    const esHoy = dia === hoy.getDate() && mes === hoy.getMonth() && anio === hoy.getFullYear();
    
    registros.filter(r => r.fecha === fechaStr).forEach(r => {
      let clase = r.recurso === "Proyector 1" ? "proy1" : r.recurso === "Proyector 2" ? "proy2" : "lab";
      reservasHTML += `<div class="reserva ${clase}">
                         ${r.profesor}<br>
                         ${r.curso}<br>
                         ${r.inicio}-${r.fin}
                       </div>`;
    });

    calendario.innerHTML += `
      <div class="day ${esHoy ? 'today' : ''}" onclick="abrirModal('${fechaStr}')">
        <div class="day-number">${dia}</div>
        ${reservasHTML}
      </div>`;
  }
}

function abrirModal(fecha) {
  fechaSeleccionada = fecha;
  document.getElementById("errorMessage").style.display = 'none';
  document.getElementById("btnRegistrar").disabled = false;
  modal.style.display = "flex";
}

function cerrarModal() {
  modal.style.display = "none";
}

function registrar() {
  const profesor = document.getElementById("profesor").value.trim();
  const inicio = document.getElementById("horaInicio").value;
  const fin = document.getElementById("horaFin").value;
  const turno = document.getElementById("turno").value;
  const curso = document.getElementById("curso").value;
  const area = document.getElementById("area").value;
  const recurso = document.getElementById("recurso").value;

  if (!profesor || !inicio || !fin || !turno || !curso || !area || !recurso) {
    alert("Complete todos los campos.");
    return;
  }
  if (inicio >= fin) {
    alert("La hora de inicio debe ser menor a la hora de fin.");
    return;
  }

  const hayConflicto = registros.some(reserva => {
    return reserva.fecha === fechaSeleccionada && 
           reserva.recurso === recurso &&
           !(fin <= reserva.inicio || inicio >= reserva.fin);
  });
  
  if (hayConflicto) {
    alert("El recurso seleccionado ya está reservado en este horario.");
    return;
  }

  registros.push({fecha: fechaSeleccionada, profesor, inicio, fin, turno, curso, area, recurso});
  cerrarModal();
  generarCalendario(anioActual, mesActual);
}

function cambiarMes(direccion) {
  mesActual += direccion;
  if (mesActual < 0) {
    mesActual = 11;
    anioActual--;
  } else if (mesActual > 11) {
    mesActual = 0;
    anioActual++;
  }
  generarCalendario(anioActual, mesActual);
}

generarCalendario(anioActual, mesActual);
