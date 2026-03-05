const express = require('express');
const router = express.Router();
var fs = require('fs')
var multer = require('multer');
var path = require('path');
const { doesNotMatch } = require('assert');
var Chart = require('chart.js')

var storage = multer.diskStorage({
  destination: './public/pdf/ordenes',
  filename: function (req, file, cb) {
    cb(null, file.originalname);
}
})

var upload = multer({storage: storage,  limits: { fieldSize: 10 * 1024 * 1024 }});


const { isLoggedIn } = require('../lib/auth');

//ESTADISTICAS
/*
router.get('/estadisticas', isLoggedIn, async (req, res) => {
  const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
const fecha = new Date();
const mesanterior = fecha.getMonth(); 
fecha.setMonth(fecha.getMonth() - 1);

const nombreMesAnterior = fecha.toLocaleDateString('es-ES', { month: 'long' });

console.log(nombreMesAnterior);
const anioactual = fecha.getFullYear();
var presupuestados = 0;
var cancelados = 0;
var reparando=0;
var finalizados = 0;
var otorgados = 0;


    const presupuestos = await pool.query('SELECT *,  DATE_FORMAT(fecha_ingreso, "%d/%m/%Y") AS fecha_ingreso, DATE_FORMAT(fecha_turno_i, "%d/%m/%y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f, DATE_FORMAT(factura_fecha, "%d/%m/%y") AS factura_fecha FROM presupuestos WHERE MONTH(fecha_ingreso) = ? AND YEAR(fecha_ingreso) = ?', [mesanterior, anioactual]);
  for (i=0;i<presupuestos.length;i++){
    if (presupuestos[i].estado == "Presupuestada"){
var presupuestados = presupuestados+1;
    }else  if (presupuestos[i].estado == "Cancelada"){
     var cancelados = cancelados+1;
         }else  if (presupuestos[i].estado == "Turno otorgado"){
var otorgados = otorgados+1;
    }else  if (presupuestos[i].estado == "En reparación"){
     var reparando = reparando+1;
    }else  if (presupuestos[i].estado == "Finalizada"){
     var finalizados = finalizados+1;
  }}
  var chartdata_unjson = { labels: ["Presupuestadas", "Canceladas", "Turno otorgado", "Finalizadas"],
    datasets: [{
      data: [presupuestados, cancelados, otorgados, finalizados],
      backgroundColor: ['#17a2b8', '#dc3545', '#ffc107', '#28a745'],
    }],
  }
  
var chartdata = JSON.stringify(chartdata_unjson)
  
    const data = {presupuestados, cancelados, reparando, finalizados, otorgados, nombreMesAnterior, anioactual, chartdata}
    console.log(data)
res.render('links/estadisticas', data);
});
*/


//DETALLE PRESUPUESTO
router.get('/menuprincipalmob', isLoggedIn, async (req, res) => {
     res.render('links/menuprincipalmob');
  });


//DETALLE PRESUPUESTO
router.get('/detallepresupuesto/:dominio', isLoggedIn, async (req, res) => {
  const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
    const { dominio } = req.params;
    const orden = await pool.query('SELECT *, DATE_FORMAT(fecha_turno_i, "%d/%m/%y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f, DATE_FORMAT(factura_fecha, "%d/%m/%y") AS factura_fecha FROM ordenes WHERE dominio = ?', [dominio]);
    res.json({orden})
  });

  //DETALLE REGISTRO - ORDEN
  router.get('/detalleregistro/:dominio', isLoggedIn, async (req, res) => {
  const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
    const { dominio } = req.params;
   const presupuestos = await pool.query('SELECT *,  DATE_FORMAT(fecha_turno_i, "%d/%m/%y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f, DATE_FORMAT(fecha_ingreso, "%d/%m/%y") AS fecha_ingreso, DATE_FORMAT(factura_fecha, "%d/%m/%y") AS factura_fecha FROM presupuestos WHERE dominio = ? AND  numero_pres = 1', [dominio]);
    const orden = await pool.query('SELECT *, DATE_FORMAT(fecha_turno_i, "%d/%m/%y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f FROM ordenes WHERE dominio = ?', [dominio]);
     res.render('links/detalleregistro', { presupuestos, orden });
  });

  //VISTA GENERAL - LISTADO PRESUPUESTOS
router.get('/ordenes', isLoggedIn, async (req, res) => {

  const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
const datos_pdf = await pool.query('SELECT * FROM datos_pdf');
  
    var presupuestos = await pool.query('SELECT *, DATE_FORMAT(fecha_ingreso, "%d/%m/%Y") AS fecha_ingreso, DATE_FORMAT(fecha_turno_i, "%d/%m/%Y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f, DATE_FORMAT(factura_fecha, "%d/%m/%Y") AS factura_fecha FROM presupuestos WHERE numero_pres = 1 AND YEAR(fecha_ingreso) >= 2025');
  for (i=0;i<presupuestos.length;i++){
    if (presupuestos[i].factura_fecha == null || presupuestos[i].factura_fecha == '0000-00-00' || presupuestos[i].factura_fecha == '00/00/0000'){
continue
    }else {
      var dominiofactura = presupuestos[i].dominio
    var fechafactura = (presupuestos[i].factura_fecha).split("/").reverse().join("-");
   var fecha_factura = new Date(fechafactura);
   var fecha_limite = fecha_factura.setDate(fecha_factura.getDate()+25)
   var fecha_limite = new Date(fecha_limite).toISOString().slice(0, 10)
    var fecha_today = new Date().toISOString().slice(0, 10)
    if (fecha_today == fecha_limite || fecha_today > fecha_limite){
      const actualizarpresupuesto = await pool.query('UPDATE presupuestos  SET vencido = ? WHERE dominio = ?', [1, dominiofactura]);
      const actualizarorden = await pool.query('UPDATE ordenes  SET vencido = ? WHERE dominio = ?', [1, dominiofactura]);

    }
  }
  }
  var presupuestos = await pool.query('SELECT *, DATE_FORMAT(fecha_ingreso, "%d/%m/%Y") AS fecha_ingreso, DATE_FORMAT(fecha_turno_i, "%d/%m/%Y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f, DATE_FORMAT(factura_fecha, "%d/%m/%Y") AS factura_fecha FROM presupuestos WHERE numero_pres = 1');

    const turnos_proximos = []
    
    const fecha_hoy = (String(new Date().toISOString())).split('T');
    const dia = fecha_hoy[0].split('-')
    const dia_act = String(Number(String((String(new Date().toISOString()).split('-'))[2]).split('T')[0])+1).padStart(2,'0');

    dia[2] = dia_act;
    const fecha_maniana = String(dia[0] + '-' + dia[1] + '-' + dia[2])

    for (i=0;i<presupuestos.length;i++){
      if (presupuestos[i].turno == 1){
        const fecha_turno = presupuestos[i].fecha_turno_i.replaceAll('/','-');
  

    }
  }

    res.render('links/ordenes', { presupuestos, turnos_proximos, datos_pdf });

});

router.get('/archivo', isLoggedIn, async (req, res) => {

  const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
const datos_pdf = await pool.query('SELECT * FROM datos_pdf');

  
    const presupuestos = await pool.query('SELECT *, DATE_FORMAT(fecha_ingreso, "%d/%m/%Y") AS fecha_ingreso, DATE_FORMAT(fecha_turno_i, "%d/%m/%Y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%Y") AS fecha_turno_f FROM presupuestos WHERE numero_pres = 1 AND YEAR(fecha_ingreso) < 2025');
  
    const turnos_proximos = []
    
    const fecha_hoy = (String(new Date().toISOString())).split('T')
    const dia = fecha_hoy[0].split('-')
    const dia_act = String(Number(String((String(new Date().toISOString()).split('-'))[2]).split('T')[0])+1).padStart(2,'0');

    dia[2] = dia_act;
    const fecha_maniana = String(dia[0] + '-' + dia[1] + '-' + dia[2])

    for (i=0;i<presupuestos.length;i++){
      if (presupuestos[i].turno == 1){
        const fecha_turno = presupuestos[i].fecha_turno_i.replaceAll('/','-');
  

    }
  }

    res.render('links/archivo', { presupuestos, turnos_proximos, datos_pdf });

});


//NUEVOS PRESUPUESTOS

router.get('/nuevopresupuesto', isLoggedIn, async  (req, res) => {
  const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const piezas = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
    res.render('links/nuevopresupuesto', { valoresconfig, piezas });
});

router.get('/nuevopresupuestomob', isLoggedIn, async  (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const piezas = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
    res.render('links/nuevopresupuestomob', { valoresconfig, piezas });
});

router.get('/nuevopresupuestocliente/:dominio', isLoggedIn, async  (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio} = req.params;
  const valorescliente = await pool.query('SELECT * FROM presupuestos WHERE dominio = ? AND numero_pres = ?', [dominio, 1]);
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const piezas = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
    res.render('links/nuevopresupuestocliente', { valorescliente, valoresconfig, piezas });
});


router.get('/nuevopresupuestoclientemob/:dominio', isLoggedIn, async  (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio} = req.params;
  const valorescliente = await pool.query('SELECT * FROM presupuestos WHERE dominio = ? AND numero_pres = ?', [dominio, 1]);
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const piezas = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
    res.render('links/nuevopresupuestoclientemob', { valorescliente, valoresconfig, piezas });
});


//EDITAR PRESUPUESTOS
router.get('/editarpresupuesto/:dominio/:rutapdf/:npresupuesto', isLoggedIn, async  (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio, rutapdf,npresupuesto} = req.params;
  const valorescliente = await pool.query('SELECT * FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, rutapdf]);
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const piezas = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
    res.render('links/editarpresupuesto', { valorescliente, valoresconfig, piezas, npresupuesto});
});

router.get('/editarpresupuestomob/:dominio/:rutapdf/:npresupuesto', isLoggedIn, async  (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)

  const {dominio, rutapdf,npresupuesto} = req.params;
  const valorescliente = await pool.query('SELECT * FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, rutapdf]);
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const piezas = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
    res.render('links/editarpresupuestomob', { valorescliente, valoresconfig, piezas, npresupuesto});
});

router.post('/editarpresupuesto/:n_presupuesto', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const datos_pdf = await pool.query('SELECT * FROM datos_pdf');
const img_src = datos_pdf[0].img_pdf_64
  var chapa_reparar_sql = [];
  var pintura_reparar_sql = [];
  var mecanica_reparar_sql = [];
  var repuesto_reparar_sql = [];
  var chapa_cambiar_sql = [];
  var pintura_cambiar_sql = [];
  var mecanica_cambiar_sql = [];
  var repuesto_cambiar_sql = [];
  if (req.body.pieza_reparar != undefined){
    if (typeof req.body.pieza_reparar != 'string'){
    for (i=0;i<req.body.pieza_reparar.length;i++){
      if (req.body.chapa_reparar[i] != '') {
        chapa_reparar_sql.push(req.body.chapa_reparar[i])
      } else if (req.body.chapa_reparar[i] == ''){
        chapa_reparar_sql.push(' ')
      }
      if (req.body.pintura_reparar[i] != '') {
        pintura_reparar_sql.push(req.body.pintura_reparar[i])
      } else if (req.body.pintura_reparar[i] == ''){
        pintura_reparar_sql.push(' ')
      }
      if (req.body.mecanica_reparar[i] != '') {
        mecanica_reparar_sql.push(req.body.mecanica_reparar[i])
      } else if (req.body.mecanica_reparar[i] == ''){
        mecanica_reparar_sql.push(' ')
      }
      if (req.body.repuesto_reparar[i] != '') {
        repuesto_reparar_sql.push(req.body.repuesto_reparar[i])
      } else if (req.body.repuesto_reparar[i] == ''){
        repuesto_reparar_sql.push(' ')
      }
  
    }
  } else {
    if (req.body.chapa_reparar != '') {
      chapa_reparar_sql.push(req.body.chapa_reparar)
    } else if (req.body.chapa_reparar == ''){
      chapa_reparar_sql.push(' ')
    }
    if (req.body.pintura_reparar != '') {
      pintura_reparar_sql.push(req.body.pintura_reparar)
    } else if (req.body.pintura_reparar == ''){
      pintura_reparar_sql.push(' ')
    }
    if (req.body.mecanica_reparar != '') {
      mecanica_reparar_sql.push(req.body.mecanica_reparar)
    } else if (req.body.mecanica_reparar == ''){
      mecanica_reparar_sql.push(' ')
    }
    if (req.body.repuesto_reparar != '') {
      repuesto_reparar_sql.push(req.body.repuesto_reparar)
    } else if (req.body.repuesto_reparar == ''){
      repuesto_reparar_sql.push(' ')
    }
  }
  }
  if (req.body.pieza_cambiar != undefined){
    if (typeof req.body.pieza_cambiar != 'string'){
  for (j=0;j<req.body.pieza_cambiar.length;j++){
    if (req.body.chapa_cambiar[j] != '') {
      chapa_cambiar_sql.push(req.body.chapa_cambiar[j])
    } else if (req.body.chapa_cambiar[j] == ''){
      chapa_cambiar_sql.push(' ')
    }
    if (req.body.pintura_cambiar[j] != '') {
      pintura_cambiar_sql.push(req.body.pintura_cambiar[j])
    } else if (req.body.pintura_cambiar[j] == ''){
      pintura_cambiar_sql.push(' ')
    }
    if (req.body.mecanica_cambiar[j] != '') {
      mecanica_cambiar_sql.push(req.body.mecanica_cambiar[j])
    } else if (req.body.mecanica_cambiar[j] == ''){
      mecanica_cambiar_sql.push(' ')
    }
    if (req.body.repuesto_cambiar[j] != '') {
      repuesto_cambiar_sql.push(req.body.repuesto_cambiar[j])
    } else if (req.body.repuesto_cambiar[j] == ''){
      repuesto_cambiar_sql.push(' ')
    }
  }
    } else {
      if (req.body.chapa_cambiar != '') {
        chapa_cambiar_sql.push(req.body.chapa_cambiar)
      } else if (req.body.chapa_cambiar == ''){
        chapa_cambiar_sql.push(' ')
      }
      if (req.body.pintura_cambiar != '') {
        pintura_cambiar_sql.push(req.body.pintura_cambiar)
      } else if (req.body.pintura_cambiar == ''){
        pintura_cambiar_sql.push(' ')
      }
      if (req.body.mecanica_cambiar != '') {
        mecanica_cambiar_sql.push(req.body.mecanica_cambiar)
      } else if (req.body.mecanica_cambiar == ''){
        mecanica_cambiar_sql.push(' ')
      }
      if (req.body.repuesto_cambiar != '') {
        repuesto_cambiar_sql.push(req.body.repuesto_cambiar)
      } else if (req.body.repuesto_cambiar == ''){
        repuesto_cambiar_sql.push(' ')
      }
    }
  }
const chapa_reparar = JSON.stringify(chapa_reparar_sql)
const pieza_reparar = JSON.stringify(req.body.pieza_reparar)
const pintura_reparar = JSON.stringify(pintura_reparar_sql)
const mecanica_reparar = JSON.stringify(mecanica_reparar_sql)
const repuesto_reparar = JSON.stringify(repuesto_reparar_sql)
const pieza_cambiar = JSON.stringify(req.body.pieza_cambiar)
const chapa_cambiar = JSON.stringify(chapa_cambiar_sql)
const pintura_cambiar = JSON.stringify(pintura_cambiar_sql)
const mecanica_cambiar = JSON.stringify(mecanica_cambiar_sql)
const repuesto_cambiar = JSON.stringify(repuesto_cambiar_sql)
  const n_presupuesto = req.body.n_pres;

  if (req.body.observacion == ''){
    var { nombre,
      telefono,
      marca,
      modelo,
      dominio,
      color,
      total_presupuesto,
      franquicia: franquicia,
      particular,
nombre_presupuesto,
n_pres
 } = req.body;
 var observacion = null;
  } else {
  var { nombre,
       telefono,
       marca,
       modelo,
       dominio,
       color,
       total_presupuesto,
       franquicia: franquicia,
       particular,
       observacion,
nombre_presupuesto,
n_pres
  } = req.body;
await pool.query("UPDATE presupuestos SET obs_presupuesto = ? WHERE dominio = ? AND ruta_pdf = ? ", [ obs_presupuesto, dominio, nombre_presupuesto]);
}
if (particular == 1){
  var compania = 'Particular'
  var siniestro = ''
  } else {
  var compania = req.body.compania;
  var siniestro = req.body.siniestro;
  }
  const config = await pool.query('SELECT * FROM configuracion');
  const fecha_ingreso_nueva = new Date().toISOString().slice(0, 19).replace('T', ' ');

let date = new Date()

let day = date.getDate()
let month = date.getMonth() + 1
let year = date.getFullYear()
const fecha_ingreso = day + '-'+ month + '-'+year;


 var reparar_pdf = ``;
 var cambiar_pdf = ``;
 var total_chapa = 0;
 var total_pintura = 0;
 var total_mecanica = 0;
 var total_repuesto = 0;
 var total_varios = 0;
 if (req.body.pieza_reparar!=null && req.body.pieza_reparar.length>0){
   if (typeof req.body.pieza_reparar == 'string'){
    reparar_pdf = reparar_pdf + `<tr>
    <td>`+req.body.pieza_reparar+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+req.body.chapa_reparar+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+req.body.pintura_reparar+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+req.body.mecanica_reparar+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+req.body.repuesto_reparar+`</td></tr>`
    total_chapa = total_chapa + Number(req.body.chapa_reparar);
    total_pintura = total_pintura + Number(req.body.pintura_reparar);
    total_mecanica = total_mecanica + Number(req.body.mecanica_reparar);
    total_varios = total_varios + Number(req.body.repuesto_reparar);

   } else if (req.body.pieza_reparar.length>1){
  for (i=0; i<req.body.pieza_reparar.length; i++){
    reparar_pdf = reparar_pdf + `<tr>
    <td>`+req.body.pieza_reparar[i]+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+chapa_reparar_sql[i]+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+pintura_reparar_sql[i]+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_reparar_sql[i]+`</td>
    <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_reparar_sql[i]+`</td></tr>`
    total_chapa = total_chapa + Number(chapa_reparar_sql[i]);
    total_pintura = total_pintura + Number(pintura_reparar_sql[i]);
    total_mecanica = total_mecanica + Number(mecanica_reparar_sql[i]);
    total_varios = total_varios + Number(repuesto_reparar_sql[i]);
  }
}}
if (req.body.pieza_cambiar!=null && req.body.pieza_cambiar.length>0){
if (typeof req.body.pieza_cambiar == 'string'){
  var cambiar_pdf = cambiar_pdf + `<tr>
  <td>`+req.body.pieza_cambiar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.chapa_cambiar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.pintura_cambiar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.mecanica_cambiar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.repuesto_cambiar+`</td></tr>`
  total_chapa = total_chapa + Number(chapa_cambiar_sql[j]);
  total_pintura = total_pintura + Number(req.body.pintura_cambiar);
  total_mecanica = total_mecanica + Number(req.body.mecanica_cambiar);
  total_repuesto = total_repuesto + Number(req.body.repuesto_cambiar);
} else {
for (j=0; j<req.body.pieza_cambiar.length; j++){
  var cambiar_pdf = cambiar_pdf + `<tr>
  <td>`+req.body.pieza_cambiar[j]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+chapa_cambiar_sql[j]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+pintura_cambiar_sql[j]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_cambiar_sql[j]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_cambiar_sql[j]+`</td></tr>`
  total_chapa = total_chapa + Number(chapa_cambiar_sql[j]);
  total_pintura = total_pintura + Number(pintura_cambiar_sql[j]);
  total_mecanica = total_mecanica + Number(mecanica_cambiar_sql[j]);
  total_repuesto = total_repuesto + Number(repuesto_cambiar_sql[j]);
}}
}
 if (total_chapa == 0){
   total_chapa = ''
  var ars_chapa=''
 } else {
   var ars_chapa = Math.trunc(Number(total_chapa) * Number(config[0].chapa_dia));
  }

  if (total_pintura == 0){
    total_pintura=''
    var ars_pintura=''
   } else {
    var ars_pintura = Math.trunc(Number(total_pintura) * Number(config[0].pintura_pano));
  }

    if (total_mecanica == 0){
      total_mecanica=''
      var ars_mecanica=''
     } else {
      var ars_mecanica = Math.trunc(Number(total_mecanica) * Number(config[0].mecanica_hora));
    }
    if (total_repuesto == 0){
      total_repuesto=''
    }
    if (total_varios == 0){
      total_varios=''
    }
    var total_mano = Math.trunc(Number(ars_chapa)+Number(ars_pintura)+Number(ars_mecanica)+Number(total_varios));
    if (total_mano == 0){
      total_mano=''
    }

var total_presupuesto_pdf = Number(total_repuesto) + Number(total_mano);
    await pool.query("UPDATE presupuestos SET nombre = ?, compania = ?, siniestro = ?, telefono = ?, modelo = ?, color = ?, pieza_reparar= ?, chapa_reparar = ?, pintura_reparar = ?, mecanica_reparar = ?, repuesto_reparar = ?, pieza_cambiar = ?, chapa_cambiar = ?, pintura_cambiar = ?, mecanica_cambiar = ?, repuesto_cambiar= ?, total_presupuesto = ?, franquicia = ?, fecha_ingreso = ?, particular = ? WHERE dominio = ? AND ruta_pdf = ?", [nombre, compania, siniestro, telefono,modelo,color, pieza_reparar, chapa_reparar, pintura_reparar, mecanica_reparar,repuesto_reparar, pieza_cambiar,chapa_cambiar,pintura_cambiar,mecanica_cambiar,repuesto_cambiar,total_presupuesto_pdf,franquicia,fecha_ingreso_nueva, particular, dominio, nombre_presupuesto]);
const pdf = require('html-pdf');

  const pdf1 = `
  <!doctype html>

  <html>
     <head>
          <meta charset="utf-8">
       <link href='https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@5.13.1/css/all.css' rel='stylesheet'>

          <title>`+nombre_presupuesto+`</title>

          <style>
          * {
               font-family: Arial, Helvetica, sans-serif;
           }
           html, body {
               margin: 0;
               padding: 0;

             }

       </style>
   </head>
   <body>
   <div id="pageHeader" style="height:120px; margin-left: 10px;margin-right: 10px; margin-top:10px">
    <div style="border: groove;border-radius:10px; height:110px;">
<img src="`+img_src+`" alt="`+datos_pdf[0].nombre_taller+`" height="90px" style="padding-left: 30px;padding-top:5px"/>
           <div style="padding-right: 10%;text-align:center;float: right;;margin-top:5px">
             <h3 style="margin-bottom: 1px"><b>`+datos_pdf[0].titulo+`<b></h3>
             <blockquote style="font-size:x-small;margin: 1px">Dirección: `+datos_pdf[0].direccion+`<br/>
         <i class="far fa-envelope"></i> `+datos_pdf[0].email+`</br>
         <i class="fab fa-whatsapp"></i> `+datos_pdf[0].telefono_taller+`</blockquote>
     <br />
       </div>
   </div>
 </div>

  <div style="border: groove; ;border-radius:10px; padding: 5px;margin-left: 10px;margin-right: 10px" >
              <div style="padding-bottom: 5px; padding-top: 5px">
          <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
          <br />
          <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
    <tr style="border-bottom: 1px solid gray; background-color: lightgray">
      <th>DATOS DEL CLIENTE</th>
      <th style="border-left: 1px solid gray">DATOS DEL VEHÍCULO</th>
    </tr>
    <tr >
      <td style="padding-right: 20%;">Nombre: <span style="float:right">`+nombre+`</span></td>
      <td style="border-left: 1px solid gray;padding-right: 20%;">Marca: <span style="float:right">`+marca+`</span></td>
    </tr>
    <tr>
      <td style="padding-right: 20%;">Compañía: <span style="float:right">`+compania+`</span></td>
      <td style="border-left: 1px solid gray;padding-right: 20%;">Modelo: <span style="float:right">`+modelo+`</span></td>
    </tr>
    <tr>
    <td style="padding-right: 20%;">Siniestro: <span style="float:right">`+siniestro+`</span></td>
    <td style="border-left: 1px solid gray;padding-right: 20%;">Dominio: <span style="float:right">`+dominio+`</span></td>
  </tr>
  <tr>
  <td style="padding-right: 20%;">Teléfono: <span style="float:right">`+telefono+`</span></td>
  <td style="border-left: 1px solid gray;padding-right: 20%;">Color: <span style="float:right">`+color+`</span></td>
  </tr>
  </table>

            </div></div>
              <div style="padding-bottom: 5px">
              <h6 style="margin-top:10px;margin-bottom:5px">A REPARAR</h6>
              <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
              <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
        <tr style="border-bottom: 1px solid gray; background-color: lightgray;width: 320px">
          <th style="width:170px">Descripción</th>
          <th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
          <th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
          <th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
          <th style="border-left: 1px solid gray; width: 100px">Varios <small>($)</small></th>

        </tr>
       `+reparar_pdf+`
      </table>

                </div></div>
  <div style="padding-bottom: 5px">
  <h6 style="margin-top:10px;margin-bottom:5px">A CAMBIAR</h6>
  <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
  <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
<tr style="border-bottom: 1px solid gray; background-color: lightgray"; width: 320px>
<th style="width:170px">Descripción</th>
<th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Repuestos <small>($)</small></th>

</tr>
`+cambiar_pdf+`
</table>

    </div></div>
    <div style="padding-bottom: 5px">
    <h6 style="margin-top:10px;margin-bottom:5px">TOTALES</h6>
    <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
    <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
<tr style="border-bottom: 1px solid gray; background-color: lightgray">
<th>Descripción</th>
<th style="border-left: 1px solid gray">Cantidad</th>
<th style="border-left: 1px solid gray">Total <small>($)</small></th>

</tr>
<tr >
<td>Chapa <small>(día)</small></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_chapa+`</td>
<td style="border-left: 1px solid gray;text-align:center">`+ars_chapa+`</td>
</tr>
<tr >
<td>Pintura <small>(paño)</small></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_pintura+`</td>
<td style="border-left: 1px solid gray;text-align:center">`+ars_pintura+`</td>
</tr>
<tr >
<td >Mecánica <small>(hora)</small></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_mecanica+`</td>
<td style="border-left: 1px solid gray;text-align:center">`+ars_mecanica+`</td>
</tr>
<tr >
<td >Varios <small>($)</small></td>
<td style="border-left: 1px solid gray;text-align:center"></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_varios+`</td>
</tr>
<tr style="border-bottom: 1px solid gray; border-top: 1px solid gray; background-color: lightgray">
<td >Total mano de obra <small>($)</small> </td>
<td></td>
<td style="text-align:center">`+total_mano+`</td>
</tr>
<tr >
<td >Repuestos <small>($)</small></td>
<td style="border-left: 1px solid gray;text-align:center"></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_repuesto+`</td>
</tr>
</table>

      </div></div>   <p style="font-size: 0.65rem">  <span style="float:left">PRESUPUESTO Nº: `+n_presupuesto+`</span> <span style="float:right">TOTAL: $`+total_presupuesto_pdf+`.-

      `;

   if (franquicia != '' && franquicia != null){
     var pdf2 = `<br />FRANQUICIA: $`+franquicia+`.-</span></p>

     <br/><br/><br/>
   <p style="font-size:xx-small">Fecha `+fecha_ingreso+`</p>
   <p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

   </body>
   </html>`;
   } else if (franquicia == '' || franquicia == null) {
     var pdf2 =  `</span></p>
     <br/><br/><br/>
   <p style="font-size:xx-small">Fecha `+fecha_ingreso+`</p>
   <p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

   </body>
   </html>`;
   }

const contentpdf = pdf1 + pdf2;
pdf.create(contentpdf).toStream((err, stream) => {
if (err) return res.end(err.stack)
res.setHeader('Content-type', 'application/pdf')
res.setHeader('Content-Disposition', 'attachment; filename='+nombre_presupuesto+'.pdf')
stream.pipe(res)


})


});


//NUEVO PRESUPUESTO
router.post('/nuevopresupuesto', isLoggedIn,async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)

  var chapa_reparar_sql = [];
  var pintura_reparar_sql = [];
  var mecanica_reparar_sql = [];
  var repuesto_reparar_sql = [];
  var chapa_cambiar_sql = [];
  var pintura_cambiar_sql = [];
  var mecanica_cambiar_sql = [];
  var repuesto_cambiar_sql = [];
if (req.body.pieza_reparar != undefined){
  if (typeof req.body.pieza_reparar != 'string'){
  for (i=0;i<req.body.pieza_reparar.length;i++){
    if (req.body.chapa_reparar[i] != '') {
      chapa_reparar_sql.push(req.body.chapa_reparar[i])
    } else if (req.body.chapa_reparar[i] == ''){
      chapa_reparar_sql.push(' ')
    }
    if (req.body.pintura_reparar[i] != '') {
      pintura_reparar_sql.push(req.body.pintura_reparar[i])
    } else if (req.body.pintura_reparar[i] == ''){
      pintura_reparar_sql.push(' ')
    }
    if (req.body.mecanica_reparar[i] != '') {
      mecanica_reparar_sql.push(req.body.mecanica_reparar[i])
    } else if (req.body.mecanica_reparar[i] == ''){
      mecanica_reparar_sql.push(' ')
    }
    if (req.body.repuesto_reparar[i] != '') {
      repuesto_reparar_sql.push(req.body.repuesto_reparar[i])
    } else if (req.body.repuesto_reparar[i] == ''){
      repuesto_reparar_sql.push(' ')
    }

  }
} else {
  if (req.body.chapa_reparar != '') {
    chapa_reparar_sql.push(req.body.chapa_reparar)
  } else if (req.body.chapa_reparar == ''){
    chapa_reparar_sql.push(' ')
  }
  if (req.body.pintura_reparar != '') {
    pintura_reparar_sql.push(req.body.pintura_reparar)
  } else if (req.body.pintura_reparar == ''){
    pintura_reparar_sql.push(' ')
  }
  if (req.body.mecanica_reparar != '') {
    mecanica_reparar_sql.push(req.body.mecanica_reparar)
  } else if (req.body.mecanica_reparar == ''){
    mecanica_reparar_sql.push(' ')
  }
  if (req.body.repuesto_reparar != '') {
    repuesto_reparar_sql.push(req.body.repuesto_reparar)
  } else if (req.body.repuesto_reparar == ''){
    repuesto_reparar_sql.push(' ')
  }
}
}
if (req.body.pieza_cambiar != undefined){
  if (typeof req.body.pieza_cambiar != 'string'){
for (j=0;j<req.body.pieza_cambiar.length;j++){
  if (req.body.chapa_cambiar[j] != '') {
    chapa_cambiar_sql.push(req.body.chapa_cambiar[j])
  } else if (req.body.chapa_cambiar[j] == ''){
    chapa_cambiar_sql.push(' ')
  }
  if (req.body.pintura_cambiar[j] != '') {
    pintura_cambiar_sql.push(req.body.pintura_cambiar[j])
  } else if (req.body.pintura_cambiar[j] == ''){
    pintura_cambiar_sql.push(' ')
  }
  if (req.body.mecanica_cambiar[j] != '') {
    mecanica_cambiar_sql.push(req.body.mecanica_cambiar[j])
  } else if (req.body.mecanica_cambiar[j] == ''){
    mecanica_cambiar_sql.push(' ')
  }
  if (req.body.repuesto_cambiar[j] != '') {
    repuesto_cambiar_sql.push(req.body.repuesto_cambiar[j])
  } else if (req.body.repuesto_cambiar[j] == ''){
    repuesto_cambiar_sql.push(' ')
  }
}
  } else {
    if (req.body.chapa_cambiar != '') {
      chapa_cambiar_sql.push(req.body.chapa_cambiar)
    } else if (req.body.chapa_cambiar == ''){
      chapa_cambiar_sql.push(' ')
    }
    if (req.body.pintura_cambiar != '') {
      pintura_cambiar_sql.push(req.body.pintura_cambiar)
    } else if (req.body.pintura_cambiar == ''){
      pintura_cambiar_sql.push(' ')
    }
    if (req.body.mecanica_cambiar != '') {
      mecanica_cambiar_sql.push(req.body.mecanica_cambiar)
    } else if (req.body.mecanica_cambiar == ''){
      mecanica_cambiar_sql.push(' ')
    }
    if (req.body.repuesto_cambiar != '') {
      repuesto_cambiar_sql.push(req.body.repuesto_cambiar)
    } else if (req.body.repuesto_cambiar == ''){
      repuesto_cambiar_sql.push(' ')
    }
  }
}
const chapa_reparar = JSON.stringify(chapa_reparar_sql)
const pieza_reparar = JSON.stringify(req.body.pieza_reparar)
const pintura_reparar = JSON.stringify(pintura_reparar_sql)
const mecanica_reparar = JSON.stringify(mecanica_reparar_sql)
const repuesto_reparar = JSON.stringify(repuesto_reparar_sql)
const pieza_cambiar = JSON.stringify(req.body.pieza_cambiar)
const chapa_cambiar = JSON.stringify(chapa_cambiar_sql)
const pintura_cambiar = JSON.stringify(pintura_cambiar_sql)
const mecanica_cambiar = JSON.stringify(mecanica_cambiar_sql)
const repuesto_cambiar = JSON.stringify(repuesto_cambiar_sql)
const { nombre,
     telefono,
     marca,
     modelo,
     dominio,
     color,
     total_presupuesto,
     franquicia,
     observacion,
     particular
} = req.body;
if (particular == 1){
var compania = 'Particular'
var siniestro = ''
} else {
var compania = req.body.compania;
var siniestro = req.body.siniestro;
}
const verpresupuestos = await pool.query('SELECT id FROM presupuestos WHERE dominio = ?', [dominio]);
  const config = await pool.query('SELECT * FROM configuracion');
  const datos_pdf = await pool.query('SELECT * FROM datos_pdf');
const img_src = datos_pdf[0].img_pdf_64
if (verpresupuestos.length>0){
var primerpresupuesto = String(verpresupuestos[0].id)
if (verpresupuestos.length == 1){
  var num_presupuesto = 'A';
  var numero_pres = 2;
  var n_presupuesto = primerpresupuesto+num_presupuesto
} else if (verpresupuestos.length == 2){
  var num_presupuesto = 'B';
  var numero_pres = 3;
  var n_presupuesto = primerpresupuesto+num_presupuesto
}else if (verpresupuestos.length == 3){
  var num_presupuesto = 'C';
  var n_presupuesto = primerpresupuesto+num_presupuesto
  var numero_pres = 4;
}else if (verpresupuestos.length == 4){
var num_presupuesto = 'D';
var n_presupuesto = primerpresupuesto+num_presupuesto
var numero_pres = 5;
}else if (verpresupuestos.length == 5){
var num_presupuesto = 'E';
var n_presupuesto = primerpresupuesto+num_presupuesto
var numero_pres = 6;
}

} else if (verpresupuestos.length==0) {
var numero_pres = 1;
var ult_pres = await pool.query('SELECT n_presupuesto FROM num_presupuestos ORDER BY n_presupuesto DESC LIMIT 1');
if (ult_pres.length == 0){
var n_presupuesto = 1;
} else {
var n_presupuesto = Number(ult_pres[0].n_presupuesto +1);
}
await pool.query('INSERT INTO num_presupuestos SET dominio = ?',[dominio]);
}



var reparar_pdf = ``;
var cambiar_pdf = ``;
var total_chapa = 0;
var total_pintura = 0;
var total_mecanica = 0;
var total_repuesto = 0;
var total_varios = 0;

if (req.body.pieza_reparar!=null && req.body.pieza_reparar.length>0){
 if (typeof req.body.pieza_reparar == 'string'){
  reparar_pdf = reparar_pdf + `<tr>
  <td>`+req.body.pieza_reparar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.chapa_reparar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.pintura_reparar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.mecanica_reparar+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+req.body.repuesto_reparar+`</td></tr>`
  total_chapa = total_chapa + Number(req.body.chapa_reparar);
  total_pintura = total_pintura + Number(req.body.pintura_reparar);
  total_mecanica = total_mecanica + Number(req.body.mecanica_reparar);
  total_varios = total_varios + Number(req.body.repuesto_reparar);

 } else if (req.body.pieza_reparar.length>1){
for (i=0; i<req.body.pieza_reparar.length; i++){
  reparar_pdf = reparar_pdf + `<tr>
  <td>`+req.body.pieza_reparar[i]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+chapa_reparar_sql[i]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+pintura_reparar_sql[i]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_reparar_sql[i]+`</td>
  <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_reparar_sql[i]+`</td></tr>`
  total_chapa = total_chapa + Number(chapa_reparar_sql[i]);
  total_pintura = total_pintura + Number(pintura_reparar_sql[i]);
  total_mecanica = total_mecanica + Number(mecanica_reparar_sql[i]);
  total_varios = total_varios + Number(repuesto_reparar_sql[i]);
}
}}
if (req.body.pieza_cambiar!=null && req.body.pieza_cambiar.length>0){
if (typeof req.body.pieza_cambiar == 'string'){
var cambiar_pdf = cambiar_pdf + `<tr>
<td>`+req.body.pieza_cambiar+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+req.body.chapa_cambiar+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+req.body.pintura_cambiar+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+req.body.mecanica_cambiar+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+req.body.repuesto_cambiar+`</td></tr>`
total_chapa = total_chapa + Number(req.body.chapa_cambiar);
total_pintura = total_pintura + Number(req.body.pintura_cambiar);
total_mecanica = total_mecanica + Number(req.body.mecanica_cambiar);
total_repuesto = total_repuesto + Number(req.body.repuesto_cambiar);
} else {
for (j=0; j<req.body.pieza_cambiar.length; j++){
var cambiar_pdf = cambiar_pdf + `<tr>
<td>`+req.body.pieza_cambiar[j]+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+chapa_cambiar_sql[j]+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+pintura_cambiar_sql[j]+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+mecanica_cambiar_sql[j]+`</td>
<td style='border-left: 1px solid gray;text-align:center'>`+repuesto_cambiar_sql[j]+`</td></tr>`
total_chapa = total_chapa + Number(chapa_cambiar_sql[j]);
total_pintura = total_pintura + Number(pintura_cambiar_sql[j]);
total_mecanica = total_mecanica + Number(mecanica_cambiar_sql[j]);
total_repuesto = total_repuesto + Number(repuesto_cambiar_sql[j]);
}}
}
if (total_chapa == 0){
 total_chapa = ''
var ars_chapa=''
} else {
 var ars_chapa = Math.trunc(Number(total_chapa) * Number(config[0].chapa_dia));
}

if (total_pintura == 0){
  total_pintura=''
  var ars_pintura=''
 } else {
  var ars_pintura = Math.trunc(Number(total_pintura) * Number(config[0].pintura_pano));
}

  if (total_mecanica == 0){
    total_mecanica=''
    var ars_mecanica=''
   } else {
    var ars_mecanica = Math.trunc(Number(total_mecanica) * Number(config[0].mecanica_hora));
  }
  if (total_repuesto == 0){
    total_repuesto=''
  }
  if (total_varios == 0){
    total_varios=''
  }
  var total_mano = Math.trunc(Number(ars_chapa)+Number(ars_pintura)+Number(ars_mecanica)+Number(total_varios));
  if (total_mano == 0){
    total_mano=''
  }
  const total_presupuesto_ars = total_mano + total_repuesto;
const date_null = '0000-00-00'
  const nuevoPresupuesto = {
    nombre,
    n_presupuesto,
    compania: compania,
    siniestro,
    telefono,
    marca,
    modelo,
    dominio,
    color,
    pieza_reparar,
    chapa_reparar,
    pintura_reparar,
    mecanica_reparar,
    repuesto_reparar,
    pieza_cambiar,
    chapa_cambiar,
    pintura_cambiar,
    mecanica_cambiar,
    repuesto_cambiar,
    total_presupuesto: total_presupuesto_ars,
    franquicia: franquicia || null,
    fecha_ingreso: new Date().toISOString().slice(0, 19).replace('T', ' '),
    fecha_turno_i: date_null,
    fecha_turno_f: date_null,
    numero_pres,
    turno: 0,
    particular,
    estado: 'Presupuestada',
    valor_chapa: config[0].chapa_dia,
    valor_pintura: config[0].pintura_pano,
    valor_mecanica: config[0].mecanica_hora
};

let date = new Date()

let day = date.getDate()
let month = date.getMonth() + 1
let year = date.getFullYear()
const fecha_ingreso = day + '-'+ month + '-'+year

 await pool.query('INSERT INTO presupuestos set ?', [nuevoPresupuesto]);
const pdf = require('html-pdf');

const ruta_pdf = '../taller/src/public/pdf/presupuestos/'+dominio+'/'+n_presupuesto+ '-' +dominio+'.pdf';
const pdf1 = `
<!doctype html>

<html>
   <head>
        <meta charset="utf-8">
     <link href='https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@5.13.1/css/all.css' rel='stylesheet'>

        <title>`+n_presupuesto+`- `+dominio+`</title>

        <style>
        * {
             font-family: Arial, Helvetica, sans-serif;
         }
         html, body {
             margin: 0;
             padding: 0;

           }

     </style>
 </head>
 <body>
 <div id="pageHeader" style="height:120px; margin-left: 10px;margin-right: 10px; margin-top:10px">
  <div style="border: groove;border-radius:10px; height:110px;">
<img src="`+img_src+`" alt="`+datos_pdf[0].nombre_taller+`" height="90px" style="padding-left: 30px;padding-top:5px"/>
           <div style="padding-right: 10%;text-align:center;float: right;;margin-top:5px">
             <h3 style="margin-bottom: 1px"><b>`+datos_pdf[0].titulo+`<b></h3>
             <blockquote style="font-size:x-small;margin: 1px">Dirección: `+datos_pdf[0].direccion+`<br/>
         <i class="far fa-envelope"></i> `+datos_pdf[0].email+`</br>
         <i class="fab fa-whatsapp"></i> `+datos_pdf[0].telefono_taller+`</blockquote>
   <br />
     </div>
 </div>
</div>

<div style="border: groove; ;border-radius:10px; padding: 5px;margin-left: 10px;margin-right: 10px" >
            <div style="padding-bottom: 5px; padding-top: 5px">
        <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
        <br />
        <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
  <tr style="border-bottom: 1px solid gray; background-color: lightgray">
    <th>DATOS DEL CLIENTE</th>
    <th style="border-left: 1px solid gray">DATOS DEL VEHÍCULO</th>
  </tr>
  <tr >
    <td style="padding-right: 20%;">Nombre: <span style="float:right">`+nombre+`</span></td>
    <td style="border-left: 1px solid gray;padding-right: 20%;">Marca: <span style="float:right">`+marca+`</span></td>
  </tr>
  <tr>
    <td style="padding-right: 20%;">Compañía: <span style="float:right">`+compania+`</span></td>
    <td style="border-left: 1px solid gray;padding-right: 20%;">Modelo: <span style="float:right">`+modelo+`</span></td>
  </tr>
  <tr>
  <td style="padding-right: 20%;">Siniestro: <span style="float:right">`+siniestro+`</span></td>
  <td style="border-left: 1px solid gray;padding-right: 20%;">Dominio: <span style="float:right">`+dominio+`</span></td>
</tr>
<tr>
<td style="padding-right: 20%;">Teléfono: <span style="float:right">`+telefono+`</span></td>
<td style="border-left: 1px solid gray;padding-right: 20%;">Color: <span style="float:right">`+color+`</span></td>
</tr>
</table>

          </div></div>
            <div style="padding-bottom: 5px">
            <h6 style="margin-top:10px;margin-bottom:5px">A REPARAR</h6>
            <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
            <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
      <tr style="border-bottom: 1px solid gray; background-color: lightgray;width: 320px">
        <th style="width:170px">Descripción</th>
        <th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
        <th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
        <th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
        <th style="border-left: 1px solid gray; width: 100px">Varios <small>($)</small></th>

      </tr>
     `+reparar_pdf+`
    </table>

              </div></div>
<div style="padding-bottom: 5px">
<h6 style="margin-top:10px;margin-bottom:5px">A CAMBIAR</h6>
<div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
<table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
<tr style="border-bottom: 1px solid gray; background-color: lightgray"; width: 320px>
<th style="width:170px">Descripción</th>
<th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Repuestos <small>($)</small></th>

</tr>
`+cambiar_pdf+`
</table>

  </div></div>
  <div style="padding-bottom: 5px">
  <h6 style="margin-top:10px;margin-bottom:5px">TOTALES</h6>
  <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
  <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
<tr style="border-bottom: 1px solid gray; background-color: lightgray">
<th>Descripción</th>
<th style="border-left: 1px solid gray">Cantidad</th>
<th style="border-left: 1px solid gray">Total <small>($)</small></th>

</tr>
<tr >
<td>Chapa <small>(día)</small></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_chapa+`</td>
<td style="border-left: 1px solid gray;text-align:center">`+ars_chapa+`</td>
</tr>
<tr >
<td>Pintura <small>(paño)</small></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_pintura+`</td>
<td style="border-left: 1px solid gray;text-align:center">`+ars_pintura+`</td>
</tr>
<tr >
<td >Mecánica <small>(hora)</small></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_mecanica+`</td>
<td style="border-left: 1px solid gray;text-align:center">`+ars_mecanica+`</td>
</tr>
<tr >
<td >Varios <small>($)</small></td>
<td style="border-left: 1px solid gray;text-align:center"></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_varios+`</td>
</tr>
<tr style="border-bottom: 1px solid gray; border-top: 1px solid gray; background-color: lightgray">
<td >Total mano de obra <small>($)</small> </td>
<td></td>
<td style="text-align:center">`+total_mano+`</td>
</tr>
<tr >
<td >Repuestos <small>($)</small></td>
<td style="border-left: 1px solid gray;text-align:center"></td>
<td style="border-left: 1px solid gray;text-align:center">`+total_repuesto+`</td>
</tr>
</table>

    </div></div>   <p style="font-size: 0.65rem">  <span style="float:left">PRESUPUESTO Nº: `+n_presupuesto+`</span> <span style="float:right">TOTAL: $`+total_presupuesto+`.-

    `;

 if (franquicia != '' && franquicia != null){
   var pdf2 = `<br />FRANQUICIA: $`+franquicia+`.-</span></p>

   <br/><br/><br/>
 <p style="font-size:xx-small">Fecha `+fecha_ingreso+`</p>
 <p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

 </body>
 </html>`;
 } else if (franquicia == '' || franquicia == null) {
   var pdf2 =  `</span></p>
   <br/><br/><br/>
 <p style="font-size:xx-small">Fecha `+fecha_ingreso+`</p>
 <p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

 </body>
 </html>`;
 }

const contentpdf = pdf1 + pdf2;




const ruta_pdf_absol = String(fecha_ingreso+ '-' +dominio+ '-' +n_presupuesto);

   await pool.query('UPDATE presupuestos set ruta_pdf = ? WHERE n_presupuesto = ? AND dominio = ?', [ruta_pdf_absol, n_presupuesto, dominio]);
    const pdfcargados = await pool.query('SELECT *  FROM ordenes WHERE dominio = ?', [dominio]);
    if (pdfcargados.length==0){
      if (particular == 1){
        var nuevoregistro = {
          nombre, dominio, telefono, estado: 'Presupuestada', fecha_turno_i: date_null, fecha_turno_f: date_null, turno_particular: 1, observacion_0: observacion || null, presupuesto_0: ruta_pdf_absol
        }
      } else {
        var nuevoregistro = {
          nombre, dominio, telefono, estado: 'Presupuestada',  fecha_turno_i: date_null, fecha_turno_f: date_null, observacion_0: observacion || null, presupuesto_0: ruta_pdf_absol
        }
      }

      await pool.query('INSERT INTO ordenes set ?', [nuevoregistro]);
    } else {
     if (pdfcargados[0].presupuesto_A == null){
      await pool.query('UPDATE ordenes set presupuesto_A =?, observacion_A = ? WHERE dominio = ?', [ruta_pdf_absol, observacion || null, dominio]);
     } else if (pdfcargados[0].presupuesto_B == null){
      await pool.query('UPDATE ordenes set presupuesto_B =?, observacion_B = ? WHERE dominio = ?', [ruta_pdf_absol, observacion || null,dominio]);
     }else if (pdfcargados[0].presupuesto_C == null){
      await pool.query('UPDATE ordenes set presupuesto_C =?, observacion_C = ? WHERE dominio = ?', [ruta_pdf_absol, observacion || null,dominio]);
     }else if (pdfcargados[0].presupuesto_D == null){
      await pool.query('UPDATE ordenes set presupuesto_D =?, observacion_D = ? WHERE dominio = ?', [ruta_pdf_absol, observacion || null,dominio]);
     }else if (pdfcargados[0].presupuesto_E == null){
      await pool.query('UPDATE ordenes set presupuesto_E =?, observacion_E = ? WHERE dominio = ?', [ruta_pdf_absol, observacion || null,dominio]);
     }

    }

    pdf.create(contentpdf).toStream((err, stream) => {
      if (err) return res.end(err.stack)
  res.setHeader('Content-type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename='+ruta_pdf_absol+'.pdf')
  stream.pipe(res)



})

});



router.get('/:dominio/:ruta_pdf/presupuestos.json', isLoggedIn, async (req, res, next) =>{
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio,ruta_pdf} = req.params;
  const presupuestos = await pool.query('SELECT `n_presupuesto`, `pieza_reparar`, `chapa_reparar`, `pintura_reparar`, `mecanica_reparar`, `repuesto_reparar`, `pieza_cambiar`, `chapa_cambiar`, `pintura_cambiar`, `mecanica_cambiar`, `repuesto_cambiar`, `total_presupuesto`, `n_presupuesto` FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, ruta_pdf]);




  if (presupuestos[0].pieza_reparar == null){
    if (presupuestos[0].pieza_cambiar != null){
      var presupuestos_ok = {
        pieza_cambiar: Array(presupuestos[0].pieza_cambiar),
        chapa_cambiar: Array(presupuestos[0].chapa_cambiar),
        pintura_cambiar: Array(presupuestos[0].pintura_cambiar),
        mecanica_cambiar: Array(presupuestos[0].mecanica_cambiar),
        repuesto_cambiar: Array(presupuestos[0].repuesto_cambiar),
        total_presupuesto: presupuestos[0].total_presupuesto,
        n_presupuesto: presupuestos[0].n_presupuesto,
        ruta_pdf: ruta_pdf
      }
    }
  } else  if (presupuestos[0].pieza_cambiar == null){
    if (presupuestos[0].pieza_reparar != null){
      var presupuestos_ok = {
        pieza_reparar: Array(presupuestos[0].pieza_reparar),
        chapa_reparar: Array(presupuestos[0].chapa_reparar),
        pintura_reparar: Array(presupuestos[0].pintura_reparar),
        mecanica_reparar: Array(presupuestos[0].mecanica_reparar),
        repuesto_reparar: Array(presupuestos[0].repuesto_reparar),
        total_presupuesto: presupuestos[0].total_presupuesto,
        n_presupuesto: presupuestos[0].n_presupuesto,
        ruta_pdf: ruta_pdf

      }
    }
  } else if (presupuestos[0].pieza_cambiar == null && presupuestos[0].pieza_reparar == null){
    var presupuestos_ok = {}
  } else {
    var presupuestos_ok = {
      pieza_reparar: Array(presupuestos[0].pieza_reparar),
      chapa_reparar: Array(presupuestos[0].chapa_reparar),
      pintura_reparar: Array(presupuestos[0].pintura_reparar),
      mecanica_reparar: Array(presupuestos[0].mecanica_reparar),
      repuesto_reparar: Array(presupuestos[0].repuesto_reparar),
      pieza_cambiar: Array(presupuestos[0].pieza_cambiar),
      chapa_cambiar: Array(presupuestos[0].chapa_cambiar),
      pintura_cambiar: Array(presupuestos[0].pintura_cambiar),
      mecanica_cambiar: Array(presupuestos[0].mecanica_cambiar),
      repuesto_cambiar: Array(presupuestos[0].repuesto_cambiar),
      total_presupuesto: presupuestos[0].total_presupuesto,
      n_presupuesto: presupuestos[0].n_presupuesto,
      ruta_pdf: ruta_pdf
    }
  }

  res.send(presupuestos_ok)
});


//VER PRESUPUESTO

router.get('/pdfpresupuestomob/:dominio/:rutapdf', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { dominio, rutapdf} = req.params;
  const config = await pool.query('SELECT * FROM configuracion');
  const datos_pdf = await pool.query('SELECT * FROM datos_pdf');
const img_src = datos_pdf[0].img_pdf_64
  const presupuesto = await pool.query('SELECT *, DATE_FORMAT(fecha_ingreso, "%d/%m/%y") AS fecha_ingreso FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, rutapdf]);
var pieza_reparar = JSON.parse(presupuesto[0].pieza_reparar);
var chapa_reparar = JSON.parse(presupuesto[0].chapa_reparar);
var pintura_reparar = JSON.parse(presupuesto[0].pintura_reparar);
var repuesto_reparar = JSON.parse(presupuesto[0].repuesto_reparar);
var mecanica_reparar = JSON.parse(presupuesto[0].mecanica_reparar);
var pieza_cambiar = JSON.parse(presupuesto[0].pieza_cambiar);
var chapa_cambiar = JSON.parse(presupuesto[0].chapa_cambiar);
var pintura_cambiar = JSON.parse(presupuesto[0].pintura_cambiar);
var mecanica_cambiar = JSON.parse(presupuesto[0].mecanica_cambiar);
var repuesto_cambiar = JSON.parse(presupuesto[0].repuesto_cambiar);

  var reparar_pdf = ``;
  var cambiar_pdf = ``;
  var total_chapa = 0;
  var total_pintura = 0;
  var total_mecanica = 0;
  var total_repuesto = 0;
  var total_varios = 0;
  if (pieza_reparar!=null && pieza_reparar.length>0){
    if (typeof pieza_reparar == 'string'){
     reparar_pdf = reparar_pdf + `<tr>
     <td>`+pieza_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+chapa_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+pintura_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_reparar+`</td></tr>`
     total_chapa = total_chapa + Number(chapa_reparar);
     total_pintura = total_pintura + Number(pintura_reparar);
     total_mecanica = total_mecanica + Number(mecanica_reparar);
     total_varios = total_varios + Number(repuesto_reparar);

    } else if (pieza_reparar.length>1){
   for (i=0; i<pieza_reparar.length; i++){
     reparar_pdf = reparar_pdf + `<tr>
     <td>`+pieza_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+chapa_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+pintura_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_reparar[i]+`</td></tr>`
     total_chapa = total_chapa + Number(chapa_reparar[i]);
     total_pintura = total_pintura + Number(pintura_reparar[i]);
     total_mecanica = total_mecanica + Number(mecanica_reparar[i]);
     total_varios = total_varios + Number(repuesto_reparar[i]);
   }
}}
if (pieza_cambiar!=null && pieza_cambiar.length>0){
 if (typeof pieza_cambiar == 'string'){
   var cambiar_pdf = cambiar_pdf + `<tr>
   <td>`+pieza_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+chapa_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+pintura_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_cambiar+`</td></tr>`
   total_chapa = total_chapa + Number(chapa_cambiar);
   total_pintura = total_pintura + Number(pintura_cambiar);
   total_mecanica = total_mecanica + Number(mecanica_cambiar);
   total_repuesto = total_repuesto + Number(repuesto_cambiar);
 } else {
 for (j=0; j<pieza_cambiar.length; j++){
   var cambiar_pdf = cambiar_pdf + `<tr>
   <td>`+pieza_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+chapa_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+pintura_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_cambiar[j]+`</td></tr>`
   total_chapa = total_chapa + Number(chapa_cambiar[j]);
   total_pintura = total_pintura + Number(pintura_cambiar[j]);
   total_mecanica = total_mecanica + Number(mecanica_cambiar[j]);
   total_repuesto = total_repuesto + Number(repuesto_cambiar[j]);
 }}
}
  if (total_chapa == 0){
    total_chapa = ''
   var ars_chapa=''
  } else {
    var ars_chapa = Math.trunc(Number(total_chapa) * Number(presupuesto[0].valor_chapa));
   }

   if (total_pintura == 0){
     total_pintura=''
     var ars_pintura=''
    } else {
     var ars_pintura = Math.trunc(Number(total_pintura) * Number(config[0].pintura_pano));
   }

     if (total_mecanica == 0){
       total_mecanica=''
       var ars_mecanica=''
      } else {
       var ars_mecanica = Math.trunc(Number(total_mecanica) * Number(config[0].mecanica_hora));
     }
     if (total_repuesto == 0){
       total_repuesto=''
     }
     if (total_varios == 0){
       total_varios=''
     }
     var total_mano = Math.trunc(Number(ars_chapa)+Number(ars_pintura)+Number(ars_mecanica)+Number(total_varios));
     if (total_mano == 0){
       total_mano=''
     }

     const total_presupuesto_ars = total_mano + total_repuesto;
     const pdf = require('html-pdf');

   const pdf1 = `
   <!doctype html>

   <html>
      <head>
           <meta charset="utf-8">
        <link href='https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@5.13.1/css/all.css' rel='stylesheet'>

           <title>`+rutapdf+`</title>

         <style>
              * {
                   font-family: Arial, Helvetica, sans-serif;
               }
               html, body {
                   margin: 0;
                   padding: 0;

                 }

           </style>
       </head>
       <body>
       <div id="pageHeader" style="height:120px; margin-left: 10px;margin-right: 10px; margin-top:10px">
        <div style="border: groove;border-radius:10px; height:110px;">
          <img src="`+img_src+`" alt="`+datos_pdf[0].nombre_taller+`" height="90px" style="padding-left: 30px;padding-top:5px"/>
           <div style="padding-right: 10%;text-align:center;float: right;;margin-top:5px">
             <h3 style="margin-bottom: 1px"><b>`+datos_pdf[0].titulo+`<b></h3>
             <blockquote style="font-size:x-small;margin: 1px">Dirección: `+datos_pdf[0].direccion+`<br/>
         <i class="far fa-envelope"></i> `+datos_pdf[0].email+`</br>
         <i class="fab fa-whatsapp"></i> `+datos_pdf[0].telefono_taller+`</blockquote>
         <br />
           </div>
       </div>
     </div>

  <div style="border: groove; ;border-radius:10px; padding: 5px; margin-left: 10px;margin-right: 10px" >
               <div style="padding-bottom: 5px; padding-top: 5px">
           <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
           <br />
           <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
     <tr style="border-bottom: 1px solid gray; background-color: lightgray">
       <th>DATOS DEL CLIENTE</th>
       <th style="border-left: 1px solid gray">DATOS DEL VEHÍCULO</th>
     </tr>
     <tr >
       <td style="padding-right: 20%;">Nombre: <span style="float:right">`+presupuesto[0].nombre+`</span></td>
       <td style="border-left: 1px solid gray;padding-right: 20%;">Marca: <span style="float:right">`+presupuesto[0].marca+`</span></td>
     </tr>
     <tr>
       <td style="padding-right: 20%;">Compañía: <span style="float:right">`+presupuesto[0].compania+`</span></td>
       <td style="border-left: 1px solid gray;padding-right: 20%;">Modelo: <span style="float:right">`+presupuesto[0].modelo+`</span></td>
     </tr>
     <tr>
     <td style="padding-right: 20%;">Siniestro: <span style="float:right">`+presupuesto[0].siniestro+`</span></td>
     <td style="border-left: 1px solid gray;padding-right: 20%;">Dominio: <span style="float:right">`+presupuesto[0].dominio+`</span></td>
   </tr>
   <tr>
   <td style="padding-right: 20%;">Teléfono: <span style="float:right">`+presupuesto[0].telefono+`</span></td>
   <td style="border-left: 1px solid gray;padding-right: 20%;">Color: <span style="float:right">`+presupuesto[0].color+`</span></td>
   </tr>
   </table>

             </div></div>
               <div style="padding-bottom: 5px">
               <h6 style="margin-top:10px;margin-bottom:5px">A REPARAR</h6>
               <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
               <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
         <tr style="border-bottom: 1px solid gray; background-color: lightgray;width: 320px">
           <th style="width:170px">Descripción</th>
           <th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
           <th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
           <th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
           <th style="border-left: 1px solid gray; width: 100px">Varios <small>($)</small></th>

         </tr>
        `+reparar_pdf+`
       </table>

                 </div></div>
   <div style="padding-bottom: 5px" >
   <h6 style="margin-top:10px;margin-bottom:5px">A CAMBIAR</h6>
   <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
   <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
<tr style="border-bottom: 1px solid gray; background-color: lightgray"; width: 320px>
<th style="width:170px">Descripción</th>
<th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Repuestos <small>($)</small></th>

</tr>
`+cambiar_pdf+`
</table>

     </div></div>
     <div style="padding-bottom: 5px">
     <h6 style="margin-top:10px;margin-bottom:5px">TOTALES</h6>
     <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
     <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
 <tr style="border-bottom: 1px solid gray; background-color: lightgray">
 <th>Descripción</th>
 <th style="border-left: 1px solid gray">Cantidad</th>
 <th style="border-left: 1px solid gray">Total <small>($)</small></th>

 </tr>
 <tr >
 <td>Chapa <small>(día)</small></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_chapa+`</td>
 <td style="border-left: 1px solid gray;text-align:center">`+ars_chapa+`</td>
 </tr>
 <tr >
 <td>Pintura <small>(paño)</small></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_pintura+`</td>
 <td style="border-left: 1px solid gray;text-align:center">`+ars_pintura+`</td>
 </tr>
 <tr >
 <td >Mecánica <small>(hora)</small></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_mecanica+`</td>
 <td style="border-left: 1px solid gray;text-align:center">`+ars_mecanica+`</td>
 </tr>
 <tr >
 <td >Varios <small>($)</small></td>
 <td style="border-left: 1px solid gray;text-align:center"></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_varios+`</td>
 </tr>
 <tr style="border-bottom: 1px solid gray; border-top: 1px solid gray; background-color: lightgray">
 <td >Total mano de obra <small>($)</small> </td>
 <td></td>
 <td style="text-align:center">`+total_mano+`</td>
</tr>
 <tr >
 <td >Repuestos <small>($)</small></td>
 <td style="border-left: 1px solid gray;text-align:center"></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_repuesto+`</td>
 </tr>
 </table>

       </div></div>   <p style="font-size: 0.65rem">  <span style="float:left">PRESUPUESTO Nº: `+presupuesto[0].n_presupuesto+`</span> <span style="float:right">TOTAL: $`+total_presupuesto_ars+`.-

   `;

if (presupuesto[0].franquicia != '' && presupuesto[0].franquicia != null){
  var pdf2 = `<br />FRANQUICIA: $`+presupuesto[0].franquicia+`.-</span></p>

  <br/><br/><br/>
<p style="font-size:xx-small">Fecha `+presupuesto[0].fecha_ingreso+`</p>
<p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

</body>
</html>`;
} else if (presupuesto[0].franquicia == '' || presupuesto[0].franquicia == null) {
  var pdf2 =  `</span></p>
  <br/><br/><br/>
<p style="font-size:xx-small">Fecha `+presupuesto[0].fecha_ingreso+`</p>
<p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

</body>
</html>`;
}

const contentpdf = pdf1 + pdf2;
pdf.create(contentpdf).toStream((err, stream) => {
  if (err) return res.end(err.stack)
res.setHeader('Content-type', 'application/pdf')
res.setHeader('Content-Disposition', 'attachment; filename='+rutapdf+'.pdf')

stream.pipe(res)

})


});

router.get('/pdfpresupuesto/:dominio/:rutapdf', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
  const pool = require('../database_'+db_name)
  const { dominio, rutapdf} = req.params;
  const config = await pool.query('SELECT * FROM configuracion');
  const datos_pdf = await pool.query('SELECT * FROM datos_pdf');
const img_src = datos_pdf[0].img_pdf_64

  const presupuesto = await pool.query('SELECT *, DATE_FORMAT(fecha_ingreso, "%d/%m/%y") AS fecha_ingreso FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, rutapdf]);

var pieza_reparar = JSON.parse(presupuesto[0].pieza_reparar);
var chapa_reparar = JSON.parse(presupuesto[0].chapa_reparar);
var pintura_reparar = JSON.parse(presupuesto[0].pintura_reparar);
var repuesto_reparar = JSON.parse(presupuesto[0].repuesto_reparar);
var mecanica_reparar = JSON.parse(presupuesto[0].mecanica_reparar);
var pieza_cambiar = JSON.parse(presupuesto[0].pieza_cambiar);
var chapa_cambiar = JSON.parse(presupuesto[0].chapa_cambiar);
var pintura_cambiar = JSON.parse(presupuesto[0].pintura_cambiar);
var mecanica_cambiar = JSON.parse(presupuesto[0].mecanica_cambiar);
var repuesto_cambiar = JSON.parse(presupuesto[0].repuesto_cambiar);

  var reparar_pdf = ``;
  var cambiar_pdf = ``;
  var total_chapa = 0;
  var total_pintura = 0;
  var total_mecanica = 0;
  var total_repuesto = 0;
  var total_varios = 0;
  if (pieza_reparar!=null && pieza_reparar.length>0){
    if (typeof pieza_reparar == 'string'){
     reparar_pdf = reparar_pdf + `<tr>
     <td>`+pieza_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+chapa_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+pintura_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_reparar+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_reparar+`</td></tr>`
     total_chapa = total_chapa + Number(chapa_reparar);
     total_pintura = total_pintura + Number(pintura_reparar);
     total_mecanica = total_mecanica + Number(mecanica_reparar);
     total_varios = total_varios + Number(repuesto_reparar);

    } else if (pieza_reparar.length>1){
   for (i=0; i<pieza_reparar.length; i++){
     reparar_pdf = reparar_pdf + `<tr>
     <td>`+pieza_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+chapa_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+pintura_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_reparar[i]+`</td>
     <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_reparar[i]+`</td></tr>`
     total_chapa = total_chapa + Number(chapa_reparar[i]);
     total_pintura = total_pintura + Number(pintura_reparar[i]);
     total_mecanica = total_mecanica + Number(mecanica_reparar[i]);
     total_varios = total_varios + Number(repuesto_reparar[i]);
   }
}}
if (pieza_cambiar!=null && pieza_cambiar.length>0){
 if (typeof pieza_cambiar == 'string'){
   var cambiar_pdf = cambiar_pdf + `<tr>
   <td>`+pieza_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+chapa_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+pintura_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_cambiar+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_cambiar+`</td></tr>`
   total_chapa = total_chapa + Number(chapa_cambiar);
   total_pintura = total_pintura + Number(pintura_cambiar);
   total_mecanica = total_mecanica + Number(mecanica_cambiar);
   total_repuesto = total_repuesto + Number(repuesto_cambiar);
 } else {
 for (j=0; j<pieza_cambiar.length; j++){
   var cambiar_pdf = cambiar_pdf + `<tr>
   <td>`+pieza_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+chapa_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+pintura_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+mecanica_cambiar[j]+`</td>
   <td style='border-left: 1px solid gray;text-align:center'>`+repuesto_cambiar[j]+`</td></tr>`
   total_chapa = total_chapa + Number(chapa_cambiar[j]);
   total_pintura = total_pintura + Number(pintura_cambiar[j]);
   total_mecanica = total_mecanica + Number(mecanica_cambiar[j]);
   total_repuesto = total_repuesto + Number(repuesto_cambiar[j]);
 }}
}
  if (total_chapa == 0){
    total_chapa = ''
   var ars_chapa=''
  } else {
    var ars_chapa = Math.trunc(Number(total_chapa) * Number(presupuesto[0].valor_chapa));
   }

   if (total_pintura == 0){
     total_pintura=''
     var ars_pintura=''
    } else {
     var ars_pintura = Math.trunc(Number(total_pintura) * Number(presupuesto[0].valor_pintura));
   }

     if (total_mecanica == 0){
       total_mecanica=''
       var ars_mecanica=''
      } else {
       var ars_mecanica = Math.trunc(Number(total_mecanica) * Number(presupuesto[0].valor_mecanica));
     }
     if (total_repuesto == 0){
       total_repuesto=''
     }
     if (total_varios == 0){
       total_varios=''
     }
     var total_mano = Math.trunc(Number(ars_chapa)+Number(ars_pintura)+Number(ars_mecanica)+Number(total_varios));
     if (total_mano == 0){
       total_mano=''
     }

     const total_presupuesto_ars = total_mano + total_repuesto;
const pdf = require('html-pdf');

   const pdf1 = `
   <!doctype html>

   <html>
      <head>
           <meta charset="utf-8">
        <link href='https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@5.13.1/css/all.css' rel='stylesheet'>

           <title>`+rutapdf+`</title>

         <style>
              * {
                   font-family: Arial, Helvetica, sans-serif;
               }
               html, body {
                   margin: 0;
                   padding: 0;

                 }


           </style>
       </head>
       <body>
       <div id="pageHeader" style="height:120px; margin-left: 10px;margin-right: 10px; margin-top:10px">
        <div style="border: groove;border-radius:10px; height:110px;">
       <img src="`+img_src+`" alt="`+datos_pdf[0].nombre_taller+`" height="90px" style="padding-left: 30px;padding-top:5px"/>
           <div style="padding-right: 10%;text-align:center;float: right;;margin-top:5px">
             <h3 style="margin-bottom: 1px"><b>`+datos_pdf[0].titulo+`<b></h3>
             <blockquote style="font-size:x-small;margin: 1px">Dirección: `+datos_pdf[0].direccion+`<br/>
         <i class="far fa-envelope"></i> `+datos_pdf[0].email+`</br>
         <i class="fab fa-whatsapp"></i> `+datos_pdf[0].telefono_taller+`</blockquote>
         <br />
           </div>
       </div>
     </div>

  <div style="border: groove; ;border-radius:10px; padding: 5px; margin-left: 10px;margin-right: 10px" >
               <div style="padding-bottom: 5px; padding-top: 5px">
           <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
           <br />
           <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
     <tr style="border-bottom: 1px solid gray; background-color: lightgray">
       <th>DATOS DEL CLIENTE</th>
       <th style="border-left: 1px solid gray">DATOS DEL VEHÍCULO</th>
     </tr>
     <tr >
       <td style="padding-right: 20%;">Nombre: <span style="float:right">`+presupuesto[0].nombre+`</span></td>
       <td style="border-left: 1px solid gray;padding-right: 20%;">Marca: <span style="float:right">`+presupuesto[0].marca+`</span></td>
     </tr>
     <tr>
       <td style="padding-right: 20%;">Compañía: <span style="float:right">`+presupuesto[0].compania+`</span></td>
       <td style="border-left: 1px solid gray;padding-right: 20%;">Modelo: <span style="float:right">`+presupuesto[0].modelo+`</span></td>
     </tr>
     <tr>
     <td style="padding-right: 20%;">Siniestro: <span style="float:right">`+presupuesto[0].siniestro+`</span></td>
     <td style="border-left: 1px solid gray;padding-right: 20%;">Dominio: <span style="float:right">`+presupuesto[0].dominio+`</span></td>
   </tr>
   <tr>
   <td style="padding-right: 20%;">Teléfono: <span style="float:right">`+presupuesto[0].telefono+`</span></td>
   <td style="border-left: 1px solid gray;padding-right: 20%;">Color: <span style="float:right">`+presupuesto[0].color+`</span></td>
   </tr>
   </table>

             </div></div>
               <div style="padding-bottom: 5px">
               <h6 style="margin-top:10px;margin-bottom:5px">A REPARAR</h6>
               <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
               <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
         <tr style="border-bottom: 1px solid gray; background-color: lightgray;width: 320px">
           <th style="width:170px">Descripción</th>
           <th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
           <th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
           <th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
           <th style="border-left: 1px solid gray; width: 100px">Varios <small>($)</small></th>

         </tr>
        `+reparar_pdf+`
       </table>

                 </div></div>
   <div style="padding-bottom: 5px" >
   <h6 style="margin-top:10px;margin-bottom:5px">A CAMBIAR</h6>
   <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
   <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
<tr style="border-bottom: 1px solid gray; background-color: lightgray"; width: 320px>
<th style="width:170px">Descripción</th>
<th style="border-left: 1px solid gray; width: 100px">Chapa <small>(día)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Pintura <small>(paño)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Mecánica <small>(hora)</small></th>
<th style="border-left: 1px solid gray; width: 100px">Repuestos <small>($)</small></th>

</tr>
`+cambiar_pdf+`
</table>

     </div></div>
     <div style="padding-bottom: 5px">
     <h6 style="margin-top:10px;margin-bottom:5px">TOTALES</h6>
     <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
     <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
 <tr style="border-bottom: 1px solid gray; background-color: lightgray">
 <th >Descripción</th>
 <th style="border-left: 1px solid gray">Cantidad</th>
 <th style="border-left: 1px solid gray">Total <small>($)</small></th>

 </tr>
 <tr >
 <td>Chapa <small>(día)</small></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_chapa+`</td>
 <td style="border-left: 1px solid gray;text-align:center">`+ars_chapa+`</td>
 </tr>
 <tr >
 <td>Pintura <small>(paño)</small></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_pintura+`</td>
 <td style="border-left: 1px solid gray;text-align:center">`+ars_pintura+`</td>
 </tr>
 <tr >
 <td >Mecánica <small>(hora)</small></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_mecanica+`</td>
 <td style="border-left: 1px solid gray;text-align:center">`+ars_mecanica+`</td>
 </tr>
 <tr >
 <td >Varios <small>($)</small></td>
 <td style="border-left: 1px solid gray;text-align:center"></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_varios+`</td>
 </tr>
 <tr style="border-bottom: 1px solid gray; border-top: 1px solid gray; background-color: lightgray">
 <td >Total mano de obra <small>($)</small> </td>
 <td></td>
 <td style="text-align:center">`+total_mano+`</td>
</tr>
 <tr >
 <td >Repuestos <small>($)</small></td>
 <td style="border-left: 1px solid gray;text-align:center"></td>
 <td style="border-left: 1px solid gray;text-align:center">`+total_repuesto+`</td>
 </tr>
 </table>

       </div></div>   <p style="font-size: 0.65rem">  <span style="float:left">PRESUPUESTO Nº: `+presupuesto[0].n_presupuesto+`</span> <span style="float:right">TOTAL: $`+total_presupuesto_ars+`.-

   `;

if (presupuesto[0].franquicia != '' && presupuesto[0].franquicia != null){
  var pdf2 = `<br />FRANQUICIA: $`+presupuesto[0].franquicia+`.-</span></p>

  <br/>
<p style="font-size:xx-small">Fecha `+presupuesto[0].fecha_ingreso+`</p>
<p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

</body>
</html>`;
} else if (presupuesto[0].franquicia == '' || presupuesto[0].franquicia == null) {
  var pdf2 =  `</span></p>
  <br/>
<p style="font-size:xx-small">Fecha `+presupuesto[0].fecha_ingreso+`</p>
<p style="font-size:xx-small">`+datos_pdf[0].piedepagina+`</p>

</body>
</html>`;
}

const contentpdf = pdf1 + pdf2;
pdf.create(contentpdf).toStream((err, stream) => {
  if (err) return res.end(err.stack)
res.setHeader('Content-type', 'application/pdf')
stream.pipe(res)

})


});



router.post('/enviarmensaje', isLoggedIn,async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const datos_pdf = await pool.query('SELECT * FROM datos_pdf');

  const { nombre_cliente, dominio_cliente, telefono_cliente, turno_cliente} = req.body;
  const link_mensaje = 'https://wa.me/'+telefono_cliente+'?text=Hola%20'+nombre_cliente+'%20te%20recordamos%20tu%20turno%20en%20'+datos_pdf[0].nombre_taller+'%20el%20día%20'+turno_cliente+'.%20Saludos!'
console.log(link_mensaje)

   req.flash('success', 'Mensaje enviado correctamente');
   res.redirect(''+link_mensaje+'')
   
  }

);

//TURNOS

router.post('/nuevoturno', isLoggedIn,async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { fecha_nuevoturno_i, fecha_nuevoturno_f, nuevoturno_dominio } = req.body;
  console.log(fecha_nuevoturno_i)
  const boolturno = 1;
  const estado = "Turno otorgado"

  const nuevafechaturno_i = new Date(fecha_nuevoturno_i).toISOString().slice(0, 19).replace('T', ' ')
  if (fecha_nuevoturno_f != '' && fecha_nuevoturno_f != null && fecha_nuevoturno_f != undefined){
    const nuevafechaturno_f = new Date(fecha_nuevoturno_f).toISOString().slice(0, 19).replace('T', ' ')
    await pool.query('UPDATE presupuestos set fecha_turno_i = ?, fecha_turno_f = ?, turno = ?, estado = ? WHERE dominio = ? AND numero_pres = ?', [nuevafechaturno_i, nuevafechaturno_f, boolturno, estado, nuevoturno_dominio, 1]);
    await pool.query('UPDATE ordenes set fecha_turno_i = ?, fecha_turno_f = ?, estado = ? WHERE dominio = ?', [nuevafechaturno_i, nuevafechaturno_f, estado, nuevoturno_dominio]);
  } else {
    await pool.query('UPDATE presupuestos set fecha_turno_i = ?, fecha_turno_f = ?, turno = ?, estado = ? WHERE dominio = ? AND numero_pres = ?', [nuevafechaturno_i, nuevafechaturno_i, boolturno, estado, nuevoturno_dominio, 1]);
    await pool.query('UPDATE ordenes set fecha_turno_i = ?, fecha_turno_f = ?, estado = ? WHERE dominio = ?', [nuevafechaturno_i, nuevafechaturno_i, estado, nuevoturno_dominio]);
  }



   req.flash('success', 'Turno guardado correctamente');
   res.redirect('/ordenes')
   
  }

);

router.post('/eliminarturno', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { eliminarturno_dominio } = req.body;
  const boolturno = 0;
  await pool.query('UPDATE presupuestos set fecha_turno_i = ? , fecha_turno_f =?, estado = ?, turno = ? WHERE dominio = ? AND numero_pres = ?', ['0000-00-00', '0000-00-00', "Presupuestada", boolturno, eliminarturno_dominio, 1]);
  await pool.query('UPDATE ordenes set fecha_turno_i = ?, fecha_turno_f = ?, estado = ? WHERE dominio = ?', ['0000-00-00', '0000-00-00',"Presupuestada", eliminarturno_dominio]);
   req.flash('success', 'Turno eliminado correctamente');
   res.redirect('/ordenes')
  }

);

router.post('/eliminarturno/:dominio', async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { dominio} = req.params;
  const data = await pool.query('SELECT sobreturno FROM ordenes WHERE dominio = ?', [dominio]);
  if (data[0].sobreturno == 1){
    await pool.query('DELETE FROM ordenes WHERE dominio = ?', [dominio]);
  } else {
  const boolturno = 0;
  await pool.query('UPDATE presupuestos set fecha_turno_i = ? , estado = ?, completa = ?, turno = ? WHERE dominio = ? AND numero_pres = ?', ["0000-00-00", "0000-00-00","Presupuestada", boolturno, eliminarturno_dominio, 1]);
  await pool.query('UPDATE ordenes set fecha_turno_i = ?, fecha_turno_f  = ? AND estado = ? WHERE dominio = ?', ["0000-00-00", "0000-00-00","Presupuestada", eliminarturno_dominio]);

  }
  const completa = await pool.query('SELECT * FROM ordenes_completas WHERE dominio = ?', [dominio]);
  if (completa != null){
    await pool.query('DELETE FROM ordenes_completas WHERE dominio = ?', [dominio]);
  }
   req.flash('success', 'Turno eliminado correctamente');
   if (req.headers.referer.split('/')[3] == 'modificarturno'){
    res.redirect('/calendario')
  } else if (req.headers.referer.split('/')[3] == 'modificarturnomob'){
    res.redirect('/calendariomob')
  } else {
    res.redirect('/ordenes')
  }
  }

);

// FACTURACION
router.post('/facturacion',isLoggedIn, async (req, res) => {
      const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
var dominio_factura = req.body.facturacion_dominio;
var facturacion = req.body.facturado || 0;
var pagado = req.body.pagado || 0
var facturacion_fecha_form = req.body.facturacion_fecha
var facturacion_fecha = facturacion_fecha_form.split("/").reverse().join("/");
if (facturacion_fecha == '' || facturacion_fecha == null){
  var facturacion_fecha= new Date().toISOString().slice(0, 19).replace('T', ' ')
}

//

if (facturacion == 'on' || facturacion == 1){

  if (pagado == 'on' || pagado == 1){
    await pool.query('UPDATE ordenes set factura = ? , factura_fecha = ?, pagado = ?, vencido = ? WHERE dominio = ?', [1, facturacion_fecha, 1, 0, dominio_factura]);

    await pool.query('UPDATE presupuestos set factura = ? , factura_fecha = ?, pagado = ?, vencido = ? WHERE dominio = ?', [1, facturacion_fecha, 1, 0, dominio_factura]);
  }
  else if (pagado == 'off' || pagado == 0){
    await pool.query('UPDATE ordenes set factura = ? , factura_fecha = ?, pagado = ? WHERE dominio = ?', [1, facturacion_fecha, 0, dominio_factura]);

    await pool.query('UPDATE presupuestos set factura = ? , factura_fecha = ?, pagado = ? WHERE dominio = ?', [1, facturacion_fecha, 0, dominio_factura])
  }
  

}  else if (facturacion == 'off' || facturacion == 0){
  if (pagado == 'on' || pagado == 1){
    await pool.query('UPDATE ordenes set factura = ? , factura_fecha = ?, pagado = ?, vencido = ? WHERE dominio = ?', [0, '0000-00-00', 1, 0, dominio_factura]);

    await pool.query('UPDATE presupuestos set factura = ? , factura_fecha = ?, pagado = ?, vencido = ? WHERE dominio = ?', [0, '0000-00-00', 1, 0, dominio_factura]);
  }
  else if (pagado == 'off' || pagado == 0){
    await pool.query('UPDATE ordenes set factura = ? , factura_fecha = ?, pagado = ?, vencido = ? WHERE dominio = ?', [0, '0000-00-00', 0, 0, dominio_factura]);

    await pool.query('UPDATE presupuestos set factura = ? , factura_fecha = ?, pagado = ?, vencido = ? WHERE dominio = ?', [0, '0000-00-00', 0, 0, dominio_factura])
  }
}

   req.flash('success', 'Orden actualizada');
   res.redirect('/ordenes')
  }

);

//ELIMINAR REGISTRO
router.post('/eliminarorden', async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const fsp = require('fs').promises
  const { eliminarorden_dominio } = req.body;
const directory = 'src/public/pdf/ordenes/';
  const ordenescargadas = await pool.query('SELECT orden_0, orden_A, orden_B, orden_C, orden_D, orden_E FROM ordenes WHERE dominio = ?', [eliminarorden_dominio]);
  if (ordenescargadas != ''){
var files = [
  ordenescargadas[0].orden_0 || null,
  ordenescargadas[0].orden_A  || null,
  ordenescargadas[0].orden_B  || null,
  ordenescargadas[0].orden_C  || null,
  ordenescargadas[0].orden_D  || null,
  ordenescargadas[0].orden_E  || null,
]

Promise.all(files.map(file => fsp.unlink('src/public/pdf/ordenes/'+file)))
  .then(() => {
  })
  .catch(err => {
  })
  }
  await pool.query('DELETE FROM presupuestos WHERE dominio = ?', [eliminarorden_dominio]);
  await pool.query('DELETE FROM ordenes WHERE dominio = ?', [eliminarorden_dominio]);

   req.flash('success', 'Orden eliminada correctamente');
   res.redirect('/ordenes')
  }

);

router.get('/eliminarordentrabajo/:dominio/:ordentrabajo/:pdforden', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio, ordentrabajo, pdforden} = req.params;
  const orden = 'UPDATE ordenes set '+ordentrabajo+' = NULL WHERE dominio = "'+dominio+'"';
  await pool.query(orden);
  try {
    fs.unlinkSync('src/public/pdf/ordenes/'+pdforden)
  } catch(err) {
  }
  res.redirect('back')
  }

);

router.get('/eliminarpresupuestomob/:dominio/:presupuesto/:pdfpresupuesto',isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio, presupuesto, pdfpresupuesto} = req.params;
 await pool.query('UPDATE ordenes set '+presupuesto+' = NULL WHERE dominio = ?', [dominio]);
 const info =  await pool.query('SELECT * FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, pdfpresupuesto]);

 if (info[0].numero_pres != 1){
  await pool.query('DELETE FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, pdfpresupuesto]);
 } else {

 await pool.query('UPDATE presupuestos SET ruta_pdf = null, pieza_reparar = null, chapa_reparar = null, pintura_reparar = null, mecanica_reparar = null, repuesto_reparar = null, pieza_cambiar = null, chapa_cambiar = null, pintura_cambiar = null, mecanica_cambiar = null, repuesto_cambiar = null, total_presupuesto = null, franquicia = null WHERE dominio = ? AND ruta_pdf = ?', [dominio, pdfpresupuesto]);
 }
  res.redirect('/detalleregistro/'+dominio)
  }
);


router.get('/eliminarpresupuesto/:dominio/:presupuesto/:pdfpresupuesto',isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio, presupuesto, pdfpresupuesto} = req.params;
 await pool.query('UPDATE ordenes set '+presupuesto+' = NULL WHERE dominio = ?', [dominio]);
 const info =  await pool.query('SELECT * FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, pdfpresupuesto]);

 if (info[0].numero_pres != 1){
  await pool.query('DELETE FROM presupuestos WHERE dominio = ? AND ruta_pdf = ?', [dominio, pdfpresupuesto]);
 } else {

 await pool.query('UPDATE presupuestos SET ruta_pdf = null, pieza_reparar = null, chapa_reparar = null, pintura_reparar = null, mecanica_reparar = null, repuesto_reparar = null, pieza_cambiar = null, chapa_cambiar = null, pintura_cambiar = null, mecanica_cambiar = null, repuesto_cambiar = null, total_presupuesto = null, franquicia = null WHERE dominio = ? AND ruta_pdf = ?', [dominio, pdfpresupuesto]);
 }
  res.redirect('/ordenes')
  }
);

async function nuevaorden(req,res){
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const ordentrabajo = req.file.filename

  const {ordentrabajo_dominio } = req.body;
  const ordenescargadas = await pool.query('SELECT * FROM ordenes WHERE dominio = ?', [ordentrabajo_dominio]);
 if (ordenescargadas[0].orden_0 == null){
  await pool.query('UPDATE ordenes set orden_0 =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 } else if (ordenescargadas[0].orden_A == null){
  await pool.query('UPDATE ordenes set orden_A =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }else if (ordenescargadas[0].orden_B == null){
  await pool.query('UPDATE ordenes set orden_B =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }else if (ordenescargadas[0].orden_C == null){
  await pool.query('UPDATE ordenes set orden_C =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }else if (ordenescargadas[0].orden_D == null){
  await pool.query('UPDATE ordenes set orden_D =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
}else if (ordenescargadas[0].orden_E == null){
  await pool.query('UPDATE ordenes set orden_E =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }
 req.flash('success', 'Orden cargada correctamente')
 res.redirect('/ordenes')

}


router.post('/nuevaorden',[upload.single('ordentrabajo'), nuevaorden], async (req, res,next) => {
next(req.body);
}
);

async function nuevaordenturno(req,res){
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const ordentrabajo = req.file.filename
  const ordentrabajo_dominio = req.params.dominio;
  const ordenescargadas = await pool.query('SELECT * FROM ordenes WHERE dominio = ?', [ordentrabajo_dominio]);
 if (ordenescargadas[0].orden_0 == null){
  await pool.query('UPDATE ordenes set orden_0 =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 } else if (ordenescargadas[0].orden_A == null){
  await pool.query('UPDATE ordenes set orden_A =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }else if (ordenescargadas[0].orden_B == null){
  await pool.query('UPDATE ordenes set orden_B =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }else if (ordenescargadas[0].orden_C == null){
  await pool.query('UPDATE ordenes set orden_C =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }else if (ordenescargadas[0].orden_D == null){
  await pool.query('UPDATE ordenes set orden_D =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
}else if (ordenescargadas[0].orden_E == null){
  await pool.query('UPDATE ordenes set orden_E =? WHERE dominio = ?', [ordentrabajo, ordentrabajo_dominio]);
 }
 res.redirect('/modificarturno/'+ordentrabajo_dominio)

}


router.post('/nuevaordenturno/:dominio',[upload.single('ordentrabajo'), nuevaordenturno], async (req, res,next) => {
next(req.body, req.params);
}
);




/*CALENDARIO*/

router.get('/feriados.json', isLoggedIn, async (req, res, next) =>{

const poolmain = require('../database')
    const feriados = await poolmain.query('SELECT * FROM feriados');
    var feriados_db = []

    for (i=0; i<feriados.length; i++){
        var feriado = {
          title: feriados[i].motivo,
          start: feriados[i].fecha,
          allDay: true,
          display: 'background',
          backgroundColor: 'red'

        }

        feriados_db.push(feriado)
    }
    res.json(feriados_db)
});

router.get('/ordenescompletas.json', isLoggedIn, async (req, res, next) =>{
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const turnoscompletos = await pool.query('SELECT * FROM ordenes_completas');
  var turnoscompletos_db = []
  if (turnoscompletos.length>=1){
  for (i=0; i<turnoscompletos.length; i++){
    const fecha_T = (String(turnoscompletos[i].fecha_turno_f.toISOString())).split('T')
    const dia = fecha_T[0].split('-')
    const dia_act = String(Number(String((String(turnoscompletos[i].fecha_turno_f.toISOString()).split('-'))[2]).split('T')[0])+1).padStart(2,'0');

    dia[2] = dia_act;
    const fecha_fin_act = String(dia[0] + '-' + dia[1] + '-' + dia[2] + 'T' + fecha_T[1])
      var turno_nuevo = {
        title: turnoscompletos[i].nombre + ' | ' + turnoscompletos[i].dominio,
        start: turnoscompletos[i].fecha_turno_i,
        end: fecha_fin_act,
        allDay: true,
        color: '#5cb85c',
        textColor: 'black',
        extendedProps: {
          'particular': turnoscompletos[i].turno_particular,
          'sobreturno': turnoscompletos[i].sobreturno,
          'dominio': turnoscompletos[i].dominio,
          'estado': turnoscompletos[i].estado,
          'observacion': turnoscompletos[i].obs_particular,
          'fecha_fin': turnoscompletos[i].fecha_turno_f
        }

      }
      turnoscompletos_db.push(turno_nuevo)



          if (turnoscompletos[i].presupuesto_0 !=null){
            turno_nuevo['presupuesto_0'] = turnoscompletos[i].presupuesto_0;
            turno_nuevo['observacion_0'] = turnoscompletos[i].observacion_0;
          }
          if (turnoscompletos[i].presupuesto_A !=null){
            turno_nuevo['presupuesto_A'] = turnoscompletos[i].presupuesto_A;
            turno_nuevo['observacion_A'] = turnoscompletos[i].observacion_A;
          }
          if (turnoscompletos[i].presupuesto_B !=null){
            turno_nuevo['presupuesto_B'] = turnoscompletos[i].presupuesto_B;
            turno_nuevo['observacion_B'] = turnoscompletos[i].observacion_B;

          }
          if (turnoscompletos[i].presupuesto_C !=null){
            turno_nuevo['presupuesto_C'] = turnoscompletos[i].presupuesto_C;
            turno_nuevo['observacion_C'] = turnoscompletos[i].observacion_C;

          }
          if (turnoscompletos[i].presupuesto_D !=null){
            turno_nuevo['presupuesto_D'] = turnoscompletos[i].presupuesto_D;
            turno_nuevo['observacion_D'] = turnoscompletos[i].observacion_D;

          }
          if (turnoscompletos[i].presupuesto_E !=null){
            turno_nuevo['presupuesto_E'] = turnoscompletos[i].presupuesto_E;
            turno_nuevo['observacion_E'] = turnoscompletos[i].observacion_E;

          }
          if (turnoscompletos[i].orden_0 !=null){
            turno_nuevo['orden_0'] = turnoscompletos[i].orden_0
          }
          if (turnoscompletos[i].orden_A !=null){
            turno_nuevo['orden_A'] = turnoscompletos[i].orden_A
          }
          if (turnoscompletos[i].orden_B !=null){
            turno_nuevo['orden_B'] = turnoscompletos[i].orden_B
          }
          if (turnoscompletos[i].orden_C !=null){
            turno_nuevo['orden_C'] = turnoscompletos[i].orden_C
          }
          if (turnoscompletos[i].orden_D !=null){
            turno_nuevo['orden_D'] = turnoscompletos[i].orden_D
          }
          if (turnoscompletos[i].orden_E !=null){
            turno_nuevo['orden_E'] = turnoscompletos[i].orden_E
          }
  }
  for (j=0; j<turnoscompletos_db.length; j++){

  if (turnoscompletos_db[j].extendedProps.particular == 1){
    turnoscompletos_db[j].borderColor = '#5C1BA8';
    turnoscompletos_db[j].textColor = '#5C1BA8';
  }
  if (turnoscompletos_db[j].extendedProps.sobreturno == 1){
    turnoscompletos_db[j].borderColor = 'saddlebrown';
    turnoscompletos_db[j].textColor = 'saddlebrown';
  }
}
  }
  res.json(turnoscompletos_db);

});

router.get('/calendario.json', isLoggedIn, async (req, res, next) =>{
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
    const turnos = await pool.query('SELECT * FROM ordenes');
    var turnos_db = []
    if (turnos.length>=1){
    for (i=0; i<turnos.length; i++){
      if (turnos[i].fecha_turno_f == '0000-00-00') {
        continue
      } else {
    const fecha_T = (String(turnos[i].fecha_turno_f.toISOString())).split('T')
      const dia = fecha_T[0].split('-')
      const dia_act = String(Number(String((String(turnos[i].fecha_turno_f.toISOString()).split('-'))[2]).split('T')[0])+1).padStart(2,'0');

      dia[2] = dia_act;
      var fecha_fin_act = String(dia[0] + '-' + dia[1] + '-' + dia[2] + 'T' + fecha_T[1])
      }
      if (turnos[i].estado == "Presupuestada"){
        continue
    } else if (turnos[i].estado == "Finalizada"){
          var turno_nuevo = {
          title: turnos[i].nombre + ' | ' + turnos[i].dominio,
          start: turnos[i].fecha_turno_i,
          end: fecha_fin_act,
          allDay:true,
          color: '#28a745',
          textColor: 'black',
          extendedProps: {
            'particular': turnos[i].turno_particular,
            'sobreturno': turnos[i].sobreturno,
            'dominio': turnos[i].dominio,
            'estado': turnos[i].estado,
            'observacion': turnos[i].obs_particular,
            'fecha_fin': turnos[i].fecha_turno_f,
            'fecha_inicio': turnos[i].fecha_turno_i
          }

        }
        turnos_db.push(turno_nuevo)
    }  else if (turnos[i].fecha_turno_i == "0000-00-00"){
      continue
      } else if (turnos[i].estado == "Turno otorgado"){
        var turno_nuevo = {
          title: turnos[i].nombre + ' | ' + turnos[i].dominio,
          start: turnos[i].fecha_turno_i,
          end: fecha_fin_act,
          allDay:true,
          color: '#f0ad4e',
          textColor: 'black',
          extendedProps: {
            'particular': turnos[i].turno_particular,
            'sobreturno': turnos[i].sobreturno,
            'dominio': turnos[i].dominio,
            'estado': turnos[i].estado,
            'observacion': turnos[i].obs_particular,
            'fecha_fin': turnos[i].fecha_turno_f,
            'fecha_inicio': turnos[i].fecha_turno_i
          }

        }
        turnos_db.push(turno_nuevo)

        } else if (turnos[i].estado == "En reparación"){
            var turno_nuevo = {
                title: turnos[i].nombre + ' | ' + turnos[i].dominio,
                start: turnos[i].fecha_turno_i,
                end: fecha_fin_act,
                allDay:true,
                color: '#0275d8',
                textColor: 'black',
                extendedProps: {
                  'particular': turnos[i].turno_particular,
                  'sobreturno': turnos[i].sobreturno,
                  'dominio': turnos[i].dominio,
                  'estado': turnos[i].estado,
                  'observacion': turnos[i].obs_particular,
                  'fecha_fin': turnos[i].fecha_turno_f,
                              'fecha_inicio': turnos[i].fecha_turno_i


                }
              }
              turnos_db.push(turno_nuevo)

            } else if (turnos[i].estado == "Cancelada"){
                var turno_nuevo = {
                    title: turnos[i].nombre + ' | ' + turnos[i].dominio,
                    start: turnos[i].fecha_turno_i,
                    end: fecha_fin_act,
                    allDay:true,
                    color: '#d9534f',
                    textColor: 'black',
                    extendedProps: {
                      'particular': turnos[i].turno_particular,
                      'sobreturno': turnos[i].sobreturno,
                      'dominio': turnos[i].dominio,
                      'estado': turnos[i].estado,
                      'observacion': turnos[i].obs_particular,
                      'fecha_fin': turnos[i].fecha_turno_f,
                                  'fecha_inicio': turnos[i].fecha_turno_i


                    }
                  }
                  turnos_db.push(turno_nuevo)

            }
            if (turnos[i].fecha_turno_f ==null){
              turno_nuevo['end'] = turnos[i].fecha_turno_i;
            }
            if (turnos[i].presupuesto_0 !=null){
              turno_nuevo['presupuesto_0'] = turnos[i].presupuesto_0;
              turno_nuevo['observacion_0'] = turnos[i].observacion_0;
            }
            if (turnos[i].presupuesto_A !=null){
              turno_nuevo['presupuesto_A'] = turnos[i].presupuesto_A;
              turno_nuevo['observacion_A'] = turnos[i].observacion_A;
            }
            if (turnos[i].presupuesto_B !=null){
              turno_nuevo['presupuesto_B'] = turnos[i].presupuesto_B;
              turno_nuevo['observacion_B'] = turnos[i].observacion_B;

            }
            if (turnos[i].presupuesto_C !=null){
              turno_nuevo['presupuesto_C'] = turnos[i].presupuesto_C;
              turno_nuevo['observacion_C'] = turnos[i].observacion_C;

            }
            if (turnos[i].presupuesto_D !=null){
              turno_nuevo['presupuesto_D'] = turnos[i].presupuesto_D;
              turno_nuevo['observacion_D'] = turnos[i].observacion_D;

            }
            if (turnos[i].presupuesto_E !=null){
              turno_nuevo['presupuesto_E'] = turnos[i].presupuesto_E;
              turno_nuevo['observacion_E'] = turnos[i].observacion_E;

            }
            if (turnos[i].orden_0 !=null){
              turno_nuevo['orden_0'] = turnos[i].orden_0
            }
            if (turnos[i].orden_A !=null){
              turno_nuevo['orden_A'] = turnos[i].orden_A
            }
            if (turnos[i].orden_B !=null){
              turno_nuevo['orden_B'] = turnos[i].orden_B
            }
            if (turnos[i].orden_C !=null){
              turno_nuevo['orden_C'] = turnos[i].orden_C
            }
            if (turnos[i].orden_D !=null){
              turno_nuevo['orden_D'] = turnos[i].orden_D
            }
            if (turnos[i].orden_E !=null){
              turno_nuevo['orden_E'] = turnos[i].orden_E
            }
    }
    for (j=0; j<turnos_db.length; j++){

    if (turnos_db[j].extendedProps.particular == 1){
      turnos_db[j].borderColor = '#5C1BA8';
      turnos_db[j].textColor = '#5C1BA8';
    }
    if (turnos_db[j].extendedProps.sobreturno == 1){
      turnos_db[j].borderColor = 'saddlebrown';
      turnos_db[j].textColor = 'saddlebrown';
    }
  }}
    res.json(turnos_db);

});



router.get('/calendario', isLoggedIn, async (req, res) => {
    res.render('links/calendario');
});

router.get('/calendariomob', isLoggedIn, async (req, res) => {
  res.render('links/calendariomob');
});

router.post('/calendario', async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
    const {fecha_nuevoturno, nombre_nuevoturno, dominio_nuevoturno, orden_nuevoturno, telefono_nuevoturno
    } = req.body;

    const nuevoTurno = {
          nombre: nombre_nuevoturno,
          dominio: dominio_nuevoturno,
          telefono: telefono_nuevoturno,
          orden_0: orden_nuevoturno || null,
         estado: "Turno otorgado",
         turno_particular: 1,
         fecha_turno: fecha_nuevoturno,
         fecha_estado: new Date().toISOString().slice(0, 19).replace('T', ' ')
    };

   await pool.query('INSERT INTO ordenes set ?', [nuevoTurno]);

   res.redirect('/calendario')
});

async function nuevoturnoparticular(req,res){
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {fecha_nuevoturno_i, fecha_nuevoturno_f, nombre_nuevoturno, dominio_nuevoturno, telefono_nuevoturno, obs_nuevoturno} = req.body;
  if (typeof req.file == 'undefined'){
    var archivo = null;
  } else {
    var archivo = req.file.filename;
  }
  if (obs_nuevoturno != ''){
    if (fecha_nuevoturno_f != '' && fecha_nuevoturno_f != null && fecha_nuevoturno_f != undefined){
  var nuevoTurno = {
    nombre: nombre_nuevoturno,
    dominio: dominio_nuevoturno,
    telefono: telefono_nuevoturno,
    orden_0: archivo,
   estado: "Turno otorgado",
   sobreturno: 1,
   fecha_turno_i: fecha_nuevoturno_i,
   fecha_turno_f: fecha_nuevoturno_f,
   fecha_estado: new Date().toISOString().slice(0, 19).replace('T', ' '),
   obs_particular: obs_nuevoturno
};
  } else {
    var nuevoTurno = {
      nombre: nombre_nuevoturno,
      dominio: dominio_nuevoturno,
      telefono: telefono_nuevoturno,
      orden_0: archivo,
     estado: "Turno otorgado",
     sobreturno: 1,
     fecha_turno_i: fecha_nuevoturno_i,
     fecha_turno_f: fecha_nuevoturno_i,
     fecha_estado: new Date().toISOString().slice(0, 19).replace('T', ' '),
     obs_particular: obs_nuevoturno
  };
  }}
  else {
    if (fecha_nuevoturno_f != '' && fecha_nuevoturno_f != null && fecha_nuevoturno_f != undefined){
      var nuevoTurno = {
        nombre: nombre_nuevoturno,
        dominio: dominio_nuevoturno,
        telefono: telefono_nuevoturno,
        orden_0: archivo,
       estado: "Turno otorgado",
       sobreturno: 1,
       fecha_turno_i: fecha_nuevoturno_i,
       fecha_turno_f: fecha_nuevoturno_f,
       fecha_estado: new Date().toISOString().slice(0, 19).replace('T', ' ')  };
    
    } else {
    var nuevoTurno = {
      nombre: nombre_nuevoturno,
      dominio: dominio_nuevoturno,
      telefono: telefono_nuevoturno,
      orden_0: archivo,
     estado: "Turno otorgado",
     sobreturno: 1,
     fecha_turno_i: fecha_nuevoturno_i,
     fecha_turno_f: fecha_nuevoturno_i,
     fecha_estado: new Date().toISOString().slice(0, 19).replace('T', ' ')  };
  }}
await pool.query('INSERT INTO ordenes set ?', [nuevoTurno]);
res.redirect('/calendario')

}
router.post('/nuevoturnoparticular',[upload.single('orden_nuevoturno'), nuevoturnoparticular], async (req, res,next) => {
  next(req.body);
  }
  );


  async function nuevoturnoparticularmob(req,res){
  const {fecha_nuevoturno, nombre_nuevoturno, dominio_nuevoturno, telefono_nuevoturno, obs_nuevoturno} = req.body;
  if (typeof req.file == 'undefined'){
    var archivo = null;
  } else {
    var archivo = req.file.filename;
  }
  const nuevoTurno = {
    nombre: nombre_nuevoturno,
    dominio: dominio_nuevoturno,
    telefono: telefono_nuevoturno,
    orden_0: archivo,
   estado: "Turno otorgado",
   sobreturno: 1,
   fecha_turno: fecha_nuevoturno,
   fecha_estado: new Date().toISOString().slice(0, 19).replace('T', ' '),
   obs_particular: obs_nuevoturno
};

await pool.query('INSERT INTO ordenes set ?', [nuevoTurno]);
res.redirect('/calendariomob')

}
router.post('/nuevoturnoparticularmob',[upload.single('orden_nuevoturno'), nuevoturnoparticularmob],isLoggedIn, async (req, res,next) => {
  next(req.body);
  }
  );

router.get('/modificarturno/:dominio', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio} = req.params;
  const turno = await pool.query('SELECT *, DATE_FORMAT(fecha_turno_i, "%Y-%m-%d") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%Y-%m-%d") AS fecha_turno_f  FROM ordenes WHERE dominio = ?', [dominio]);
  const datospresupuesto = await pool.query('SELECT * , DATE_FORMAT(fecha_turno_i, "%Y-%m-%d") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%Y-%m-%d") AS fecha_turno_f  FROM presupuestos WHERE dominio = ? AND numero_pres = ?', [dominio,1]);


  res.render('links/modificarturno', {turno, datospresupuesto});
  
});


router.get('/modificarturnomob/:dominio', isLoggedIn, async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio} = req.params;
  const turno = await pool.query('SELECT *, DATE_FORMAT(fecha_turno_i, "%Y-%m-%d") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%Y-%m-%d") AS fecha_turno_f  FROM ordenes WHERE dominio = ?', [dominio]);
  const datospresupuesto = await pool.query('SELECT * , DATE_FORMAT(fecha_turno_i, "%Y-%m-%d") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%Y-%m-%d") AS fecha_turno_f  FROM presupuestos WHERE dominio = ? AND numero_pres = ?', [dominio,1]);
  res.render('links/modificarturnomob', {turno, datospresupuesto});
});

router.post('/actualizarturno/:dominio', async (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {dominio} = req.params;
  const { fecha_nuevoturno_i, fecha_nuevoturno_f, estado_nuevoturno} = req.body;

    await pool.query('UPDATE presupuestos set fecha_turno_i = ?, fecha_turno_f = ?, estado = ? WHERE dominio = ? AND numero_pres = ?', [fecha_nuevoturno_i, fecha_nuevoturno_f, estado_nuevoturno, dominio, 1]);
    await pool.query('UPDATE ordenes set fecha_turno_i = ?, fecha_turno_f = ?, estado = ? WHERE dominio = ?', [fecha_nuevoturno_i, fecha_nuevoturno_f, estado_nuevoturno, dominio]);
 

  if (estado_nuevoturno == 'Finalizada'){
    await pool.query('UPDATE presupuestos set completa = ? WHERE dominio = ? AND numero_pres = ?', [1, dominio, 1]);
    await pool.query('UPDATE ordenes set completa = ? WHERE dominio = ?', [1, dominio]);
    const orden = await pool.query('SELECT *, DATE_FORMAT(fecha_turno_i, "%d/%m/%y") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%d/%m/%y") AS fecha_turno_f FROM ordenes WHERE dominio = ?', [dominio]);
  const datospresupuesto = await pool.query('SELECT * , DATE_FORMAT(fecha_turno_i, "%Y-%m-%d") AS fecha_turno_i, DATE_FORMAT(fecha_turno_f, "%Y-%m-%d") AS fecha_turno_f  FROM presupuestos WHERE dominio = ? AND numero_pres = ?', [dominio,1]);

    const pdf = require('html-pdf');
      const datos_pdf = await pool.query('SELECT * FROM datos_pdf');
const img_src = datos_pdf[0].img_pdf_64

const ruta_pdf = '../taller/src/public/pdf/presupuestos/'+dominio+'/recibo_entrega_'+dominio+'.pdf';
const contentpdf = `
<!doctype html>

<html>
   <head>
        <meta charset="utf-8">
     <link href='https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@5.13.1/css/all.css' rel='stylesheet'>

        <title>Recibo de entrega - `+dominio+`</title>

        <style>
        * {
             font-family: Arial, Helvetica, sans-serif;
         }
         html, body {
             margin: 0;
             padding: 0;

           }

     </style>
 </head>
 <body>
 <div id="original">
 <div id="pageHeader" style="height:120px; margin-left: 10px;margin-right: 10px; margin-top:10px">
  <div style="border: groove;border-radius:10px; height:110px;">
<img src="`+img_src+`" alt="`+datos_pdf[0].nombre_taller+`" height="90px" style="padding-left: 30px;padding-top:5px"/>
           <div style="padding-right: 10%;text-align:center;float: right;;margin-top:5px">
             <h3 style="margin-bottom: 1px"><b>`+datos_pdf[0].titulo+`<b></h3>
             <blockquote style="font-size:x-small;margin: 1px">Dirección: `+datos_pdf[0].direccion+`<br/>
         <i class="far fa-envelope"></i> `+datos_pdf[0].email+`</br>
         <i class="fab fa-whatsapp"></i> `+datos_pdf[0].telefono_taller+`</blockquote>
   <br />
     </div>
 </div>
</div>

<div style="border: groove; ;border-radius:10px; padding: 5px;margin-left: 10px;margin-right: 10px" >
            <div style="padding-bottom: 5px; padding-top: 5px">
            <center><h3>RECIBO DE ENTREGA DE VEHÍCULO</h3></center>
            <br />

        <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
        <br />
        <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
  <tr style="border-bottom: 1px solid gray; background-color: lightgray">
    <th>DATOS DEL CLIENTE</th>
    <th style="border-left: 1px solid gray">DATOS DEL VEHÍCULO</th>
  </tr>
  <tr >
    <td style="padding-right: 20%;">Nombre: <span style="float:right">`+datospresupuesto[0].nombre+`</span></td>
    <td style="border-left: 1px solid gray;padding-right: 20%;">Marca/Modelo: <span style="float:right">`+datospresupuesto[0].marca+`/`+datospresupuesto[0].modelo+`</span></td>
  </tr>
  <tr>
  <td style="padding-right: 20%;">Teléfono: <span style="float:right">`+datospresupuesto[0].telefono+`</span></td>
  <td style="border-left: 1px solid gray;padding-right: 20%;">Dominio: <span style="float:right">`+datospresupuesto[0].dominio+`</span></td>  </tr>


</table>

      <p>Recibí conforme la reparación del vehículo detallado previamente.</p>
      <br />
      <p>Fecha de entrega: __/__/20__ </p>
      

      <pre>       _____________________          _____________________            _____________________ 
                          Firma                                         Aclaración                                            DNI
      </pre>
      
      </div>
      
      </div>
      </div>      <br /><center>Original</center>
</div>
      <div id="copia" style="page-break-before: always;">

     <div style="border: groove; ;border-radius:10px; padding: 5px;margin-left: 10px;margin-right: 10px" >

                 <div style="padding-bottom: 5px; padding-top: 5px">
                 <center><h3>RECIBO DE ENTREGA DE VEHÍCULO</h3></center>
                 <br />
                  <div style="margin: 0px;display:flex;flex-direction: row;justify-content: space-around;">
             <br />
             <table style="width:100%;border: solid gray 1px;border-collapse: collapse;font-size:xx-small">
       <tr style="border-bottom: 1px solid gray; background-color: lightgray">
         <th>DATOS DEL CLIENTE</th>
         <th style="border-left: 1px solid gray">DATOS DEL VEHÍCULO</th>
       </tr>
       <tr >
         <td style="padding-right: 20%;">Nombre: <span style="float:right">`+orden[0].nombre+`</span></td>
         <td style="border-left: 1px solid gray;padding-right: 20%;">Marca/Modelo: <span style="float:right">`+orden[0].marca+`/`+orden[0].modelo+`</span></td>
       </tr>
       <tr>
       <td style="padding-right: 20%;">Teléfono: <span style="float:right">`+orden[0].telefono+`</span></td>
       <td style="border-left: 1px solid gray;padding-right: 20%;">Dominio: <span style="float:right">`+orden[0].dominio+`</span></td>  </tr>
     
     
     </table>
     
              </div>
     
           <p>Recibí conforme la reparación del vehículo detallado previamente.</p>
           <br />
           <p>Fecha de entrega: __/__/20__ </p>
           
     
           
           </div></div><br />
                 <center>Copia para el cliente</center>
           </div>
 </body>
 </html>`;
 


    pdf.create(contentpdf).toStream((err, stream) => {
      if (err) return res.end(err.stack)
  res.setHeader('Content-type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename=recibo_entrega_'+dominio+'.pdf')
  stream.pipe(res)

  }
    )
} else {
  req.flash('success', 'Turno actualizado correctamente')
  res.redirect('/calendario');
}
 
 
 
});

//CONFIGURACION

router.get('/configuracion', isLoggedIn, async  (req, res) => {
    const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
const poolmain = require('../database')
  const username = req.user.username;
  const valoresconfig = await pool.query('SELECT * FROM configuracion');
  const autopartes = await pool.query('SELECT * FROM autopartes ORDER BY nombre_pieza ASC');
  const cuenta = await poolmain.query('SELECT username, fullname FROM users WHERE username = ?', username);
    const datospdf = await pool.query('SELECT * FROM datos_pdf');

    res.render('links/configuracion', { valoresconfig, autopartes, cuenta, datospdf });
});

// CAMBIAR VALORES
router.post('/configuracion', isLoggedIn, async  (req, res) => {
      const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const {chapa_dia, pintura_pano, mecanica_hora} = req.body;
  const nuevaconfig = {
      chapa_dia,
      pintura_pano,
      mecanica_hora
  };


 await pool.query('UPDATE configuracion set ? WHERE id = 1', [nuevaconfig]);
 req.flash('success', 'Valores actualizados correctamente')
 res.redirect('/configuracion');
});

//EDITAR CONFIGURACION PDF
router.post('/configuracionpdf', isLoggedIn, async  (req, res) => {
      const db_name = req.user.db_name;
const pool = require('../database_'+db_name)

  const nuevosdatos = {
    titulo: req.body.titulo_pdf,
    direccion: req.body.direccion_pdf,
    email: req.body.email_pdf,
    telefono_taller: req.body.telefono_pdf,
    piedepagina: req.body.piedepagina_pdf
  }

 await pool.query('UPDATE datos_pdf set ? WHERE id = 1', [nuevosdatos]);
 req.flash('success', 'Datos actualizados correctamente')
 res.redirect('/configuracion');
});

//EDITAR PIEZAS CONFIGURACION

router.post('/nuevapieza', async (req, res) => {
      const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { nombre_pieza
  } = req.body;

  const nuevapieza = {
    nombre_pieza
};

 await pool.query('INSERT INTO autopartes set ?', [nuevapieza]);
 req.flash('success', 'Pieza cargada correctamente');
 res.redirect('/configuracion')
});

router.post('/eliminarpieza', async (req, res) => {
      const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { piezaeliminar
  } = req.body;


 await pool.query('DELETE FROM autopartes WHERE nombre_pieza = ?', piezaeliminar);
 req.flash('success', 'Pieza eliminada correctamente');
 res.redirect('/configuracion')
});

router.post('/editarpieza', async (req, res) => {
      const db_name = req.user.db_name;
const pool = require('../database_'+db_name)
  const { piezaeditar, piezaeditarvieja
  } = req.body;


 await pool.query('UPDATE autopartes set nombre_pieza = ? WHERE nombre_pieza = ?', [piezaeditar, piezaeditarvieja]);
 req.flash('success', 'Pieza actualizada correctamente');
 res.redirect('/configuracion')
});

//ADMIN WEB

router.get('/adminweb', isLoggedIn, async  (req, res) => {

if (req.user.admin == 1){
const pool = require('../database_db_web')

  const contactosrecibidos = await pool.query('SELECT * , DATE_FORMAT(fecha, "%d/%m/%Y") AS fecha FROM contactos');
console.log(contactosrecibidos)
    res.render('links/contactosrecibidos', { contactosrecibidos });
} else {
  res.redirect('/ordenes')
}
});


module.exports = router;
