// UMTP · Reserva de Etapa 2 — compendio evolutivo v1.5 (ES, APA 7). Two passes:
//   node umtp_stage2_reserve_content_es.js → soffice PDF → python3 umtp_stage2_pages.py <pdf> → node again
const fs = require('fs'); const path = require('path');
const { Paragraph, TextRun, TabStopType } = require('docx');
const { makeHelpers, build } = require('./umtp_stci_article_lib_apa');
const CL = require('./umtp_closing_lib');
const XR = CL.readX(path.join(__dirname, 'e2_xref.json')); const XREG = { terms: [], works: [] };
const L = {
  footerLegal: '© 2026 Jorge R. Mendoza A. Licencia CC BY-NC 4.0. Algunos derechos reservados.',
  runningHead: '', legend: 'Leyenda', langTag: 'es-ES',
  lang: 'es', source: 'Fuente', reading: 'Lectura', q1: '¿Sobre qué se mide?', q2: '¿Son minutos reales?', q3: '¿Qué se observa realmente?',
  contents: 'Contenido', tocNote: '',
  docTitle: 'UMTP · Reserva de Etapa 2 v1.6', docDesc: 'Compendio evolutivo del trabajo futuro que quedó fuera del artículo STCI',
  header: 'UMTP · Reserva de Etapa 2 · compendio evolutivo v1.6 · documento de trabajo', footer: '© 2026 Jorge R. Mendoza A. · CC BY-NC 4.0 · Página '
};
const H = makeHelpers(L);
const { P, SRC, BUL, NUM, TABLE, TCAP, FIGURE, READ, BOX, REFS, PB, COVER, SMALL } = H;

const REG = { h: [], t: [], f: [], l: [] };
const LH2 = t => { REG.l.push(t); return H.H2(t); };   // legal sub-headings: own index
const PAGES = fs.existsSync(path.join(__dirname, 'pages.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'))) : {};
const H1 = t => { REG.h.push([1, t]); return H.H1(t); };
const H2 = t => { REG.h.push([2, t]); return H.H2(t); };
const TC = (n, title) => { REG.t.push([`Tabla ${n}.`, title]); return TCAP(`**Tabla ${n}.** ${title}`); };   // APA: [number, title]
const FG = (name, w, n, title, rest = '') => { REG.f.push([`Figura ${n}.`, title.replace(/\.$/, '')]); return [...FIGURE(name, w, `**Figura ${n}.** ${title}${rest ? ' ' + rest : ''}`), ...H.NOTE()]; };
const key = s => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
const pg = s => (PAGES[key(s)] !== undefined ? String(PAGES[key(s)]) : '00');
const IDX = (label, text, lvl) => new Paragraph({
  tabStops: [{ type: TabStopType.RIGHT, position: 9350, leader: 'dot' }],
  indent: { left: lvl === 2 ? 400 : 0 }, spacing: { after: lvl === 1 ? 50 : 30, before: lvl === 1 ? 70 : 0 },
  children: [new TextRun({ text: (label ? label + ' ' : '') + text, bold: lvl === 1, size: lvl === 1 ? 19 : 18 }), new TextRun({ text: '\t' + pg(text), size: 18, bold: lvl === 1 })]
});
const IDXHEAD = t => H.IDXHEAD(t);   // house style D21

const B = [];

// ---------- 1 ---------- (patch ag: page break removed, blank page 6)
B.push(H1('1. Propósito y cómo leer este documento'));
B.push(H2('1.1 Por qué existe esta reserva'));
B.push(P('El 20 de octubre de 2026 el autor redujo el alcance del UMTP: la Etapa 1 quedó limitada a un único producto publicable, el artículo del STCI (Mendoza A., 2026a), y todo lo demás pasó a una Etapa 2 prediseñada. La regla de división fue estricta. Entra en la Etapa 1 solo lo que cumple tres condiciones a la vez: está calculado; está trazado a fuentes públicas o publicadas por entes privados para uso público; y se puede defender ante un especialista sin depender de una validación externa que todavía no existe.'));
B.push(P('Lo que no cumple las tres condiciones no se borró: se reubicó. Este compendio reúne ese material en un solo documento para que el valor acumulado durante su evolución quede disponible fuera de la plataforma de trabajo, con su última versión y su historia.'));
B.push(P('**Arquitectura modular.** La división responde a la nota metodológica del Módulo 1 v1.4 (Anexo B), que fundamenta el UMTP en módulos sucesivos y no en un documento único. Sus razones siguen vigentes para la Etapa 2: (1) separar fases, como en el DMAIC (Montgomery, 2020, cap. 2; de Mast y Lokkerbol, 2012): el diagnóstico causal (definir y medir) se presenta antes que la validación cuantitativa y el diseño de soluciones, para no contaminar el análisis con supuestos numéricos aún no verificados; (2) abaratar la revisión: cada especialista (financiamiento, ingeniería, política regulatoria) puede objetar su módulo sin procesar el plan entero; (3) proteger la credibilidad: una cifra que falle no arrastra al diagnóstico que la sostiene; (4) entregar por incrementos verificables, que informan el diseño del módulo siguiente; y (5) facilitar la trazabilidad: cada módulo puede citarse y auditarse por separado. La misma nota fija la postura sobre la causalidad: el universo de causas identificado puede ser incompleto, por sesgo de disponibilidad de la información o por los límites de precisión de cualquier análisis causal de un sistema urbano abierto, y se invita al lector a contrastarlo con su experiencia. El artículo de la Etapa 1 recoge ambas ideas en su Prólogo; cada línea de la Etapa 2 las hereda (sección 10).'));
B.push(SRC('nota metodológica del Módulo 1 v1.4 (UMTP_Module1_v1.4, Anexo B).'));   // patch z
B.push(H2('1.2 Estructura y etiquetas de estado'));
B.push(P('Las secciones 2 y 3 dan el contexto (evolución y mapa). Las secciones 4 a 9 describen una línea de trabajo cada una, siempre en el mismo orden: qué existe, en qué estado, qué cifras tiene y con qué fuente, qué falta y cuál es el producto esperado. La sección 10 reúne las reglas que hereda cualquier trabajo futuro; la 11, la posición comparativa, el valor futuro y por qué importa el diagnóstico (§11.5); la 12, los pendientes. Los procedimientos para retomar el trabajo están en el Anexo A (SOP-01 a SOP-07), el inventario de documentos en el Anexo B, el registro de auditoría y de cambios de versión en el Anexo C y un catálogo referencial de palancas de servicio y conexión en el Anexo D.'));
B.push(P('Cada cifra lleva una de las etiquetas de la Tabla 1, que son las del registro maestro de KPIs del proyecto. Las fuentes se citan al pie de cada bloque con dos marcas: la cita autor–fecha de la fuente pública (Referencias) y el nombre del archivo del proyecto donde está el cálculo (Anexo B).'));
B.push(...TC(1, 'Etiquetas de estado de evidencia'));
B.push(TABLE(['Etiqueta', 'Significado', 'Uso permitido'], [
  ['VERIFICADO', 'Calculado o extraído en el proyecto a partir de datos primarios', 'Puede sustentar una afirmación, con su fuente y su margen'],
  ['CON FUENTE, NO REVERIFICADO', 'Un capítulo cita una fuente federal o revisada por pares que no se volvió a comprobar', 'Contexto; reverificar antes de publicar'],
  ['RANGO DE ESCENARIOS', 'Rango derivado con supuestos declarados', 'Se informa el rango, nunca un punto'],
  ['ILUSTRATIVO', 'Valor puntual sin derivación ni límites de escenario', 'No se usa como cifra; solo como ejemplo rotulado'],
  ['REQUIERE LÍNEA BASE', 'Sin línea base, con geografía equivocada o sin fuente', 'No se usa hasta construir la línea base'],
  ['RETIRADO', 'Cifra o regla eliminada por una decisión registrada', 'Solo como trazabilidad'],
  ['HIPÓTESIS', 'Propuesta con criterio de prueba definido', 'Se enuncia como hipótesis, con su prueba'],
], [2.2, 4.2, 3.0], { size: 16 }));
B.push(SRC('UMTP_master_kpi_register_v0.5.json (leyenda de estado); UMTP_stage_plan_v0.2_es.md §1.'));

// ---------- 2 ----------
B.push(H1('2. Evolución del material hasta su última versión'));
B.push(H2('2.1 Cronología'));
B.push(P('La Figura 1 resume la secuencia. El material nació como un plan de transformación a quince años con seis módulos, un FODA de 44 factores y una evaluación económica (FSIP). Dos revisiones cambiaron su naturaleza: la revisión de integración del 8 de octubre, que encontró siete hallazgos que bloqueaban una postulación federal (§8), y el reenfoque del 10–11 de octubre, que convirtió el plan en un protocolo de medición y retiró las cifras de titular sin derivación. De ese protocolo nació el STCI, y su calibración con datos públicos (61.0 → 36.1; 41.8 tras sustituir las velocidades de acceso supuestas por velocidades publicadas) mostró que el instrumento podía publicarse solo.'));
B.push(SRC('UMTP_integration_review_v0.1.md (revisión del 8 de octubre de 2026) y UMTP_refocus_plan_v0.1.md (reenfoque del 10–11 de octubre), Anexo B; calibración 61.0 → 36.1 → 41.8: Mendoza A. (2026a), sección 8.'));   // patch z
B.push(...FG('e2_fig1_timeline', 6.3, 1, 'Cronología del material del UMTP hasta noviembre de 2026.', 'Los puntos naranja son las dos decisiones de alcance que crearon la división entre la Etapa 1 y la Etapa 2. Los módulos originales son anteriores al primer archivo fechado del proyecto (1 de octubre).'));
B.push(SRC('UMTP_master_index_v0.2_es.md §7 (registro de decisiones); UMTP_integration_review_v0.1.md; UMTP_refocus_plan_v0.1.md.'));
B.push(H2('2.2 Lo que se retiró y por qué'));
B.push(P('La evolución también se mide por lo que se dejó de usar. La Tabla 2 registra las cifras y reglas retiradas, con su razón. Cualquier versión futura que reintroduzca uno de estos valores debe explicar qué cambió (SOP-03).'));
B.push(...TC(2, 'Cifras y reglas retiradas durante la evolución, con su razón'));
B.push(TABLE(['Elemento retirado', 'Dónde estaba', 'Razón', 'Fecha'], [
  ['Inversión pública de $89 mil millones y de $48 mil millones', 'FSIP', 'Sin derivación; sustituidas por calendario de capital de abajo arriba', '2026-10-10'],
  ['420,000 y 650,000 empleos', 'FSIP', 'A 13,000 empleos-año por cada $1,000 millones, 420,000 implican ≈$32 mil millones, no conciliables con el capital declarado', '2026-10-10'],
  ['VPN de $127 mil millones (fase 1)', 'FSIP', 'Sin derivación', '2026-10-11'],
  ['VPN de $340 mil millones (año 15), rangos de VPN por escenario y tasa de descuento de 3.5%', 'FSIP', 'Sin derivación ni origen verificable; sustituidos por la evidencia pública de la Figura 4 (FTA, 2020)', '2026-12-09'],
  ['Participación modal objetivo 12.8% (+8.7 pp)', 'REIP-4Axes, FSIP (K03)', 'Mezclaba viajes no enlazados del NTD con participación de viajes al trabajo', '2026-10-10'],
  ['Techo de un tercio del viaje para el acceso', 'Anexo de captación', 'Constante sin fuente; no compara con la alternativa real del viajero', '2026-10-11'],
  ['Disparador de 85% de ocupación durante 3 meses', 'Decisiones de capital v0.2', 'Sin fuente; sustituido por el criterio de TCRP 153 (90% a las 9 a. m. en día laborable)', '2026-10-11'],
  ['STCI 61.0 con valores por defecto', 'Instrumento STCI y borradores', 'Valores fuera del rango calibrado; sustituido por 36.1 con τ del GTFS y L del NTD', '2026-10-20'],
  ['Afirmación de acceso a datos no públicos', 'Módulo 5 §8.1', 'Dato sin fuente pública (hallazgo A1, Tabla 10)', '2026-10-08'],
  ['Nota de enlace Brightline–SunRail', 'Inventario institucional', 'Sin fuente', '2026-10-10'],
  ['Capacidad de Kissimmee de 398 + 40 plazas y mínimos de estacionamiento de Tupperware (100) y Poinciana (125)', 'Tabla 6', 'Fuente no citable (boletín y acuerdo no leídos; carpeta interna); Kissimmee pasa a 400 con fuente pública', '2026-12-10'],
  ['Tablas de bandas para dimensionar factores del FODA', 'Piloto del marco del autor', 'Saturación con reglas v1.7 (§6.2); diferido', '2026-11-22'],
  ['Calificaciones de 1 a 5 de la comparación con seis documentos de referencia', 'Evaluación comparativa v0.1 (Tabla 11)', 'Propuestas por un modelo de lenguaje sin rúbrica reproducible; versión superada', '2026-12-10'],
  ['Cartera de hasta 36 hubs y sus costos', 'Decisiones de capital v0.3', 'Sin derivación; se conserva 24 = 12 corredores × 2 hubs (D1)', '2026-12-10'],
], [2.6, 1.8, 3.8, 1.2], { size: 16, keep: false }));
B.push(SRC('UMTP_capital_decisions_v0.3.md (D3); UMTP_FSIP_scenarios_v0.3.json; UMTP_master_kpi_register_v0.5.json (K03, K41, K43); UMTP_node_catchment_programme_annex_v0.3.md §3b y §6; UMTP_refocus_plan_v0.1.md §1; UMTP_collide_v1.7_fit_assessment_v0.1_es.md.'));

// ---------- 3 ----------
B.push(H1('3. Mapa de las líneas de la Etapa 2'));
B.push(P('El plan de etapas v0.2 organiza la reserva en seis líneas. La Figura 2 muestra sus dependencias de entrada y la Tabla 3 su objetivo, criterio de entrada y producto. Dos condiciones externas gobiernan todo el mapa: la publicación del artículo de la Etapa 1 y la respuesta a una solicitud de registros públicos (SOP-04).'));
B.push(...FG('e2_fig2_lines', 6.3, 2, 'Líneas de la Etapa 2 y sus dependencias de entrada.', 'E2.6 parte del kit de réplica del artículo; E2.3 requiere además el DOI de la versión 1.7 del marco del autor. Fuente: elaboración propia a partir de UMTP_stage_plan_v0.2_es.md §3.1 y §3.3 (Anexo B).'));
B.push(...TC(3, 'Líneas de la Etapa 2'));
B.push(TABLE(['Línea', 'Objetivo', 'Criterio de entrada', 'Producto esperado'], [
  ['E2.1 CMP (§4)', 'Línea base del corredor como instrumento replicable', 'Etapa 1 publicada', 'Protocolo CMP v1.0 con prueba 1 por pares OD (K51), cobertura a pie en red (K04) y registro núcleo de KPIs'],
  ['E2.2 STCI L2 (§5)', 'Llevar la velocidad y el presupuesto de acceso a evidencia por nodo', 'Respuesta a la solicitud de registros públicos o publicación de la agencia', 'STCI v2 con alertas vinculantes en la puerta K35'],
  ['E2.3 Marco v1.7 (§6)', 'Probar si el marco, tal como está publicado, detecta problemas híbridos en un programa de corredor', 'Etapa 1 publicada; DOI de la v1.7', 'Nota de aplicación: cribado previo de cambios, pasada 2, responsables por función'],
  ['E2.4 Decisión (§7)', 'Puertas, capital y beneficios', 'E2.1 y E2.2 con resultados', 'Flujo de beneficios de abajo arriba (BCA 2025)'],
  ['E2.5 Módulos (§8)', 'Integrar M2–M6, REITP y Apéndice F como anexos', 'E2.1 publicada', 'Anexos por módulo con estado de evidencia'],
  ['E2.6 Transferencia (§9)', 'Probar el protocolo en una segunda ciudad', 'Kit publicado', 'Corrida en Tampa o Jacksonville y comparación'],
], [1.5, 2.7, 2.4, 2.8], { size: 16 }));
B.push(SRC('UMTP_stage_plan_v0.2_es.md §3.1 y §3.3.'));

// ---------- 4 ----------
B.push(H1('4. E2.1 Protocolo de medición del corredor (CMP)'));
B.push(H2('4.1 Línea base congelada del KPI modal'));
B.push(P('El KPI maestro (K01) es la participación de transporte público, caminata y bicicleta entre los trabajadores que se desplazan, según la tabla B08301 de la ACS (U.S. Census Bureau, s. f.-a). La línea base se congeló con la ACS de 5 años 2019–2023 para los anillos y con la ACS de 1 año 2024 para el área metropolitana. Los anillos usan 149 tractos (54 en el Anillo 1 y 95 exclusivos del Anillo 2; se excluyen los tractos del condado de Lake). La Tabla 4 resume los valores.'));
B.push(...TC(4, 'Línea base del KPI modal K01 (estado: VERIFICADO)'));
B.push(TABLE(['Geografía', 'K01 (%)', 'MOE 90% (pp)', 'Periodo'], [
  ['Área metropolitana de Orlando (CBSA 36740)', '3.14', '±0.37', 'ACS 1 año 2024'],
  ['Anillo 1 (0.5 mi)', '3.33', '±0.49', 'ACS 5 años 2019–2023'],
  ['Anillo 2 (2 mi)', '3.93', '±0.58', 'ACS 5 años 2019–2023'],
  ['Anillos 1 + 2', '3.73', '±0.42', 'ACS 5 años 2019–2023'],
  ['Grupo de comparación', '2.86', '±0.19', 'ACS 5 años 2019–2023'],
  ['Referencia nacional', '7.64', '±0.04', 'ACS 1 año 2024'],
], [4.2, 1.4, 1.6, 2.2], { num: [1, 2] }));
B.push(SRC('U.S. Census Bureau (s. f.-a), ACS tabla B08301; UMTP_master_kpi_register_v0.5.json (K01); UMTP_corridor_baseline_v0.1.json.'));
B.push(...READ('Sobre trabajadores residentes que declararon su medio habitual de viaje al trabajo, no sobre pasajeros de SunRail.', 'No hay minutos: es una participación en porcentaje.', 'El Anillo 1 supera al grupo de comparación en 0.47 pp, por debajo de su margen combinado (≈0.53 pp): la diferencia de niveles no es detectable. El Anillo 2 supera al Anillo 1, así que el nivel no informa sobre el efecto del tren; solo el cambio sirve como señal.'));
B.push(H2('4.2 Diseño de medición: diferencia en diferencias con anillos congelados'));
B.push(P('**Preámbulo.** La diferencia en diferencias compara el cambio de un indicador en el grupo expuesto con el cambio en un grupo de comparación en los mismos periodos. Supone que, sin la intervención, los dos grupos habrían seguido tendencias paralelas, supuesto que no se puede comprobar directamente y que se examina con los periodos previos (Angrist y Pischke, 2009, cap. 5; Card y Krueger, 1994).'));
B.push(P('La decisión D7 fija el resultado primario como el cambio del K01 en el Anillo 1 menos el cambio en el grupo de comparación. La pertenencia de los tractos a cada anillo queda congelada y no se recalcula aunque aparezcan nuevas líneas alimentadoras, porque recalcular haría endógeno el tratamiento. La regla de detectabilidad dice que una meta de etapa solo es creíble si el cambio esperado supera el margen combinado de los dos periodos: con la línea base actual, más de 1 punto porcentual (margen combinado ≈0.7 pp = √(0.49² + 0.49²), redondeado a 1), unas 1,100 de las 110,072 personas que viajan al trabajo en el Anillo 1.'));
B.push(SRC('UMTP_measurement_design_v0.1.json y UMTP_corridor_baseline_v0.1.json (Anexo B); márgenes de error de la ACS (U.S. Census Bureau, s. f.-a).'));   // patch z
B.push(P('La decisión D8 fija la primera ventana limpia: la ACS de 5 años 2024–2028, cuya publicación se espera a finales de 2029. Las ventanas intermedias comparten años con la línea base y no cuentan como evidencia independiente. Mientras tanto, los indicadores intermedios son las subidas por ruta y transbordos (NTD mensual; Federal Transit Administration [FTA], s. f.) y una métrica de acceso con GTFS calculada cada año.'));
B.push(SRC('UMTP_measurement_design_v0.1.json (D7, D8).'));
B.push(H2('4.3 Prueba 1 de competitividad (agregada) y escalera K51'));
B.push(P('La prueba 1 compara el tiempo medio de viaje al trabajo de quienes usan transporte público con el de quienes conducen solos, en la misma geografía y periodo. Es una razón agregada, no una prueba por pares origen–destino: mezcla personas y viajes distintos. Sirve como indicador bruto de brecha, no como prueba de aceptación. La Tabla 5 resume los valores.'));
B.push(...TC(5, 'Razón de tiempo transporte público / auto (estado: VERIFICADO como razón agregada)'));
B.push(TABLE(['Geografía', 'Razón', 'MOE 90%', 'Nota'], [
  ['Anillo 1 (ACS 5 años 2023)', '2.03', '±0.44', '1,144 usuarios de transporte público (1.2% de los trabajadores)'],
  ['Anillo 2 (ACS 5 años 2023)', '2.13', '±0.24', '3,699 usuarios (2.0%)'],
  ['Área metropolitana (5 años 2023)', '1.75', '±0.28', ''],
  ['Área metropolitana (1 año 2024)', '2.23', '±0.71', 'Margen amplio'],
  ['Florida (5 años 2023)', '1.68', '±0.09', ''],
  ['Estados Unidos (5 años 2023 / 1 año 2024)', '1.93 / 1.87', '±0.01 / ±0.02', ''],
  ['Áreas con mayor uso del transporte público', '1.47–1.58', '', 'Washington, Seattle, San Francisco, Boston'],
], [3.2, 1.3, 1.5, 3.4], { num: [1, 2] }));
B.push(SRC('U.S. Census Bureau (s. f.-a), ACS tablas B08136, B08301 y B08134 (consulta del 2026-10-11); UMTP_test1_competitiveness_v0.1.json.'));
B.push(P('La Figura 3 muestra por qué la razón agregada no sirve para calibrar la meta. En 31 áreas metropolitanas grandes (incluida Orlando), la correlación de rangos de Spearman entre la razón y la participación del transporte público es 0.06 (p = 0.76). Nueva York tiene 31% de participación con una razón de 1.69, la misma que Denver con menos de 3%.'));
B.push(SRC('cálculo propio con la ACS de 1 año 2024, tablas B08301, B08136 y B08134 (U.S. Census Bureau, s. f.-a); archivo UMTP_test1_competitiveness_v0.1.json (Anexo B).'));   // patch z
B.push(...FG('e2_fig3_metros', 6.0, 3, 'Razón de tiempo transporte público / auto frente a participación del transporte público, 31 áreas metropolitanas grandes.', 'ACS 1 año 2024 (U.S. Census Bureau, s. f.-a). Orlando en naranja. La razón no separa las áreas con mucho y poco uso del transporte público.'));
B.push(SRC('U.S. Census Bureau (s. f.-a); UMTP_test1_competitiveness_v0.1.json (metro_reference_1y2024).'));
B.push(P('Sobre esa base se definió la escalera K51, que expresa la meta como recorte de la razón del Anillo 1: razón = 2.03 × (1 − recorte). Piso 1.81 (−11%); límite 1.70 (−16.5%); central 1.62 (−20%); aspiración 1.58 (−22%). El autor fijó −16.5% como límite de especificación para Orlando el 12 de octubre, a confirmar con la prueba por pares OD.'));
B.push(SRC('UMTP_test1_competitiveness_v0.1.json y UMTP_master_kpi_register_v0.5.json (K51), Anexo B; límite fijado por el autor el 12 de octubre de 2026.'));   // patch z
B.push(...READ('Sobre tiempos declarados por los trabajadores residentes, agregados por modo; no sobre los mismos viajes.', 'Son minutos declarados en la encuesta, no medidos; la razón entre medias no equivale a la razón de un viaje concreto.', 'En los anillos, quien usa transporte público tarda cerca del doble que quien conduce solo. La diferencia entre anillos está dentro del margen.'));
B.push(H2('4.4 Cribado de acceso con GTFS'));
B.push(P('Con los horarios públicos de LYNX y SunRail (Florida Department of Transportation / SunRail [FDOT/SunRail], s. f.; LYNX, s. f.) se calculó qué parte de las 763,261 personas que viven en los anillos de 0.5 mi alcanza un servicio con frecuencia de 30 minutos o mejor: 19.5% a 0.25 mi y 35.2% a 0.5 mi, medidos en línea recta. Es un límite superior, porque la distancia por la red de calles es mayor. El cálculo en red quedó pendiente: el enrutamiento fue bloqueado en la versión 0.3 del cribado.'));
B.push(SRC('FDOT/SunRail (s. f.); LYNX (s. f.); UMTP_gtfs_access_screening_v0.3.json; UMTP_integration_review_v0.1.md §6. Umbral de 30 minutos: límite superior de la banda de 16 a 30 minutos, frecuencia típica de los trenes de cercanías (National Academies of Sciences, Engineering, and Medicine, 2026, Exhibit 5-6, p. 5-12).'));
B.push(H2('4.5 Ventana de demanda'));
B.push(P('Los paquetes públicos de la CFCRC (CFCRC, 2023, 2024, 2025) muestran que el promedio diario de pasajeros de SunRail pasó de 3,883 (año fiscal 2023) a 5,297 (año fiscal 2026), +36%, con crecimiento que se desacelera (+16.6%, +10.5%, +5.9%). El trimestre julio–septiembre del año fiscal 2027 promedió 5,368 por día (+11.8% frente al mismo trimestre del año anterior). Este dato sustituye la observación personal que el plan original usaba para argumentar una «ventana de oportunidad».'));
B.push(SRC('CFCRC (2023, 2024, 2025); año fiscal 2026 (5,297): SunRail (2026a); trimestre julio–septiembre del año fiscal 2027 (5,368): SunRail (2026b); UMTP_ridership_by_station_FY24_FY26_v0.1.json; UMTP_refocus_plan_v0.1.md §3.'));
B.push(H2('4.6 Qué falta para cerrar E2.1'));
B.push(...BUL([
  '**Prueba 1 por pares OD:** muestra de pares entre tractos de los anillos y centros de empleo; tiempo puerta a puerta en transporte público desde el GTFS (acceso, espera, a bordo, transbordo y egreso) frente al tiempo en auto de un motor de rutas público, en hora pico y valle. Informar la distribución, no la media.',
  '**K04:** cobertura a pie medida en la red de calles, no en línea recta.',
  '**Actualización:** repetir con la ACS de 5 años 2024 y añadir Tampa, Jacksonville y Las Vegas a la referencia metropolitana (SOP-02).',
  '**Réplica independiente:** que un tercero vuelva a correr la línea base y publique las diferencias. La línea base se calculó en el navegador y debe correrse de extremo a extremo con el script del proyecto.',
  '**Registro afirmación–evidencia** del CMP, con el formato del anexo C del artículo.',
]));

// ---------- 5 ----------
B.push(H1('5. E2.2 STCI con evidencia por nodo (nivel L2)'));
B.push(P('El STCI parte del espaciamiento óptimo clásico (Vuchic y Newell, 1968) y el artículo v1.3 lo calibra con τ (tiempo perdido por parada, 3.0 min del GTFS), L (longitud media del viaje, 16.8 mi del NTD) y B (presupuesto de acceso, 10 min, del estudio de captación de SunRail; MetroPlan Orlando y Florida State University [FSU], 2018) en nivel L1, y con la velocidad efectiva de acceso v en nivel L0: 3 mph a pie en las estaciones pequeñas (National Academies of Sciences, Engineering, and Medicine, 2026, p. 5-4), 13.5 mph en bus en las medianas (velocidad comercial de LYNX en 2024; FTA, 2024) y 26.6 mph en auto en las grandes (Bricka et al., 2024). Los valores tienen fuente, pero son nacionales o regionales y no de cada estación, y la asignación de un modo a cada tamaño es del autor; con ellos el índice es 41.8 (Mendoza A., 2026a). El artículo lee cada segmento con un semáforo (color por nivel de severidad, dirección y grado de credibilidad) y califica la calidad del dato de cada entrada: el índice de calidad del dato es 0.56 (provisional bajo), limitado por v, y sube a 0.75 con la velocidad por estación de la variante Q (Mendoza A., 2026a, secciones 3.1 y 3.2). El estudio federal posterior a la apertura publica la mezcla de acceso por mercado (2016): en el mercado tradicional, 66% en auto, 17% a pie y 17% en bus (FTA, 2019); con ella y las mismas velocidades por modo, v sería de 9.0 a 10.6 mph en una estación suburbana, muy por debajo de los 26.6 mph asignados a las estaciones grandes (Mendoza A., 2026a). La regla del registro de KPIs (K35, decidida el 14 de octubre) es que una alerta del STCI solo pasa a criterio duro de la puerta cuando v, τ y B están en L2 o superior. Esta línea busca subir v y B a L2, es decir, a datos por estación, que son las entradas que hoy limitan ese índice. La Tabla 6 reúne el material ya calculado que la alimenta.'));
B.push(...TC(6, 'Material ya calculado que alimenta E2.2'));
B.push(TABLE(['Elemento', 'Valor', 'Estado', 'Fuente'], [
  ['Variante Q (acceso por estación según uso de estacionamientos y bus)', 'STCI 57.3', 'Nivel L1; sensibilidad aparte', 'CFCRC (2024, 2025)'],
  ['Variante P (empleo por estación)', 'STCI 39.1', 'Sensibilidad aparte', 'U.S. Census Bureau (s. f.-b), LODES 8, Florida 2023'],
  ['Estación del aeropuerto', 'STCI 41.8–43.6; 115–132 subidas diarias', 'Sensibilidad aparte', 'CFCRC (2025)'],
  ['Variante OD (longitud del viaje por estación, matriz origen–destino estimada; distinta del escenario O del artículo)', 'STCI 44.5 (normalizada a 16.8 mi) a 48.9 (directa)', 'Exploratoria; media 12.5 mi frente a 15.4 del NTD (2014, misma red de 12 estaciones), diferencia sin explicar', 'Ulak et al. (2022), Tabla 1, Fase I, 2015–2017'],
  ['Uso de estacionamientos', '2023: 8 de 11 lotes ≤37%; jun–ago 2026: DeLand 68–82%, Kissimmee 82–97%, Poinciana ≈70%', 'Leído de gráficas ±2 pp; definición publicada en los informes trimestrales de FDOT de 2018 (plazas ocupadas un día laborable ÷ plazas totales); hora del conteo no publicada', 'CFCRC (2018, 2023, 2026)'],
  ['Capacidad de lotes', 'Oficial: DeBary 486; Kissimmee 400; total de los 7 lotes de la Fase I, 1,972. Secundaria: DeLand ~100', 'Parcial: falta el dato por estación de 6 lotes de la Fase I, de Meadow Woods, Tupperware y Poinciana', 'SunRail (2017); City of Kissimmee (s. f.); FTA (2019); Votran (2025)'],
  ['Mezcla de acceso desde casa (2016)', 'Tradicional 66/17/17 (auto/a pie/bus); entre suburbios del norte 61/23/15', 'Nivel corredor, por mercado; no por estación', 'FTA (2019)'],
], [3.0, 2.6, 1.9, 1.9], { size: 16 }));
B.push(SRC('UMTP_STCI_access_variant_Q_v0.1.json; UMTP_STCI_LODES_station_evidence_v0.1.json; UMTP_STCI_airport_sensitivity_v0.1.json; UMTP_parking_utilization_2023_v0.1.json; UMTP_refocus_plan_v0.1.md §1; UMTP_ulak2022_table1_OD_transcription.csv; UMTP_STCI_v1.4_prework_es.md. Valores de las variantes Q y P y del aeropuerto recalculados con las velocidades publicadas: Mendoza A. (2026a), umtp_stci_v14_speeds.py.'));
B.push(P('**Solicitud de registros públicos** (procedimiento en SOP-04). Debe pedir: capacidad oficial de cada estacionamiento; confirmación de que la ocupación publicada sigue el método de 2018 y la hora del conteo; transbordos bus–tren por estación; y la encuesta a bordo de 2017 por estación (modo de acceso y longitud del viaje), que el estudio de la FTA (FTA, 2019) resume solo por mercado. Con esa respuesta se calcula el presupuesto de acceso observado (percentil 85 de la distancia o tiempo de acceso por nodo y modo) y la velocidad de acceso por estación.'));
B.push(P('**Producto.** STCI v2 con hoja de parámetros por nodo en L2, alertas vinculantes en la puerta K35 y umbrales del monitor de deriva trimestral (K56), que hoy no están fijados; K56 es solo una propuesta (Mendoza A., 2026a, sección 3). La meta de calidad es que el índice de calidad del dato pase de provisional a concluyente (0.80 o más; Mendoza A., 2026a, sección 3.2).'));
B.push(P('**Mejora continua: cuatro etapas e histórico.** Cada recálculo de E2.2 es una sesión del instrumento con sus cuatro etapas: configurar, diagnosticar, calibrar y auditar (Mendoza A., 2026a, sección 3.1, Figura 4). La auditoría cierra el ciclo: un usuario autorizado aprueba, categoriza o descarta la sesión. Las aprobadas o categorizadas forman la línea histórica de referencia y realimentan la base; las descartadas quedan en el histórico general con su estado y no contaminan los diagnósticos siguientes. Sobre el histórico, la aplicación de fichas del autor, en desarrollo, ofrece un análisis comparativo entre sesiones: dispersión en dos o cuatro ejes, sensibilidad de las entradas y probabilidad de superar un corte acotada por el Monte Carlo, con filtros previos por las variables del cuadrante; con menos de ocho sesiones comparables el análisis se declara no concluyente (Mendoza A., 2026a, sección 3.1). Solo se comparan sesiones con los mismos umbrales, porque el valor absoluto del STCI depende de e_max (Mendoza A., 2026a, Anexo G). La aplicación no añade resultados a este compendio. Pendiente asociado: la lectura directa de TCRP 153 (Transit Cooperative Research Program [TCRP], 2012), Exhibit 1-1 y capítulos 4, 7, 8 y 10, que no se obtuvo en texto.'));

// ---------- 6 ----------
B.push(H1('6. E2.3 Aplicación del marco «Cuando los problemas colisionan» (v1.7)'));
B.push(...BOX('Bloque de dependencias (único en este documento)', [
  '**Obra:** Jorge R. Mendoza A. *Cuando los problemas colisionan: un marco para detectar, dimensionar y asignar responsables a problemas híbridos en organizaciones con cambios concurrentes.* Versión 1.7 (Mendoza A., 2026b).',
  '**Licencia:** CC BY-NC-ND 4.0. Software de referencia Seamwise: PolyForm Noncommercial 1.0.0.',
  '**Estado:** congelada. Solicitudes de registro presentadas ante la U.S. Copyright Office el 15 de noviembre de 2026; registro pendiente. DOI pendiente.',
  '**Relación:** obra independiente del mismo autor. El UMTP la aplica y la cita por sección; no la desarrolla, no la modifica y no reproduce su expresión. Toda mejora que surja se registra como propuesta para una versión futura de esa obra.'
], 'EEF5FB', '2F6F9F'));
B.push(H2('6.1 Qué existe'));
B.push(...BUL([
  '**Piloto, pasada 1** (2 de octubre de 2026, con la versión 1.0 del marco; control interno, no publicable): 25 epicentros tomados del FODA, 300 pares evaluados, cinco híbridos registrados (H1–H4 de interacción; H5 de eco).',
  '**Evaluación de encaje con la v1.7 y repetición con sus reglas** (22 de noviembre de 2026): ver §6.2.',
  '**Protocolo de elicitación v0.1 e instrumento R1** (consulta estructurada a expertos), diseñados con la v1.0; no aplicados.',
  '**Clase de referencia:** evidencia FTA CIG 2020 (pasajeros en promedio al 92% del pronóstico) (FTA, 2020; U.S. Government Accountability Office [GAO], 2023), método de pronóstico por clase de referencia (Flyvbjerg, 2006) y arquetipo de escala de programa v0.5 (interno).',
  '**FODA v1.1** (44 factores) y su verificación v1.2.',
]));
B.push(H2('6.2 Resultado de la repetición con reglas v1.7'));
B.push(P('Al aplicar a los factores del FODA las reglas de dimensionamiento de la v1.7 tal como están publicadas, la escala satura: 16 de los 25 factores quedan en la banda base 4 y 182 de los 300 pares pasan los criterios 1 a 3 de colisión. Un filtro que deja pasar más de la mitad de los pares no discrimina. La causa es de escala: el marco está escrito para cambios concurrentes dentro de una organización, y los factores de un programa de corredor son más grandes y difusos.'));
B.push(SRC('Mendoza A. (2026b), reglas de dimensionamiento de la versión 1.7; cálculo propio con umtp_collide_v17_rerun.py y UMTP_collide_v1.7_fit_assessment_v0.1_es.md (Anexo B).'));   // patch z
B.push(P('La conclusión no afecta a la obra, que queda congelada: afecta al uso. El UMTP adopta como uso principal el **cribado previo de cambios (§11.3 de la v1.7)** sobre cambios planificados que se superponen en el corredor, con los criterios 2 (superposición en zona directa o adyacente) y 4 (prueba de interacción). Ese uso no requiere bandas ni calibración. El dimensionamiento de factores de programa queda diferido hasta que exista un arquetipo de escala de programa publicado en el marco. El insumo que prepara el UMTP para ese cribado se describe en SOP-06.'));
B.push(SRC('UMTP_collide_v1.7_fit_assessment_v0.1_es.md; umtp_collide_v17_rerun.py; UMTP_ripple_pilot_pass1.json.'));
B.push(H2('6.3 Reglas de convivencia con el DMAIC'));
B.push(...NUM([
  '**DMAIC como columna, el marco como pista paralela**, sin hibridar métodos.',
  '**Del DMAIC al marco, solo señales:** alertas y deriva del STCI (K56), cambios de banda e incumplimientos de puerta (K35/K36).',
  '**Del marco al DMAIC, solo hipótesis** priorizadas para la fase Analizar; nunca cifras que entren en un KPI.',
  '**Responsables por función** (planificación, financiamiento, operación, uso del suelo, regulación), nunca por entidad nombrada.',
  '**Validación propia:** el marco se valida con su protocolo (§13 de la v1.7); su validez no se apoya en el STCI ni a la inversa.',
  '**Documentos internos basados en la v1.0** (pasada 1, elicitación, arquetipo) no se publican; antes se rehacen con la v1.7 y sin aritmética sobre bandas.',
], 'num'));
B.push(P('**Producto.** Nota de aplicación con: (a) cribado previo de cambios sobre los cambios planificados del corredor; (b) pasada 2 de colisiones con los cuatro criterios de la v1.7; (c) responsables asignados por función.'));

// ---------- 7 ----------
B.push(H1('7. E2.4 Capa de decisión: puertas, capital y beneficios'));
B.push(H2('7.1 Registro maestro de KPIs y puertas'));
B.push(P('El registro maestro (versión 0.5.4) reúne en una sola tabla los indicadores de todos los capítulos, con identificadores K01 a K56 (algunos con subíndice, como K27a); K57, K58 y K59 están propuestos y pendientes de ingreso. Cada entrada tiene definición, fuente, geografía de línea base, incertidumbre, estado y nota. Su función en la Etapa 2 es impedir que un capítulo use un número sin línea base y fijar qué indicadores actúan como puerta.'));
B.push(SRC('UMTP_master_kpi_register_v0.5.json (Anexo B).'));   // patch z
B.push(P('Dos indicadores gobiernan las puertas y no deben confundirse. **K35** es el puntaje de cumplimiento de puerta (escala 0–100): ≥80 en la etapa 1, ≥90 con todos los criterios duros en la etapa 2 y ≥95 en la etapa 3; el puntaje nunca anula un criterio duro. **K36** es la capacidad de proceso en los KPIs críticos: se avanza solo si el límite inferior del intervalo de Cpk supera 1.33 con 90% de confianza unilateral, lo que con 18 puntos mensuales exige un Cpk observado cercano a 1.72 (≈1.58 con 36 puntos). Así, el número de corredores que avanza es un resultado de la medición, no un supuesto.'));
B.push(SRC('UMTP_master_kpi_register_v0.5.json (K35, K36); UMTP_STCI_functional_kpi_guide_v1.0.md §4; UMTP_kpi_conflict_resolutions_v0.1.md.'));
B.push(H2('7.2 Decisiones de capital'));
B.push(P('**D1, opción B (con puertas), confirmada el 11 de octubre:** 4 corredores en el paquete P2 (BRT, una línea de tren y 2 hubs) y 8 en el paquete P1 (2 BRT y 2 hubs). Costo central $7.2 mil millones (×1.18 = $8.5 mil millones; ×1.447 = $10.4 mil millones), unos 93,600 empleos-año a 13,000 por cada $1,000 millones (Council of Economic Advisers, 2011, citado en FHWA, s. f.). El «4» es hipótesis de trabajo: los corredores que pasan la puerta K36 son un resultado del CMP.'));
B.push(P('**D2, el hub como familia modular:** el tipo se elige por sitio según demografía y demanda, y todo Hub-S debe poder crecer a Hub-L sin reconstrucción. La Tabla 7 resume la familia.'));
B.push(SRC('UMTP_capital_decisions_v0.3.md (D2), Anexo B.'));   // patch z
B.push(...TC(7, 'Familia modular de hubs (estado: RANGO; transbordo de bus y preparación estructural sin fuente pública)'));
B.push(TABLE(['Tipo', 'Contenido', 'Capital (millones USD)', 'Base pública'], [
  ['Hub-S', 'Estación, bahías de bus o bordillo, bicicleta y micromovilidad, instalaciones para pasajeros', '29–39', 'Estación de intercambio del estudio TCAR (Florida Department of Transportation [FDOT], 2024)'],
  ['Hub-M', 'Hub-S + estacionamiento estructurado de ≈400 plazas', '≈41–60', '+ $29,900–52,000 por plaza (Schwartz, 2026, con datos de 2025; WGI, 2024)'],
  ['Hub-L', 'Hub-S + estructura de ≈1,000 plazas + instalación de transbordo de bus', '≈59–91 + instalación', 'Igual; instalación de bus sin fuente'],
], [1.0, 3.8, 1.8, 2.8], { size: 16 }));
B.push(SRC('FDOT (2024); Schwartz (2026); WGI (2024); UMTP_capital_decisions_v0.3.md (D1, D2); UMTP_capital_schedule_v0.1.json.'));
B.push(P('Requisitos de crecimiento para todo Hub-S: reserva de suelo para la envolvente Hub-L; cimentación, servicios y retícula estructural dimensionados para niveles adicionales; bahías de bus trazadas para la instalación de transbordo; previsiones de energía y datos alineadas con el dimensionamiento K27a; y la ampliación como decisión de capital separada en una puerta. El disparador Hub-S → Hub-M es ocupación ≥90% a las 9 a. m. en día laborable (TCRP, 2012), sostenida durante una ventana aún no fijada. Con los 24 hubs de la decisión D1 (12 corredores × 2 hubs), una cartera solo de Hub-S costaría $0.7–0.9 mil millones; solo Hub-M, $1.0–1.4 mil millones; solo Hub-L, $1.4–2.2 mil millones antes de la instalación de bus (cálculo propio: 24 × los rangos unitarios de la Tabla 7). Se informa como mezcla, no como cifra única. Desde el STCI, cada Hub-S se evalúa en tres estados (inicial, disparo de ampliación y envolvente Hub-L) y una mezcla solo es admisible con cero alertas duras en los tres.'));
B.push(H2('7.3 Escenarios FSIP'));
B.push(P('El FSIP del plan original informaba un valor presente neto (VPN) de $340 mil millones y rangos por escenario derivados de él. Ese valor no tiene derivación documentada y la tasa de descuento de 3.5% que usaba no tiene origen verificable; por la regla de fuentes (§10), los dos se retiran (Tabla 2) y el compendio no informa ningún VPN ni razón beneficio–costo. En su lugar, la Figura 4 muestra la evidencia pública que acotará cualquier evaluación futura, siguiendo el pronóstico por clase de referencia (Flyvbjerg, 2006): cómo resultaron 29 proyectos del programa Capital Investment Grants frente a su estimación de costo y 27 frente a su pronóstico de pasajeros (FTA, 2020).'));
B.push(...FG('e2_fig4_fsip', 6.0, 4, 'Proyectos del programa Capital Investment Grants: resultado real frente a lo estimado.', 'Porcentaje de proyectos que cumple cada condición; entre paréntesis, proyectos sobre el total estudiado. En promedio, los proyectos alcanzaron 92% de los pasajeros pronosticados (mediana 90%); sumados, 83%. El costo real total quedó 2% por debajo de la estimación del acuerdo de financiamiento completo. PE/PD: entrada a ingeniería preliminar o desarrollo del proyecto. *Fuente: FTA (2020), pp. 12, 20–21, 26 y 30–32.*'));
B.push(P('Empleos (K41, decidido el 10 de octubre): 13,000 empleos-año por cada $1,000 millones (Council of Economic Advisers, 2011, citado en FHWA, s. f.) como valor central; el factor de APTA de 41,400 empleos por cada $1,000 millones (American Public Transportation Association [APTA], 2026) solo como sensibilidad rotulada. No es comparable con el valor central: es un efecto anual al año 2045 por cada $1,000 millones de inversión anual adicional, expresado en empleos equivalentes, que suma 28,000 por efectos de desempeño a largo plazo y 13,400 por el gasto de inversión; solo esta última parte es comparable con el valor central. La fase 1 tal como está definida suma $0.3–1.7 mil millones antes de sobrecostos, unos 3,900–22,100 empleos-año; con los escenarios de sobrecosto llega a $2.7 mil millones y unos 35,000 empleos-año (UMTP_capital_schedule_v0.1.json). **Producto de E2.4:** un flujo de beneficios de abajo arriba conforme a la guía beneficio–costo del USDOT, actualización 2025, que fija una tasa real de descuento de 3.1% y de 2.0% para el CO₂ (U.S. Department of Transportation [USDOT], 2024, §4.3). La tasa de 3.5% del FSIP no procede de la Circular A-4, que fija tasas reales de 3% y 7% (Office of Management and Budget [OMB], 2003), ni de esa guía; al no tener origen verificable, se retira.'));
B.push(H2('7.4 Estándar de captación y programa de nodos'));
B.push(P('El estándar expresa el acceso como un presupuesto de tiempo por modo; el radio y el espaciamiento se derivan de él según la densidad y la red de calles de cada ciudad. La Tabla 8 recoge los valores de diseño. El criterio de aceptación (confirmado el 11 de octubre) es la prueba 1 de competitividad por par OD con un umbral k que se fija desde la línea base; la prueba de acceso revelado (percentil 85 observado) es un refinamiento opcional, no una dependencia.'));
B.push(SRC('UMTP_node_catchment_programme_annex_v0.3.md (Anexo B); criterio de aceptación confirmado por el autor el 11 de octubre de 2026.'));   // patch z
B.push(...TC(8, 'Presupuestos de acceso por modo (estado: VALOR DE DISEÑO, no criterio de aceptación)'));
B.push(TABLE(['Modo de acceso', 'Presupuesto', 'Radio', 'Base'], [
  ['A pie', '≤10 min', '≈0.5 mi (hasta ≈0.8 mi en tren, percentil 85)', 'El-Geneidy et al. (2014); National Academies of Sciences, Engineering, and Medicine (2026), pp. 4-20 y 4-21: la distancia a pie al transporte rápido es al menos el doble que al bus (0.25 mi) y cerca de la mitad camina más de 0.5 mi; MetroPlan Orlando y FSU (2018)'],
  ['Bicicleta o patineta', '12–18 min', '1.0–1.25 mi (distancia más frecuente observada); 2.4–4.5 mi (alcance máximo calculado)', 'National Academies of Sciences, Engineering, and Medicine (2026), p. 4-26: en el acceso a trenes de cercanías, la bicicleta alcanza su máximo entre 1.0 y 1.25 mi; p. 4-25: 12 a 15 mph. Alcance: cálculo propio, 12–15 mph durante 12–18 min. Ritmo federal de referencia: 10 mph (FTA, 2011)'],
  ['Bus alimentador o microtránsito', '≤15 min a bordo', 'Definido por la red', 'Sin valor con fuente'],
  ['Auto (estacionar o ser llevado)', '≤10 min', '≈4.4 mi a 26.6 mph (velocidad media del viaje al trabajo en auto, 2022; Bricka et al., 2024)', 'MetroPlan Orlando y FSU (2018): área de captación de 10 min en auto; 68% de quienes llegan en auto con frecuencia vive dentro. Comparador: cerca de la mitad de quienes usan un estacionamiento de intercambio sale de 2 a 3 mi del lote (National Academies of Sciences, Engineering, and Medicine, 2026, p. 5-7)'],
], [2.2, 1.6, 2.8, 2.8], { size: 16 }));
B.push(SRC('El-Geneidy et al. (2014); National Academies of Sciences, Engineering, and Medicine (2026), pp. 4-20, 4-21, 4-25, 4-26 y 5-7; FTA (2011); Bricka et al. (2024); TCRP (2012); MetroPlan Orlando y FSU (2018); UMTP_node_catchment_programme_annex_v0.3.md §2–§3b. El artículo v1.3 (Mendoza A., 2026a) usa un solo presupuesto de 10 min para todos los modos (nivel L1); los valores por modo de esta tabla son de diseño para la Etapa 2.'));
B.push(P('**Eje de programa, independiente del tipo de hub:** P0 solo transporte; P1 + servicios locales; P2 + servicios cívicos, educación, salud y atención pública; P3 + cultura, ocio y desarrollo conjunto de uso mixto. El nivel se elige por demografía de la captación y demanda medida, sin reducir el espacio operativo ni la seguridad del acceso. Indicadores del piloto: N1 población dentro del presupuesto por modo; N2 visitas sin viaje; N3 cambio de pasajeros en nodos P2/P3 frente a P0/P1 (cambio, no nivel); N4 disparador de estacionamiento; N5 riesgo de desplazamiento (ACS B25070 en el Anillo 1); N6 ingresos por desarrollo conjunto y captura de plusvalía. **No se afirma** que el programa aumente pasajeros: en la evidencia del corredor, la frecuencia y el tiempo de viaje son las restricciones que mandan.'));
B.push(SRC('UMTP_node_catchment_programme_annex_v0.3.md (Anexo B); riesgo de desplazamiento con la ACS, tabla B25070 (U.S. Census Bureau, s. f.-a).'));   // patch z

// ---------- 8 ----------
B.push(H1('8. E2.5 Módulos temáticos'));
B.push(P('Los módulos del plan original se conservan como anexos de la Etapa 2. Ninguno entra al cuerpo de un documento publicado sin verificación. La Tabla 9 resume su función en el DMAIC, su punto de contacto con el STCI y lo que falta.'));
B.push(...TC(9, 'Módulos y su estado'));
B.push(TABLE(['Módulo', 'Función DMAIC', 'Contacto con el STCI', 'Pendiente principal'], [
  ['M1 Eje (v1.4)', 'Definir, Medir, Analizar, hoja de ruta, Controlar; D1–D4; FODA 44', 'Anexo STCI-M1 tras A.7', 'Estructura de módulos y numeración única'],
  ['M2 SEA', 'Evidencia estadística por restricción', 'Sin anexo', 'Usar la versión corregida (hallazgo A5)'],
  ['M3 AIIP (rev1)', 'Datos e IA; puertas de gobierno', 'Anexo STCI-M3 (fuentes, alertas)', 'Redacción neutral respecto a proveedores (A3)'],
  ['M4 REITP (v2.0)', 'Energía; matrices tecnológicas', 'Anexo STCI-M4 (tamaño de hub → K27a)', 'Incorporar estándares contra la obsolescencia de la v1.0'],
  ['M5 SMNS', 'Diseño y estándares de nodo', 'Anexo STCI-M5', 'Rehacer sobre el registro de 19 nodos; recalibrar niveles por usuarios diarios'],
  ['M6 LCNF', 'Programa de nodos', 'Anexo STCI-M6 (fases, reserva de espacio)', 'Corregir ubicación; finanzas como ilustrativas'],
  ['Apéndice F', 'Infraestructura verde en estaciones', 'Sin anexo', 'Decisión: instalaciones discretas (200–500 m²)'],
  ['FSIP', 'Impacto social y económico', 'Anexo STCI-FSIP', 'Ver §7.3'],
  ['REIP-4Axes, Comms, Modernizing', 'Brechas por ejes; comportamiento (ADKAR); necesidades nacionales', 'Sin anexo', 'Cruce D1–D4 ↔ cuatro ejes; una sola rejilla de tiempo'],
], [1.7, 2.8, 2.2, 2.7], { size: 16, keep: false }));
B.push(SRC('UMTP_master_index_v0.2_es.md §4; UMTP_integration_review_v0.1.md §4 y §8; UMTP_annex_STCI_*.md.'));
B.push(P('La revisión de integración del 8 de octubre clasificó siete hallazgos como bloqueantes para una postulación federal (Tabla 10). El artículo de la Etapa 1 no importa ningún texto de estos capítulos, así que los hallazgos no lo afectan; sí deben cerrarse antes de publicar cualquier anexo de la Etapa 2.'));
B.push(SRC('UMTP_integration_review_v0.1.md (Anexo B).'));   // patch z
B.push(...TC(10, 'Hallazgos clase A de la revisión de integración'));
B.push(TABLE(['#', 'Hallazgo', 'Corrección requerida'], [
  ['A1', 'Afirmación basada en datos no públicos (M5 §8.1)', 'Eliminar; sustituir por la línea base pública; revisar todos los capítulos'],
  ['A2', 'Datos del autor inconsistentes entre archivos', 'Un solo bloque de autor'],
  ['A3', 'Producto de un proveedor presentado como aplicación directa al corredor (M3 §6)', 'Clase de capacidad neutral; varios casos documentados'],
  ['A4', 'Errores de hecho sobre el corredor (terminal, número de lotes, extensión al aeropuerto, enlace con Brightline)', 'Sustituir por el registro de 19 nodos y la tipología del M1'],
  ['A5', 'Versión del M2 anterior a la corrección', 'Usar el M2 revisado'],
  ['A6', 'Afirmación de gobierno del corredor no verificada (M4 §10.1)', 'Verificar con fuente primaria o suavizar'],
  ['A7', 'Economía de titular del FSIP sin rango ni derivación', 'Escenarios con bordes de clase de referencia (§7.3)'],
], [0.5, 4.6, 4.3], { size: 16 }));
B.push(SRC('UMTP_integration_review_v0.1.md §2.'));
B.push(P('Hallazgos clase B a conciliar: vocabulario de financiamiento (RAISE pasó a llamarse BUILD [USDOT, s. f.]; revisar el estado de los programas BIL/IRA a la fecha de cualquier postulación); metas de autogeneración 15/35/65% con su nota de dependencia del sitio, distintas de la secuencia 15/55/90% del M3; tipologías de nodo M1 frente a niveles M5; tres rejillas de tiempo (etapas, fases y campaña); duplicados (UID-UMTP, FODA, ADKAR). Del REITP v1.0 se conserva para la v2.0 el trío contra la obsolescencia: interfaces de estándar abierto (IEC 61850 [IEC, 2026]; IEEE 2030.5 [IEEE, 2024]; OCPP 2.0.1 [Open Charge Alliance, 2025]; OpenADR 2.0b, publicada como IEC 62746-10-1 [IEC, 2018]), capacidad de ampliación estructural y contratación por costo de ciclo de vida.'));
B.push(SRC('UMTP_integration_review_v0.1.md (Anexo B).'));   // patch z

// ---------- 9 ----------
B.push(H1('9. E2.6 Transferencia a una segunda ciudad'));
B.push(P('La transferencia prueba el método, no los resultados. Usa el kit de réplica del artículo (anexo B del artículo, con huellas digitales de cada archivo) y el protocolo de calibración local v1.1; el procedimiento está en SOP-05. Las condiciones de la prueba están fijadas de antemano: los cortes de severidad (5/10/15%) se calibraron en Orlando y deben validarse en el segundo corredor **sin reajustarlos**; τ y L se recalculan con el GTFS y el NTD de ese corredor; v y B se declaran con su nivel de evidencia. Candidatas: Tampa o Jacksonville, que además faltan en la referencia metropolitana de la prueba 1 (junto con Las Vegas, Cincinnati, Kansas City, Columbus y Cleveland). El producto es una corrida completa y una comparación con la de Orlando. Ya existe un piloto en un corredor fuera de Florida, el Rail Runner de Nuevo México, con las mismas reglas: STCI 35.8 y DQ 0.50, sin variantes estructurales ni grado de credibilidad (Mendoza A., 2026a, Anexo H); la transferencia completa sigue pendiente.'));
B.push(SRC('UMTP_stage_plan_v0.2_es.md §3.1; UMTP_STCI_kpi_design_v1.0.md §7; UMTP_test1_competitiveness_v0.1.json (metro_reference_note).'));

// ---------- 10 ----------
B.push(H1('10. Reglas que hereda cualquier trabajo de la Etapa 2'));
B.push(...BUL([
  '**Regla modular y de causalidad abierta:** cada línea se entrega como módulo verificable por sí solo, con el diagnóstico antes que la validación numérica y las soluciones; su análisis causal se declara posiblemente incompleto y abierto al contraste del lector (nota metodológica del Módulo 1 v1.4, §1.1).',
  '**Regla de fuentes:** solo documentos con dirección y fecha recuperables sin credenciales; instantánea archivada con huella digital; ninguna observación personal, información verbal, información de acceso restringido, salida de IA ni texto de wiki sin fuente como evidencia. Los valores derivados se rotulan «estimación» (SOP-02).',
  '**Regla de expresión de cifras:** razón principal s/s*; razón de tiempo «en el modelo»; porcentajes solo en cortes y valores pequeños; minutos solo cerca de la banda.',
  '**Lectura en tres preguntas** bajo cada cálculo.',
  '**Preámbulo de método** cuando se use un modelo de la literatura o del propio autor: qué hace, qué no hace, qué agrega el proyecto y dónde profundizar.',
  '**FODA visual y flujograma** de cada línea antes de desarrollarla.',
  '**Regla de vocabulario** (28 de octubre de 2026), en español e inglés.',
  '**Convivencia entre obras:** obras separadas con licencias distintas; citar, no reproducir; un solo bloque de dependencias por documento.',
  '**Independencia:** solo fuentes públicas; ninguna evaluación de agencias, operadores ni contratistas; nada se envía a la comisión del corredor antes de publicar la Etapa 1.',
]));
B.push(SRC('UMTP_stage_plan_v0.2_es.md §3.4–§3.5; UMTP_refocus_plan_v0.1.md §4.'));

// ---------- 11 ----------
B.push(H1('11. Posición comparativa y valor futuro de la reserva'));
B.push(H2('11.1 Dónde está hoy frente a documentos de referencia'));
B.push(P('El 11 de octubre se comparó el Módulo 1 v1.4 con seis documentos de referencia (FTA, 2020, y GAO, 2023, cuentan como uno solo; Land Transport Authority, 2019; MetroPlan Orlando, 2025; Southern California Association of Governments [SCAG], 2024; U.S. Department of Energy et al., 2023; USDOT, 2024). Las calificaciones numéricas de 1 a 5 que se asignaron entonces se retiran (Tabla 2): las propuso un modelo de lenguaje sin una rúbrica reproducible y corresponden a una versión ya superada. Se conserva lo verificable: los seis son planes adoptados formalmente, guías federales o evaluaciones oficiales con revisión institucional, y el UMTP es una obra individual sin revisión externa; por eso los seis lo superan en autoridad, revisión y valor legal. La Tabla 11 conserva las dimensiones de la comparación y qué mejoraría cada una en la Etapa 2.'));
B.push(...TC(11, 'Dimensiones de la comparación del 11 de octubre y qué las mejoraría (calificaciones retiradas)'));
B.push(TABLE(['Dimensión', 'Qué la mejoraría en la Etapa 2'], [
  ['Valor de investigación', 'Artículo STCI publicado con DOI; réplica independiente de la línea base'],
  ['Valor de propuesta', 'CMP v1.0; flujo de beneficios de abajo arriba'],
  ['Comprensión (experto / general)', 'Lectura en tres preguntas; menos códigos de KPI en el cuerpo'],
  ['Aplicabilidad', 'Socio institucional para un piloto'],
  ['Realismo', 'Rangos en lugar de puntos; retiro de cifras sin derivación (ya hecho, Tabla 2)'],
  ['Diferenciación, sector público', 'Posicionamiento verificado frente a 23 C.F.R. partes 450 y 490'],
  ['Diferenciación, sector privado', 'Capa de contratación, riesgo de operación y asignación de costos, o alcance limitado al sector público'],
  ['Forma / sustancia', 'Validación externa'],
], [3.2, 6.2], { size: 16 }));
B.push(SRC('UMTP_comparative_assessment_v0.1.md (dimensiones); la columna de mejoras es elaboración propia del autor.'));
B.push(H2('11.2 Valor futuro por activo'));
B.push(P('El valor de la reserva es de opción: cada activo vale lo que permita hacer cuando se cumpla su condición. La Tabla 12 lo ordena por activo, usuario, valor concreto, condición que lo libera y horizonte. La valoración es un juicio cualitativo del autor (Alto, Medio o Bajo según el número de usuarios y la cercanía de la condición), no una medición.'));
B.push(...TC(12, 'Valor futuro por activo de la reserva'));
B.push(TABLE(['Activo', 'Quién lo usaría', 'Valor concreto', 'Condición que lo libera', 'Horizonte', 'Valor'], [
  ['Línea base congelada + DiD (E2.1)', 'MPO, agencia, evaluadores', 'Evaluación ex post del corredor con regla de detectabilidad declarada', 'ACS 5 años 2024–2028', 'Finales de 2029', 'Alto'],
  ['Prueba 1 por pares OD y escalera K51', 'MPO, postulaciones federales', 'Meta de competitividad medible en minutos puerta a puerta', 'Enrutamiento en red con GTFS vigente', 'Etapa 2, primer año', 'Alto'],
  ['Kit STCI + transferencia (E2.6)', 'Otras ciudades, academia', 'Prueba del método fuera de Orlando sin reajuste', 'Kit publicado con DOI', 'Tras la Etapa 1', 'Alto'],
  ['STCI L2 (E2.2)', 'Agencia, planificación de estaciones', 'Alertas vinculantes por segmento', 'Respuesta a la solicitud de registros', 'Depende de la agencia', 'Medio–alto'],
  ['Puertas K35/K36', 'Financiadores', 'Avance por evidencia, no por calendario', 'Series mensuales ≥18 puntos', '≥18 meses de piloto', 'Medio'],
  ['Familia modular de hubs', 'Planificación de capital', 'Capital escalonado por demanda medida', 'Costos de transbordo y de preparación estructural', 'Etapa 2', 'Medio'],
  ['Registro de cifras retiradas (Tabla 2)', 'Revisores', 'Credibilidad: muestra qué se corrigió y por qué', 'Ninguna', 'Inmediato', 'Medio'],
  ['Aplicación del marco v1.7 (E2.3)', 'Investigación', 'Prueba de campo del cribado previo de cambios', 'DOI de la v1.7', 'Tras la Etapa 1', 'Medio'],
  ['Evaluación económica (antes: escenarios FSIP)', 'Ninguno por ahora', 'Solo después de un flujo de beneficios de abajo arriba', 'BCA 2025 completo', 'Indefinido', 'Bajo hoy'],
], [1.9, 1.5, 2.2, 1.9, 1.2, 0.8], { size: 15, keep: false }));
B.push(SRC('juicio del compendio (valoración cualitativa, no medición); condiciones de entrada tomadas de las Tablas 3 y 14.'));   // patch ab
B.push(H2('11.3 Vida útil de los datos'));
B.push(P('El valor se erosiona si los insumos caducan sin archivarse. La Tabla 13 identifica qué datos caducan y cuándo. El caso más urgente es el GTFS de LYNX usado en el cribado, cuya vigencia de servicio termina el 12 de diciembre de 2026: si no existe una instantánea archivada con huella digital, el cálculo de §4.4 dejará de poder reproducirse con la misma fuente.'));
B.push(SRC('LYNX (s. f.), fechas de vigencia del GTFS; Tabla 13.'));   // patch z
B.push(...TC(13, 'Vida útil de los insumos principales'));
B.push(TABLE(['Insumo', 'Vigencia o caducidad', 'Efecto si caduca', 'Acción'], [
  ['GTFS de LYNX (servicio 2026-10-02 a 2026-12-12)', 'Termina el 12-dic-2026', 'El cribado de §4.4 no se reproduce con la misma fuente', '**Urgente:** archivar instantánea con huella (SOP-02)'],
  ['GTFS de SunRail', 'Cambia con cada horario nuevo', 'τ puede variar', 'Archivar cada versión usada'],
  ['ACS 5 años 2019–2023 (línea base)', 'Permanente como línea base congelada', 'Ninguno', 'Conservar archivo y huella'],
  ['ACS 1 año 2024 (área metropolitana)', 'Se reemplaza con cada publicación anual', 'K01 metropolitano queda fechado', 'Actualizar y rotular el año'],
  ['Uso de estacionamientos 2023 (CFCRC)', 'Ya tiene tres años', 'Disparadores de hub sobre datos viejos', 'Solicitud de registros (SOP-04)'],
  ['Costos por plaza (2024–2025) y TCAR 2024', 'Se desactualizan con la inflación de construcción', 'Rangos de la Tabla 7 subestimados', 'Escalar con índice público declarado'],
  ['Guía BCA (2025) y nombres de programas federales', 'Se revisan periódicamente', 'Tasas y programas desalineados', 'Verificar en la fecha de cualquier postulación'],
], [2.6, 2.0, 2.4, 2.4], { size: 16 }));
B.push(SRC('UMTP_measurement_design_v0.1.json (gtfs_sources); UMTP_capital_decisions_v0.3.md; UMTP_integration_review_v0.1.md §3.'));
B.push(H2('11.4 Lectura crítica del valor'));
B.push(P('Tres conclusiones. Primera: el activo más valioso no es ninguna cifra, sino el método de medición con su disciplina de evidencia (línea base congelada, detectabilidad, etiquetas, registro de retiros); es lo único en lo que el UMTP ya compite con documentos institucionales. Segunda: casi todo el valor está condicionado a la publicación de la Etapa 1; mientras eso no ocurra, la reserva conserva valor de archivo y de autoría, no de uso. Tercera: el valor económico del plan original (FSIP) es hoy el más bajo de la reserva y no debe presentarse como fortaleza hasta que exista un flujo de beneficios de abajo arriba.'));
B.push(SRC('juicio del compendio a partir de las Tablas 11 a 13 (valoración cualitativa, no medición).'));   // patch z
B.push(H2('11.5 Por qué importa saber dónde estamos'));
B.push(P('El diagnóstico tiene valor porque precede a cualquier decisión sobre un corredor. La cadena es: señal del STCI (el color de un segmento, leído con su grado de credibilidad; Mendoza A., 2026a, sección 3.1) → confirmación con datos de nivel L2 o L3 → prediseño conceptual (técnico, económico, político, de viabilidad, de permisos y ambiental) → decisión de quien tenga competencia. El STCI ocupa solo el primer eslabón: dice dónde mirar y qué dato falta, no elige la respuesta. El Anexo D reúne, sin orden de preferencia, las respuestas que describe la literatura técnica, para que los especialistas de cada ciudad y de cada operador las adapten a su vía, su flota y su demanda.'));
B.push(P('El fin del UMTP es retener a quienes hoy usan el transporte público, reducir el abandono y atraer nuevos usuarios. Esa meta se apoya en beneficios que el proyecto aún no cuantifica. Se registran aquí como motivación, no como resultado, y ninguno se atribuye al STCI:'));
B.push(...BUL([
  'Menos tráfico y emisiones cuando el cambio de modo sustituye viajes en auto (U.S. Department of Energy et al., 2023).',
  'Acceso de personas con discapacidad, con las obligaciones de la Americans with Disabilities Act (ADA, 1990); cumplir la norma no basta por sí solo, y las barreras del primer y último tramo (caminatas largas, aceras deterioradas, paradas mal ubicadas) son las más compartidas (Lee y DiNitto, 2027).',
  'Desarrollo y valorización del suelo cerca de las estaciones (TCRP, 2003–2013, cap. 17); debe evaluarse también su posible efecto de desplazamiento de residentes.',
]));
B.push(P('Dos cautelas. Primera: el espaciamiento es una de varias palancas de retención; la frecuencia, la confiabilidad, el horario, la tarifa, la seguridad y la conexión con el último tramo también pesan, y varias quedan fuera del modelo (Anexo D, familias B y F). Segunda: casi todas las respuestas enfrentan el intercambio que formaliza el modelo: menos paradas acortan el viaje largo y alargan el acceso del viaje corto. Toda propuesta futura debe mostrar cómo lo resuelve, incluido su efecto sobre quienes dependen del acceso a pie o en silla de ruedas. Ningún documento del proyecto propone soluciones para el corredor de referencia: el instrumento señala y otros deciden.'));
B.push(SRC('TCRP (2003–2013), respuesta de la demanda a cambios de frecuencia, horario, tarifa y servicio; Vuchic y Newell (1968), intercambio entre acceso y paradas.'));   // patch z
B.push(P('**Escala nacional, como línea de desarrollo.** El artículo describe la posibilidad de que un organismo público reúna las sesiones aprobadas de muchos corredores en una base común para compararlas y apoyar la planificación y la inversión. Lo condiciona a cuatro requisitos: un esquema de datos común alineado con GTFS y NTD, solo sesiones comparables, gobernanza y privacidad de los datos del operador, y una muestra suficiente (Mendoza A., 2026a, sección 12). Aquí se registra como motivación, no como resultado.'));

// ---------- 12 ----------
B.push(H1('12. Registro de pendientes'));
B.push(P('La Tabla 14 reúne los pendientes por línea, con su responsable y la condición para empezar. El primero en el tiempo es archivar el GTFS de LYNX antes del 12 de diciembre de 2026 (Tabla 13).'));
B.push(...TC(14, 'Pendientes para retomar la Etapa 2, por línea'));
B.push(TABLE(['Pendiente', 'Línea', 'Responsable', 'Condición'], [
  ['Archivar instantáneas con huella del GTFS de LYNX y SunRail usados', 'E2.1 / E2.2', 'Autor con Claude', '**Antes del 12-dic-2026**'],
  ['Solicitud de registros públicos (capacidades, definición de ocupación, transbordos, origen)', 'E2.2', 'Autor', 'Etapa 1 publicada'],
  ['Prueba 1 por pares OD y K04 en red', 'E2.1', 'Autor con Claude', 'Etapa 1 publicada'],
  ['ACS 5 años 2024 y ampliación de la referencia metropolitana', 'E2.1', 'Autor con Claude', 'Al publicarse los datos'],
  ['Lectura directa de TCRP 153 (Exhibit 1-1; capítulos 4, 7, 8, 10)', 'E2.1 / E2.2', 'Autor (adjuntar PDF)', 'Cuando se obtenga el archivo'],
  ['Umbrales del monitor de deriva K56; hoja de nodos a L2+', 'E2.2', 'Autor', 'Con la respuesta a la solicitud'],
  ['DOI de la v1.7; cribado §11.3 y pasada 2', 'E2.3', 'Autor', 'Etapa 1 publicada'],
  ['Flujo de beneficios conforme a la guía BCA 2025', 'E2.4', 'Autor con Claude', 'E2.1 y E2.2 con resultados'],
  ['Ingreso formal de K57–K59 al registro de KPIs', 'E2.4', 'Autor', 'Próxima versión del registro'],
  ['Cerrar hallazgos A1–A7; numeración única de módulos; cruce D1–D4 ↔ ejes', 'E2.5', 'Autor con Claude', 'Antes de publicar anexos'],
  ['Elegir la segunda ciudad y correr el kit sin reajustar cortes', 'E2.6', 'Autor con Claude', 'Kit publicado'],
], [4.4, 1.2, 1.8, 2.0], { size: 16, keep: false }));
B.push(SRC('UMTP_master_index_v0.2_es.md §7 y §10; UMTP_stage_plan_v0.2_es.md; Anexo C.'));

// ---------- Referencias (APA 7) ----------
B.push(PB());
B.push(H1('Referencias'));
B.push(P('Fuentes públicas y obras citadas en este compendio, en formato APA (7.ª edición). Los documentos internos del proyecto no se listan aquí: están en el Anexo B. Las ocho fichas que en la versión 1.5 figuraban «a verificar» se comprobaron el 9 de diciembre de 2026 (Tabla C7). Las claves numéricas [R#] usadas hasta la versión 1.4 se conservan solo en las tablas históricas del Anexo C; la Tabla C6 da su equivalencia.'));
const REFLIST = [
  'American Public Transportation Association [APTA]. (2026, febrero). *Economic impact of public transportation investment* [Informe preparado por EBP]. https://www.apta.com/wp-content/uploads/APTA-Economic-Impact-of-Public-Transportation-022026.pdf',
  'Americans with Disabilities Act of 1990, 42 U.S.C. § 12101 y siguientes (1990).',
  'Angrist, J. D. y Pischke, J.-S. (2009). *Mostly harmless econometrics: An empiricist\'s companion*. Princeton University Press.',
  'Brand, A., Allen, L., Altman, M., Hlava, M. y Scott, J. (2015). Beyond authorship: Attribution, contribution, collaboration, and credit. *Learned Publishing, 28*(2), 151–155. https://doi.org/10.1087/20150211',
  'Bricka, S., Reuscher, T., Schroeder, P., Fisher, M., Beard, J. y Sun, L. (2024, enero). *Summary of travel trends: 2022 National Household Travel Survey* (Informe FHWA-HPL-24-009). Federal Highway Administration. https://rosap.ntl.bts.gov/view/dot/73764',
  'California Department of Transportation [Caltrans]. (2016, abril). *Quantifying passenger rail access mode shift* [Investigación preliminar elaborada por CTC & Associates; cita al Pedestrian and Bicycle Information Center, cuyo original no se leyó]. https://dot.ca.gov/-/media/dot-media/programs/research-innovation-system-information/documents/preliminary-investigations/quantifying-passenger-rail-access-mode-shift-pi-a11y.pdf',
  'Card, D. y Krueger, A. B. (1994). Minimum wages and employment: A case study of the fast-food industry in New Jersey and Pennsylvania. *American Economic Review, 84*(4), 772–793.',
  'City of Kissimmee. (s. f.). *Kissimmee intermodal parking garage* [Página web]. Recuperado el 10 de diciembre de 2026, de https://www.kissimmee.gov/Services/Parking-Transportation/Parking/Downtown-Parking-Options/Kissimmee-Intermodal-Parking-Garage',
  'Central Florida Commuter Rail Commission [CFCRC]. (2018, 30 de agosto). *Paquete de la reunión de la comisión* [Documento de reunión; incluye el informe trimestral de avance de FDOT, abril–junio de 2018]. https://corporate.sunrail.com/wp-content/uploads/2018/08/CFCRC-Meeting-Materials-08-30-18-1.pdf',
  'Central Florida Commuter Rail Commission [CFCRC]. (2023, 27 de julio). *Paquete de la reunión de la comisión* [Documento de reunión]. https://corporate.sunrail.com/wp-content/uploads/2023/07/CFCRC-7-27-23_1.pdf',
  'Central Florida Commuter Rail Commission [CFCRC]. (2024, 25 de abril). *Paquete de la reunión de la comisión* [Documento de reunión]. https://corporate.sunrail.com/wp-content/uploads/2024/04/CFCRC-4-25-24.pdf',
  'Central Florida Commuter Rail Commission [CFCRC]. (2025, 23 de octubre). *Paquete de la reunión de la comisión* [Documento de reunión]. https://corporate.sunrail.com/wp-content/uploads/2025/10/CFCRC-10-23-2025.pdf',
  'Central Florida Commuter Rail Commission [CFCRC]. (2026, 17 de septiembre). *Paquete de la reunión de la comisión* [Documento de reunión; estacionamiento de junio a agosto de 2026, p. 51]. https://corporate.sunrail.com/wp-content/uploads/2026/09/CFCRC-9-17-2026_Final.pdf',
  'Código de Regulaciones Federales, 23 C.F.R. partes 450 y 490 (planificación y medidas de desempeño).',
  'de Mast, J. y Lokkerbol, J. (2012). An analysis of the Six Sigma DMAIC method from the perspective of problem solving. *International Journal of Production Economics, 139*(2), 604–614. https://doi.org/10.1016/j.ijpe.2012.05.035',
  'El-Geneidy, A., Grimsrud, M., Wasfi, R., Tétreault, P. y Surprenant-Legault, J. (2014). New evidence on walking distances to transit stops: Identifying redundancies and gaps using variable service areas. *Transportation, 41*(1), 193–210.',
  'Federal Highway Administration [FHWA]. (s. f.). *Employment impacts of highway infrastructure investment*. U.S. Department of Transportation. Recuperado el 9 de diciembre de 2026, de https://www.fhwa.dot.gov/policy/otps/pubs/impacts/index.cfm',
  'Federal Transit Administration [FTA]. (s. f.). *National Transit Database: perfiles anuales y datos mensuales de agencia (SunRail)* [Base de datos]. https://www.transit.dot.gov/ntd',
  'Federal Transit Administration [FTA]. (2011, 19 de agosto). Final policy statement on the eligibility of pedestrian and bicycle improvements under federal transit law. *Federal Register, 76*(161), 52046–52053. https://www.federalregister.gov/d/2011-21273',
  'Federal Transit Administration [FTA]. (2019). *Central Florida Commuter Rail Transit Project, Phase I; Orlando, FL: Before-and-after study* [Informe]. https://www.transit.dot.gov/before-and-after-studies',
  'Federal Transit Administration [FTA]. (2020). *Predicted versus actual impacts of Capital Investment Grants projects – 2020: Capital cost and ridership* [Informe]. https://www.transit.dot.gov/sites/fta.dot.gov/files/2021-08/Predicted-vs-Actual-Impacts-of-CIG-Projects-2020.pdf',
  'Federal Transit Administration [FTA]. (2024). *Annual agency profile: Central Florida Regional Transportation Authority (LYNX), NTD ID 40035* [Perfil anual, National Transit Database]. https://www.transit.dot.gov/sites/fta.dot.gov/files/transit_agency_profile_doc/2024/40035.pdf',
  'Florida Department of Transportation [FDOT]. (2024). *Estudio de alternativas del corredor (TCAR), Sunshine Corridor* [Informe].',
  'Florida Department of Transportation / SunRail [FDOT/SunRail]. (s. f.). *SunRail GTFS* [Conjunto de datos]. https://corporate.sunrail.com/gtfs/google_transit.zip',
  'Flyvbjerg, B. (2006). From Nobel Prize to project management: Getting risks right. *Project Management Journal, 37*(3), 5–15.',
  'Gu, W., Amini, Z. y Cassidy, M. J. (2016). Exploring alternative service schemes for busy transit corridors. *Transportation Research Part B: Methodological, 93*, 126–145. https://doi.org/10.1016/j.trb.2016.07.010',
  'Institute of Electrical and Electronics Engineers [IEEE]. (2024). *IEEE standard for smart energy profile application protocol* (Norma IEEE 2030.5-2023). https://standards.ieee.org/ieee/2030.5/11216/',
  'International Electrotechnical Commission [IEC]. (2018). *Systems interface between customer energy management system and the power management system – Part 10-1: Open automated demand response* (Norma IEC 62746-10-1:2018). https://webstore.iec.ch/publication/26267',
  'International Electrotechnical Commission [IEC]. (2026). *Communication networks and systems for power utility automation – All parts* (Serie IEC 61850:2026 SER). https://webstore.iec.ch/en/publication/6028',
  'Kikuchi, S. y Vuchic, V. R. (1982). Transit vehicle stopping regimes and spacings. *Transportation Science, 16*(3), 311–331. https://doi.org/10.1287/trsc.16.3.311',
  'Land Transport Authority. (2019). *Land Transport Master Plan 2040*.',
  'Lee, P.-C. y DiNitto, D. M. (2027). Centering disability in transportation justice: A review and future research agenda. *Transportation Research Interdisciplinary Perspectives, 41*, 102363. https://doi.org/10.1016/j.trip.2026.102363',
  'LYNX (Central Florida Regional Transportation Authority). (s. f.). *LYNX GTFS* [Conjunto de datos]. http://gtfsrt.golynx.com/gtfsrt/google_transit.zip',
  'Jorge R. Mendoza A. (2026a). *Coherencia espaciamiento–tiempo en un corredor de tren de cercanías: calibración de un modelo clásico con datos públicos* (Versión 1.3) [Borrador]. CC BY-NC 4.0.',
  'Jorge R. Mendoza A. (2026b). *Cuando los problemas colisionan: un marco para detectar, dimensionar y asignar responsables a problemas híbridos en organizaciones con cambios concurrentes* (Versión 1.7) [Documento de trabajo]. CC BY-NC-ND 4.0. DOI pendiente.',
  'MetroPlan Orlando. (2025). *2050 Metropolitan Transportation Plan* [Adoptado el 10 de diciembre de 2025].',
  'MetroPlan Orlando y Florida State University [FSU]. (2018, noviembre). *Transit-oriented development & SunRail riders: What\'s the connection?* [Informe]. MetroPlan Orlando.',
  'Montgomery, D. C. (2020). *Introduction to statistical quality control* (8.ª ed.). John Wiley & Sons.',
  'Moore Ede, W., Brosseau, J., Otter, D. y Matthews, J. (2012). *Rail capacity improvement study for commuter operations* (FTA Report No. 0037). Federal Transit Administration. https://www.transit.dot.gov/sites/fta.dot.gov/files/FTA_Report_No._0037.pdf',
  'National Academies of Sciences, Engineering, and Medicine. (2026). *Transit capacity and quality of service manual* (4.ª ed.; TCRP Research Report 262) [Borrador previo a la publicación; paginación de esa versión]. The National Academies Press. https://doi.org/10.17226/29449',
  'Office of Management and Budget [OMB]. (2003, 17 de septiembre). *Circular A-4: Regulatory analysis* [Restablecida en febrero de 2025 al revocarse la revisión de 2023].',
  'Open Charge Alliance. (2025). *Open Charge Point Protocol 2.0.1* (Edición 4) [Norma técnica]. https://openchargealliance.org/new-editions-of-the-ocpp-2-1-and-2-0-1-now-available/',
  'Pigman, A. y Nichols, F. (2026). *Through-running regional rail* (TCRP Research Results Digest, proyecto A-47). The National Academies Press. https://doi.org/10.17226/29479',
  'Schwartz, E. (2026). *No such thing as free parking: Construction costs in 17 U.S. cities* [Informe, con datos de costos de 2025 de Rider Levett Bucknall]. UCLA Center for Parking Policy. https://rosap.ntl.bts.gov/view/dot/89105',
  'SunRail. (2017, 10 de julio). *DeBary park & ride lot expansion complete* [Comunicado de prensa]. https://sunrail.com/?p=14537',
  'SunRail. (2026a, 13 de julio). *SunRail monthly ridership by station FY 2026* [Cifras preliminares, julio de 2025 a junio de 2026]. https://sunrail.com/wp-content/uploads/2026/07/SunRail-Monthly-Ridership-By-Station-Monthly-FY-2026.pdf',
  'SunRail. (2026b). *SunRail monthly ridership by station FY 2027* [Cifras preliminares; se usan julio a septiembre de 2026; documento que se actualiza cada mes]. Recuperado el 10 de diciembre de 2026, de https://sunrail.com/wp-content/uploads/2026/11/SunRail-Monthly-Ridership-By-Station-Monthly-FY-2027-1.pdf',
  'Southern California Association of Governments [SCAG]. (2024). *Connect SoCal 2024: Regional transportation plan / sustainable communities strategy*.',
  'Transit Cooperative Research Program [TCRP]. (2003–2013). *Traveler response to transportation system changes handbook* (3.ª ed.; TCRP Report 95; caps. 3, 6, 9, 10, 11, 12, 15, 16 y 17). Transportation Research Board. https://www.trb.org/Publications/TCRPReport95.aspx',
  'Transit Cooperative Research Program [TCRP]. (2012). *Guidelines for providing access to public transportation stations* (TCRP Report 153). Transportation Research Board.',
  'Ulak, M. B., Ozguven, E. E., Horner, M. W., Weaver, L., Puente, J., Crute, J., Smith, D. J., Duncan, M. y Whitton, E. (2022). Ridership dynamics and characteristics of potential riders of a transit system: The SunRail of Central Florida. *Transportation Research Interdisciplinary Perspectives, 16*, 100720. https://doi.org/10.1016/j.trip.2022.100720',
  'U.S. Census Bureau. (s. f.-a). *American Community Survey, tablas B08301, B08136, B08134 y B25070; 5 años 2019–2023 y 1 año 2024* [Conjunto de datos]. https://data.census.gov',
  'U.S. Census Bureau. (s. f.-b). *LEHD Origin-Destination Employment Statistics (LODES), versión 8, Florida* [Conjunto de datos]. https://lehd.ces.census.gov/data/',
  'U.S. Department of Energy, U.S. Department of Transportation, U.S. Department of Housing and Urban Development y U.S. Environmental Protection Agency. (2023). *The U.S. national blueprint for transportation decarbonization*.',
  'U.S. Department of Transportation [USDOT]. (s. f.). *Better Utilizing Investments to Leverage Development (BUILD) grant program*. Recuperado el 9 de diciembre de 2026, de https://www.transportation.gov/BUILDgrants',
  'U.S. Department of Transportation [USDOT]. (2024, noviembre). *Benefit–cost analysis guidance for discretionary grant programs* (actualización 2025). Office of the Secretary. https://www.transportation.gov/sites/dot.gov/files/2024-11/Benefit%20Cost%20Analysis%20Guidance%202025%20Update%20%28Final%29.pdf',
  'U.S. Government Accountability Office [GAO]. (2023, 10 de abril). *Capital Investment Grants program: Cost predictions have improved, but the pandemic complicates assessing ridership predictions* (GAO-23-105479). https://www.gao.gov/products/gao-23-105479',
  'Votran. (2025). *SunRail* [Página web]. Recuperado el 28 de noviembre de 2026, de https://www.votran.org/commuter-assistance/sunrail.stml',
  'Vuchic, V. R. (2005). *Urban transit: Operations, planning, and economics*. John Wiley & Sons.',
  'Vuchic, V. R. y Newell, G. F. (1968). Rapid transit interstation spacings for minimum travel time. *Transportation Science, 2*(4), 303–339. https://doi.org/10.1287/trsc.2.4.303',
  'WGI. (2024). *Parking structure cost outlook for 2024* [Informe]. https://publications.wginc.com/parking-structure-cost-outlook-for-2024',
];
B.push(...REFS(REFLIST));

// ---------- Anexo A ----------
B.push(H1('Anexo A. Procedimientos operativos estándar (SOP)'));
B.push(P('Los siete procedimientos convierten las reglas del §10 en pasos repetibles. La Figura A1 muestra cómo se encadenan: todo empieza con SOP-01 y termina con SOP-07; los procedimientos intermedios se usan según lo que pida la línea. Cada SOP (Tablas A1 a A7) indica objetivo, disparador, responsable, entradas, pasos, salida y control.'));
B.push(...FG('e2_figA1_sops', 6.3, 'A1', 'Mapa de los procedimientos del Anexo A.', 'SOP-06 solo se usa en la línea E2.3, con la Etapa 1 publicada y el DOI de la v1.7 asignado. Fuente: elaboración propia a partir de las Tablas A1 a A7.'));
const SOP = (n, title, rows) => { B.push(...TC(n, title)); B.push(TABLE(['Campo', 'Contenido'], rows, [1.6, 7.8], { size: 16, keep: false })); B.push(SRC('procedimiento operativo del proyecto (elaboración propia).')); };
SOP('A1', 'SOP-01 · Retomar una línea de la reserva', [
  ['Objetivo', 'Reabrir una línea de la Etapa 2 sin perder trazabilidad ni reintroducir errores ya corregidos.'],
  ['Disparador', 'Se cumple el criterio de entrada de la línea (Tabla 3).'],
  ['Responsable', 'Autor; Claude como apoyo.'],
  ['Entradas', 'Sección de la línea en este compendio; Tabla 14; documentos del Anexo B; índice maestro vigente.'],
  ['Pasos', '1. Confirmar el criterio de entrada; si no se cumple, no empezar.\n2. Verificar en el índice maestro que no haya versiones posteriores a las del Anexo B.\n3. Revisar la Tabla 2 antes de reutilizar cualquier cifra.\n4. Hacer el FODA visual y el flujograma de la línea (§10).\n5. Abrir el registro afirmación–evidencia de la línea.\n6. Trabajar con las reglas del §10 desde el primer borrador.'],
  ['Salida', 'Plan de la línea con FODA, flujograma y registro afirmación–evidencia abierto.'],
  ['Control', 'Ninguna cifra sin etiqueta de estado ni fuente; ninguna cifra de la Tabla 2 sin justificación.'],
]);
SOP('A2', 'SOP-02 · Incorporar o actualizar una cifra', [
  ['Objetivo', 'Que toda cifra nueva sea pública, reproducible y etiquetada.'],
  ['Disparador', 'Un dato nuevo o una actualización de fuente (ACS, GTFS, NTD, CFCRC, costos).'],
  ['Responsable', 'Claude calcula; el autor aprueba.'],
  ['Entradas', 'Dirección y fecha de la fuente, recuperable sin credenciales.'],
  ['Pasos', '1. Verificar que la fuente cumple la regla de fuentes (§10).\n2. Descargar y archivar una instantánea; calcular su huella digital (SHA-256).\n3. Calcular con script versionado, no a mano.\n4. Asignar etiqueta de estado (Tabla 1) y grado de fuente (P1–S2).\n5. Expresar la cifra con su margen y su lectura en tres preguntas.\n6. Registrarla en la columna numérica y en el registro de KPIs si aplica.'],
  ['Salida', 'Cifra con fuente, huella, script, etiqueta y lectura.'],
  ['Control', 'Otra persona puede reproducirla con la instantánea y el script; la cifra coincide con la columna numérica.'],
]);
SOP('A3', 'SOP-03 · Retirar o reintroducir una cifra', [
  ['Objetivo', 'Que ninguna cifra desaparezca ni reaparezca sin explicación.'],
  ['Disparador', 'Una cifra resulta sin derivación, contradictoria o superada; o se propone volver a usar una retirada.'],
  ['Responsable', 'Autor decide; Claude registra.'],
  ['Pasos', '1. Registrar la decisión con fecha en el índice maestro.\n2. Añadir la cifra a la Tabla 2 con lugar, razón y fecha.\n3. Buscar la cifra en todos los documentos vigentes y sustituirla o rotularla RETIRADO.\n4. Para reintroducirla: documentar qué cambió (fuente nueva, derivación) y pasar por SOP-02.'],
  ['Salida', 'Tabla 2 y registro de decisiones actualizados.'],
  ['Control', 'La búsqueda de la cifra en los documentos vigentes no devuelve usos sin rótulo.'],
]);
SOP('A4', 'SOP-04 · Solicitud de registros públicos', [
  ['Objetivo', 'Obtener datos por nodo (L2) solo por la vía pública de registros abiertos.'],
  ['Disparador', 'Etapa 1 publicada y necesidad de los datos listados en §5.'],
  ['Responsable', 'Autor.'],
  ['Pasos', '1. Redactar la solicitud en nombre propio, al amparo de la ley de registros públicos de Florida (capítulo 119 de los Estatutos de Florida; confirmar con asesoría).\n2. Pedir solo lo listado en §5: capacidades, definición de ocupación, transbordos, origen de pasajeros.\n3. Registrar fecha de envío, respuesta y costo.\n4. Archivar la respuesta como fuente pública y pasarla por SOP-02.'],
  ['Salida', 'Datos por nodo archivados con fecha y huella.'],
  ['Control', 'Ningún dato procede de información de acceso restringido; la solicitud y la respuesta quedan archivadas.'],
]);
SOP('A5', 'SOP-05 · Correr el kit en una segunda ciudad', [
  ['Objetivo', 'Probar que el método funciona fuera de Orlando sin reajustarlo.'],
  ['Disparador', 'Kit publicado con DOI.'],
  ['Responsable', 'Autor con Claude.'],
  ['Pasos', '1. Elegir el corredor (Tampa o Jacksonville) y fijar por escrito, antes de calcular, que los cortes 5/10/15% no se cambian.\n2. Descargar GTFS y NTD del corredor (SOP-02).\n3. Calcular τ y L; declarar v y B con su nivel de evidencia.\n4. Correr los scripts del kit y verificar las huellas de la tabla de archivos del artículo.\n5. Comparar con Orlando: distribución por segmento, índice y sensibilidad.'],
  ['Salida', 'Corrida completa y nota comparativa.'],
  ['Control', 'Los cortes no cambiaron; las huellas de los scripts coinciden.'],
]);
SOP('A6', 'SOP-06 · Preparar el insumo UMTP para el cribado previo de cambios', [
  ['Objetivo', 'Entregar al cribado del §11.3 de la v1.7 una lista ordenada de cambios planificados del corredor, sin reproducir el marco.'],
  ['Disparador', 'Etapa 1 publicada y DOI de la v1.7 asignado.'],
  ['Responsable', 'Autor.'],
  ['Pasos', '1. Listar los cambios planificados del corredor con fuente pública (planes de la MPO, estudios del FDOT, actas de la CFCRC).\n2. Para cada cambio, registrar fecha prevista, zona afectada y función responsable (planificación, financiamiento, operación, uso del suelo, regulación).\n3. Añadir las señales del DMAIC disponibles (alertas K55, deriva K56, incumplimientos K35/K36).\n4. Aplicar el cribado siguiendo la v1.7 directamente, citándola por sección.\n5. Devolver los resultados al DMAIC solo como hipótesis (§6.3).'],
  ['Salida', 'Insumo del cribado y lista de hipótesis para la fase Analizar.'],
  ['Control', 'Ningún texto, tabla ni figura de la v1.7 reproducido; ninguna entidad nombrada como responsable; ninguna cifra del cribado en un KPI.'],
]);
SOP('A7', 'SOP-07 · Versionar y archivar', [
  ['Objetivo', 'Conservar el valor evolutivo y la evidencia de autoría.'],
  ['Disparador', 'Cierre de cualquier SOP anterior o cambio de este compendio.'],
  ['Responsable', 'Claude prepara; el autor guarda la copia local.'],
  ['Pasos', '1. Subir la versión del documento o dato (v0.x → v0.x+1) sin borrar la anterior.\n2. Registrar el cambio en el índice maestro y en el Anexo C si afecta a este compendio.\n3. Actualizar el Anexo B si cambia la última versión de un documento fuente.\n4. Guardar copia en Word y PDF en la carpeta local del autor.\n5. Hacer la revisión final del documento (estructura, índices, coherencia de tablas y figuras con el texto).'],
  ['Salida', 'Nueva versión archivada en el proyecto y en el disco local.'],
  ['Control', 'Índices y numeración actualizados; el registro de auditoría explica cada cambio.'],
]);

// ---------- Anexo B ----------
B.push(H1('Anexo B. Inventario de documentos fuente (última versión)'));
B.push(P('Todos los archivos están en el proyecto UMTP (carpeta `claude/` salvo indicación). Las versiones superadas siguen en el proyecto como evidencia de autoría; la Tabla B1 indica cuál es la vigente.'));
B.push(...TC('B1', 'Documentos fuente por línea'));
B.push(TABLE(['Línea', 'Documento (última versión)', 'Contenido'], [
  ['Control', 'UMTP_stage_plan_v0.2_es.md', 'Plan de etapas y líneas E2.1–E2.6'],
  ['Control', 'UMTP_master_index_v0.2(_es).md; UMTP_consistency_audit_v0.2_es.md; UMTP_numeric_spine_v0.1.json (r2)', 'Índice, auditoría y columna numérica'],
  ['Control', 'UMTP_refocus_plan_v0.1.md; UMTP_source_audit_v0.2.md', 'Reenfoque al CMP; auditoría de fuentes'],
  ['E2.1', 'UMTP_corridor_baseline_v0.1.json; UMTP_corridor_ring_tracts_v0.1.json; UMTP_corridor_commute_time_baseline_v0.1.json', 'Línea base y anillos'],
  ['E2.1', 'UMTP_measurement_design_v0.1.json; UMTP_national_reference_B08301_2024.json', 'Diseño DiD; referencia nacional'],
  ['E2.1', 'UMTP_test1_competitiveness_v0.1.json; UMTP_commute_time_KPI_design_v0.1.md', 'Prueba 1 y diseño K51'],
  ['E2.1', 'UMTP_gtfs_access_screening_v0.3.json; UMTP_network_access_sampling_design_v0.1.json', 'Cribado GTFS; muestreo en red'],
  ['E2.1', 'UMTP_ridership_by_station_FY24_FY26_v0.1.json; UMTP_sunrail_station_register_v0.1.json', 'Pasajeros por estación; registro de estaciones'],
  ['E2.2', 'UMTP_parking_utilization_2023_v0.1.json; UMTP_bus_connectivity_access_screen_v0.1.json; UMTP_train_level_access_estimate_v0.1.json', 'Estacionamiento, bus y acceso'],
  ['E2.2', 'UMTP_STCI_access_variant_Q_v0.1.json; UMTP_STCI_airport_sensitivity_v0.1.json; UMTP_STCI_LODES_station_evidence_v0.1.json; UMTP_STCI_CFCRC_2024-04 y 2025-10_access_evidence_v0.1.json', 'Variantes y evidencia'],
  ['E2.3', 'UMTP_collide_v1.7_fit_assessment_v0.1_es.md; umtp_collide_v17_rerun.py', 'Encaje y repetición con la v1.7'],
  ['E2.3', 'UMTP_ripple_pilot_pass1.json; UMTP_elicitation_protocol_v0.1.json; UMTP_elicitation_instrument_R1.md; UMTP_elicitation_analysis.py.md', 'Piloto v1.0 y elicitación (internos)'],
  ['E2.3', 'UMTP_archetype_program_scale_v0.5.json; UMTP_reference_class_review_v0.2.json; UMTP_CIG_PvA_2020_dataset_v0.1.json; UMTP_SWOT_v1.1 y verificación v1.2', 'Arquetipo, clase de referencia y FODA'],
  ['E2.4', 'UMTP_master_kpi_register_v0.5.json; UMTP_kpi_conflict_resolutions_v0.1.md; UMTP_STCI_functional_kpi_guide_v1.0(_es).md', 'Registro de KPIs y guía'],
  ['E2.4', 'UMTP_capital_decisions_v0.3.md; UMTP_capital_schedule_v0.1.json; UMTP_FSIP_scenarios_v0.3.json', 'Capital y escenarios'],
  ['E2.4', 'UMTP_K27_sizing_framework_v0.1.json; UMTP_derivation_cards_v0.4.json; UMTP_node_catchment_programme_annex_v0.3.md; UMTP_node_table_template_v0.2.json', 'K27, tarjetas, captación y plantilla de nodos'],
  ['E2.5', 'UMTP_Module1_v1.4.docx; UMTP_AIIP_Module_3_rev1.docx (raíz); UMTP_M3_benchmark_verification_v0.1.md', 'Módulos 1 y 3'],
  ['E2.5', 'UMTP_integration_review_v0.1.md; UMTP_constraint_axis_crosswalk_v0.1.json; UMTP_chapter_fix_log_v0.1.md; UMTP_annex_STCI_*.md (12)', 'Revisión, cruce y anexos'],
  ['E2.5', 'UMTP_comparative_assessment_v0.1.md', 'Evaluación comparativa'],
  ['Este compendio', 'umtp_stage2_reserve_content_es.js; umtp_stage2_compendium_figures.py; umtp_stage2_figD1_levers.py; umtp_stage2_pages.py; make_e2_v12.py; make_e2_v13.py; make_e2_v14.py', 'Constructor, figuras, índices y parches 1.1 → 1.4'],
], [1.0, 5.0, 3.4], { size: 15, keep: false }));
B.push(SRC('inventario de archivos del proyecto (elaboración propia).'));   // patch ab

// ---------- Anexo C ----------
B.push(H1('Anexo C. Registro de auditoría y de cambios de versión'));
B.push(P('Auditoría de estructura, correlación y coherencia hecha el 23 de noviembre de 2026 sobre la versión 1.0. Severidad: alta (cifra o regla incorrecta o riesgo de pérdida de evidencia), media (coherencia o trazabilidad), baja (forma). La Tabla C1 registra cada hallazgo y su corrección.'));
B.push(...TC('C1', 'Hallazgos de la auditoría y correcciones aplicadas'));
B.push(TABLE(['#', 'Hallazgo en v1.0', 'Sev.', 'Corrección en v1.1'], [
  ['1', '§7.1 atribuía la regla Cpk > 1.33 a K35/K36 sin distinguir: K35 es un puntaje 0–100; K36 es la regla Cpk', 'Alta', 'Separadas en §7.1 con sus valores (≥80/≥90/≥95; Cpk inferior > 1.33 al 90%; ≈1.72 con 18 puntos)'],
  ['2', 'GTFS de LYNX con vigencia hasta el 12-dic-2026 no señalado', 'Alta', 'Tabla 13 y primer pendiente de la Tabla 14'],
  ['3', '«61 entradas» del registro de KPIs no verificable', 'Media', 'Sustituido por K01–K56 y K57–K59 propuestos'],
  ['4', 'Correlación de rangos 0.04 no reproducible con los datos del archivo', 'Media', 'Recalculada: 0.06 (n = 31; p = 0.76); 0.12 sin Orlando. Pendiente corregir el archivo'],
  ['5', 'Tablas de material E2.2, calificaciones y pendientes sin mención en el texto antes de aparecer', 'Media', 'Cada tabla y figura se cita antes de su aparición'],
  ['6', 'Índice como campo de Word, vacío fuera de Word; sin índice de tablas ni de figuras', 'Media', 'Índices estáticos de contenido, tablas y figuras con página'],
  ['7', 'Fuentes solo como archivos internos; bibliografía sin claves', 'Media', 'Bibliografía con claves [R#] citadas en el texto; documentos internos en el Anexo B'],
  ['8', 'Valor futuro no tratado; evaluación comparativa antes de las reglas', 'Media', 'Nueva §11 (posición y valor) después de las reglas (§10)'],
  ['9', 'Procedimientos dispersos («cómo retomar» con seis pasos)', 'Media', 'Anexo A con SOP-01 a SOP-07 y Figura A1'],
  ['10', 'Tabla 2 remitía a §6.3 para la saturación', 'Baja', 'Remite a §6.2'],
  ['11', 'Figura 2: dependencia de E2.6 solo en el pie', 'Baja', 'Rotulada dentro de la caja E2.6'],
  ['12', 'Figura 1: «ago–sep 2026» sin archivo fechado que lo respalde', 'Baja', 'Rotulado «hasta sep 2026» con nota en el pie'],
  ['13', 'Glosario sin DMAIC, FODA, K35/K36/K51/K55/K56, SOP', 'Baja', 'Añadidos y ordenados alfabéticamente'],
  ['14', 'Tabla del inventario sin número', 'Baja', 'Numerada como Tabla B1'],
  ['15', 'Títulos de CEA, APTA y costos de estacionamiento citados como si estuvieran verificados', 'Baja', 'Marcados «título a verificar» en la Bibliografía'],
  ['16', 'Empleos de D1: «≈93,000»', 'Baja', 'Precisado a 93,600 (7.2 × 13,000)'],
], [0.4, 3.9, 0.7, 4.4], { size: 15, keep: false }));
B.push(SRC('registro de auditoría y de versiones del proyecto (elaboración propia).'));   // patch ab
B.push(P('Comprobaciones sin hallazgo: las cifras de las Tablas 4, 5 y 7 y de la figura de escenarios FSIP de entonces coinciden con sus archivos fuente; el crecimiento de pasajeros (5,297 ÷ 3,883 = 1.364) y los empleos de D1 se recalcularon; la numeración de tablas y figuras sigue el orden de lectura; ninguna sección incluye asuntos personales del autor ni reproduce expresión de la v1.7.'));
B.push(P('La versión 1.2 (24 de noviembre de 2026) agrega material sin cambiar ninguna cifra de la 1.1. La Tabla C2 registra los cambios.'));
B.push(...TC('C2', 'Cambios de la versión 1.1 a la 1.2'));
B.push(TABLE(['#', 'Cambio', 'Dónde', 'Motivo'], [
  ['1', 'Nueva sección «Por qué importa saber dónde estamos»', '§11.5', 'Explicitar la cadena señal → prediseño → decisión y los beneficios como motivación, sin atribuirlos al STCI'],
  ['2', 'Catálogo referencial de palancas de servicio y conexión, con Figura D1 y Tabla D1', 'Anexo D', 'Lista genérica de opciones para adaptar en cada ciudad, sin recomendación'],
  ['3', 'Siete referencias nuevas (R25–R31) en orden alfabético, con claves estables', 'Bibliografía', 'Sustento de §11.5 y del Anexo D'],
  ['4', 'Glosario: alimentador; expreso por zonas y paradas alternas; prediseño conceptual', 'Glosario', 'Definir los términos nuevos'],
  ['5', 'Artículo citado en su versión 1.3', 'R12; Tabla 14; Anexo B', 'Coherencia con los documentos vigentes'],
], [0.4, 4.0, 1.6, 3.4], { size: 15, keep: false }));
B.push(SRC('registro de auditoría y de versiones del proyecto (elaboración propia).'));   // patch ab
B.push(P('La versión 1.3 (27 de noviembre de 2026) agrega dos fuentes halladas en la búsqueda de antecedentes, sin cambiar ninguna cifra. La Tabla C3 registra los cambios.'));
B.push(...TC('C3', 'Cambios de la versión 1.2 a la 1.3'));
B.push(TABLE(['#', 'Cambio', 'Dónde', 'Motivo'], [
  ['1', 'Revisión sobre discapacidad y justicia en el transporte (R32)', '§11.5; Anexo D, fila «Caminata accesible»', 'Respaldar con fuente el argumento de equidad, que solo se apoyaba en la ADA'],
  ['2', 'Estudio de la FTA sobre capacidad de cercanías (R33)', 'Anexo D, filas «Expreso por zonas» y «Paradas alternas»', 'Efecto del espaciamiento en la velocidad; expreso y paradas alternas como alternativas'],
  ['3', 'Claves R32 y R33 en orden alfabético', 'Bibliografía', 'Mantener claves estables'],
], [0.4, 4.0, 2.2, 2.8], { size: 15, keep: false }));
B.push(SRC('registro de auditoría y de versiones del proyecto (elaboración propia).'));   // patch ab
B.push(P('La versión 1.4 (28 de noviembre de 2026) cierra los pendientes que el artículo v1.3 dejó en este compendio y agrega tres fuentes. La Tabla C4 registra los cambios.'));
B.push(...TC('C4', 'Cambios de la versión 1.3 a la 1.4'));
B.push(TABLE(['#', 'Cambio', 'Dónde', 'Motivo'], [
  ['1', 'Presupuesto de acceso en auto: 10 min (antes «sin fijar»); la fila a pie agrega la misma fuente', 'Tabla 8; R35', 'Dato de captación de SunRail ya usado en el artículo v1.3'],
  ['2', 'B pasa a nivel L1 en la descripción del STCI; mezcla de acceso de la FTA por mercado', '§5; R34', 'Coherencia con el artículo v1.3 (parches g e i)'],
  ['3', 'Tabla 6: variante OD, uso de estacionamientos 2026, definición de uso de 2018, capacidades oficiales y mezcla de acceso', '§5, Tabla 6; R2, R34, R36', 'Material nuevo de la revisión de fuentes del 28 de noviembre'],
  ['4', 'Solicitud de registros públicos acotada a lo que sigue sin publicarse', '§5', 'Pedir solo lo que falta'],
  ['5', 'Claves R34 a R36 en orden alfabético', 'Bibliografía', 'Mantener claves estables'],
], [0.4, 4.0, 2.2, 2.8], { size: 15, keep: false }));
B.push(SRC('registro de auditoría y de versiones del proyecto (elaboración propia).'));   // patch ab

B.push(P('La versión 1.5 (7 de diciembre de 2026) adopta la norma APA (7.ª edición) como estándar de configuración, igual que el artículo de la Etapa 1. La Tabla C5 registra los cambios y la Tabla C6 da la equivalencia entre las claves [R#] de las tablas anteriores de este anexo y las citas autor–fecha.'));
B.push(...TC('C5', 'Cambios de la versión 1.4 a la 1.5'));
B.push(TABLE(['#', 'Cambio', 'Dónde', 'Motivo'], [
  ['1', 'Maquetación APA: Arial 11, doble espacio, sangría de 0.5 in, título abreviado en el encabezado y número de página', 'Todo el documento', 'Norma APA como estándar (decisión D19)'],
  ['2', 'Tablas y figuras: número en negrita y título en cursiva arriba; descripción de la figura como «Nota.» debajo; tablas solo con filas horizontales', 'Todas las tablas y figuras', 'APA 7.10–7.28'],
  ['3', 'Citas autor–fecha en lugar de claves [R#]; autores institucionales con su sigla en la primera cita', 'Todo el texto; columna «Ref.» de la Tabla D1', 'APA 8.10–8.22'],
  ['4', 'Bibliografía pasa a Referencias: orden alfabético, una entrada por obra (CFCRC, FTA/GAO, GTFS y costos de estacionamiento estaban agrupados), «s. f.» en obras sin fecha', 'Referencias', 'APA 9.1–9.47'],
  ['5', 'Tablas C5 y C6', 'Anexo C', 'Conservar la trazabilidad de las claves anteriores'],
], [0.4, 4.0, 2.2, 2.8], { size: 15, keep: false }));
B.push(SRC('registro de auditoría y de versiones del proyecto (elaboración propia).'));   // patch ab
B.push(...TC('C6', 'Equivalencia entre claves anteriores y citas APA'));
B.push(TABLE(['Clave hasta v1.4', 'Cita en la v1.5 (autor, año)'], [
  ['R1', 'American Public Transportation Association [APTA], 2026'],
  ['R2', 'Central Florida Commuter Rail Commission [CFCRC], 2023; Central Florida Commuter Rail Commission [CFCRC], 2024; Central Florida Commuter Rail Commission [CFCRC], 2025'],
  ['R3', 'Council of Economic Advisers, 2011, citado en Federal Highway Administration [FHWA], s. f.'],
  ['R4', 'El-Geneidy et al., 2014'],
  ['R5', 'U.S. Department of Energy et al., 2023'],
  ['R6', 'Federal Transit Administration [FTA], s. f.'],
  ['R7', 'Federal Transit Administration [FTA], 2020; U.S. Government Accountability Office [GAO], 2023'],
  ['R8', 'Flyvbjerg, 2006'],
  ['R9', 'Florida Department of Transportation [FDOT], 2024'],
  ['R10', 'Florida Department of Transportation / SunRail [FDOT/SunRail], s. f.; LYNX, s. f.'],
  ['R11', 'Land Transport Authority, 2019'],
  ['R12', 'Mendoza A., 2026a'],
  ['R13', 'Mendoza A., 2026b'],
  ['R14', 'MetroPlan Orlando, 2025'],
  ['R15', 'Office of Management and Budget [OMB], 2003'],
  ['R16', 'Pedestrian and Bicycle Information Center, citado en California Department of Transportation [Caltrans], 2016'],
  ['R17', 'Transit Cooperative Research Program [TCRP], 2012'],
  ['R18', 'U.S. Census Bureau, s. f.-a'],
  ['R19', 'U.S. Census Bureau, s. f.-b'],
  ['R20', 'U.S. Department of Transportation [USDOT], 2024'],
  ['R21', 'Southern California Association of Governments [SCAG], 2024'],
  ['R22', '23 C.F.R. partes 450 y 490'],
  ['R23', 'Vuchic y Newell, 1968'],
  ['R24', 'Schwartz, 2026; WGI, 2024'],
  ['R25', 'Gu et al., 2016'],
  ['R26', 'Kikuchi y Vuchic, 1982'],
  ['R27', 'Vuchic, 2005'],
  ['R28', 'TCRP, 2003–2013'],
  ['R29', 'National Academies of Sciences, Engineering, and Medicine, 2026'],
  ['R30', 'Pigman y Nichols, 2026'],
  ['R31', 'Americans with Disabilities Act [ADA], 1990'],
  ['R32', 'Lee y DiNitto, 2027'],
  ['R33', 'Moore Ede et al., 2012'],
  ['R34', 'Federal Transit Administration [FTA], 2019'],
  ['R35', 'MetroPlan Orlando y Florida State University [FSU], 2018'],
  ['R36', 'Ulak et al., 2022'],
  ['R37', 'U.S. Department of Transportation [USDOT], s. f.'],
], [1.6, 7.8], { size: 15, keep: false }));
B.push(SRC('elaboración propia a partir de las Referencias de este compendio.'));   // patch ab
B.push(P('La versión 1.6 (9 de diciembre de 2026) adopta la licencia del artículo de la Etapa 1 e iguala su estructura de cierre con la de ese artículo, a pedido del autor. La Tabla C7 registra los cambios.'));
B.push(...TC('C7', 'Cambios de la versión 1.5 a la 1.6'));
B.push(TABLE(['#', 'Cambio', 'Dónde', 'Motivo'], [
  ['1', 'Licencia CC BY-NC 4.0 para el texto y PolyForm Noncommercial 1.0.0 para el software, con permiso adicional de uso libre para el sector público y académico de EE. UU. (11-dic-2026; sustituye a CC BY 4.0 + MIT del 10-dic-2026, que a su vez sustituyó a CC BY-SA 4.0) en portada, pie de página y avisos legales', 'Portada; pie; Avisos legales', 'Misma licencia que el artículo de la Etapa 1'],
  ['2', 'Avisos legales con los nueve apartados del artículo, adaptados', 'Avisos legales', 'Misma estructura en ambos documentos'],
  ['3', 'Glosario trasladado al final, con las páginas donde aparece cada término', 'Glosario de términos técnicos', 'Misma estructura de cierre que el artículo; consulta más rápida'],
  ['4', 'Índice de obras citadas con tipo de fuente y páginas', 'Índice de obras citadas', 'Localizar en qué parte del análisis se apoya cada obra'],
  ['5', 'Brand et al. (2015) en las referencias', 'Referencias', 'Fuente de la taxonomía CRediT citada en los avisos legales'],
  ['6', 'Montgomery (2020) y de Mast y Lokkerbol (2012) como fuente del DMAIC y del mínimo de capacidad de 1.33', '§1.1; Glosario', 'Sustento verificable del método'],
  ['7', 'Ocho fichas «a verificar» comprobadas y reescritas (APTA, Caltrans, CEA, FTA, OMB, UCLA, GAO, WGI)', 'Referencias; §7.2; §7.3; Tabla C6', 'Ninguna ficha sin verificar'],
  ['8', 'CEA citada a través de FHWA (s. f.); la ficha anterior remitía a un informe de 2009 que da otra cifra ($92,000 por empleo-año)', '§7.2; §7.3', 'Cita correcta del valor central de 13,000'],
  ['9', 'APTA (2026): el factor de 41,400 se describe con su alcance (efecto anual al 2045; 13,400 por el gasto)', '§7.3', 'Evitar comparar constructos distintos'],
  ['10', 'La tasa de 3.5% del FSIP ya no se atribuye a la Circular A-4, que fija 3% y 7%', '§7.3', 'Corrección de una atribución errónea'],
  ['11', 'VPN de $340 mil millones, rangos por escenario y tasa de 3.5% retirados; la Figura 4 muestra ahora resultados verificados de FTA (2020)', '§7.3; Figura 4; Tabla 2', 'Un dato sin origen verificable no se usa'],
  ['12', 'Ficha de la guía BCA del USDOT corregida (publicada en noviembre de 2024, actualización 2025, §4.3) y nueva ficha del programa BUILD', '§7.3; §8; Referencias', 'Fecha y sección verificables'],
  ['13', 'Redacción de independencia general; asuntos personales del autor fuera del cuerpo', '§2; §10; §11; Tabla 14; Anexos A y B; Glosario', 'Asuntos del autor fuera del cuerpo del documento'],
  ['14', 'Dos beneficios de §11.5 sin fuente retirados (acceso a empleo y distribución del crecimiento)', '§11.5', 'Toda afirmación con fuente'],
  ['15', 'Velocidades de acceso supuestas (4, 15 y 20 mph) sustituidas por velocidades publicadas (3, 13.5 y 26.6 mph); valores de la Tabla 6 recalculados (variante Q 57.3, variante P 39.1, aeropuerto 41.8–43.6); bicicleta a 10 mph y auto a 26.6 mph con fuente en la Tabla 8; caminata citada al manual de capacidad y calidad del transporte público, 4.ª ed. (2026)', '§5; Tabla 6; Tabla 8; Referencias', 'Un dato sin origen verificable no se usa'],
  ['16', 'Manual de capacidad y calidad del transporte público, 4.ª ed. (2026): radio en bicicleta 1.0–1.25 mi observado y 2.4–4.5 mi calculado (antes 2–3 mi, cita de segunda mano); respaldo del radio a pie de 0.5 mi; fuente del umbral de frecuencia de 30 min; comparador del radio en auto', '§4.4; §7.4; Tabla 8', 'Sustituir citas de segunda mano por una obra vigente con página'],
], [0.4, 4.2, 2.2, 2.6], { size: 15 }));
B.push(SRC('registro de auditoría y de versiones del proyecto (elaboración propia).'));   // patch ab
B.push(P('La revisión del 10 de diciembre de 2026 aplica una auditoría de los dos documentos, revisada a su vez por una meta-auditoría. Ninguna cifra principal cambia. La Tabla C8 registra los cambios.'));
B.push(...TC('C8', 'Cambios de la revisión del 10 de diciembre de 2026'));
B.push(TABLE(['#', 'Cambio', 'Dónde', 'Motivo'], [
  ['1', 'Capacidad de Kissimmee: 400 plazas (City of Kissimmee, s. f.); DeBary 486 citada a SunRail (2017); retirados 398 + 40 y los mínimos de Tupperware y Poinciana', 'Tabla 6; Tabla 2', 'Dato de SunRail solo con fuente pública y citable'],
  ['2', 'Costo central ×1.18 = $8.5 mil millones (antes 8.4)', '§7.2', 'Error aritmético'],
  ['3', 'Empleos de la fase 1 separados por escenario: 3,900–22,100 antes de sobrecostos; 35,000 con el tope de $2.7 mil millones', '§7.3', 'El tope anterior no correspondía al rango de capital citado'],
  ['4', 'Fuente de la Tabla 7: Schwartz (2026); velocidad del bus de LYNX citada a FTA (2024)', '§5; Tabla 7; Referencias', 'Citas que no coincidían con su ficha'],
  ['5', 'Correlación de rangos 0.06 corregida en el archivo fuente; pendiente cerrado', '§4.3; Tabla 14', 'Trazabilidad'],
  ['6', '«Mejores áreas» pasa a «áreas con mayor uso del transporte público»; Denver rotulada en la Figura 3', 'Tabla 5; Figura 3', 'Coherencia con la Figura 3'],
  ['7', 'Seis comparadores: FTA (2020) y GAO (2023) cuentan como uno; cita duplicada de 23 C.F.R. corregida', '§11.1; Tabla 11', 'Coherencia'],
  ['8', 'Glosario: siglas sin definir agregadas; L0–L3 igual que el artículo; aviso sobre Hub-S/M/L', 'Glosario', 'Regla de siglas y coherencia entre documentos'],
  ['9', 'Fuente en las notas de las Figuras 2 y A1', 'Figuras 2 y A1', 'Toda tabla y figura con su fuente en APA'],
], [0.4, 4.6, 1.8, 2.6], { size: 16, keep: false }));
B.push(SRC('auditoría y meta-auditoría del 10 de diciembre de 2026 (UMTP_auditoria_STCI_E2_v1.0_es.md, elaboración propia).'));

// ---------- Anexo D ----------
B.push(H1('Anexo D. Catálogo referencial de palancas de servicio y conexión'));
B.push(...BOX('Carácter de este anexo', [
  '**Es** una lista, sin orden de preferencia, de opciones de servicio y de conexión que describe la literatura técnica de transporte público. Cada fila indica qué entrada del STCI toca y qué habría que estudiar antes de considerarla.',
  '**No es** una recomendación para ningún corredor, agencia ni operador, y ninguna opción se evalúa aquí. Su encaje depende de la vía, la flota, la demanda, los costos, la equidad de acceso, el marco legal y la decisión de quien tenga competencia. Eso corresponde a un prediseño conceptual, fuera del alcance del UMTP en su etapa actual.',
  '**Referencias.** Cada fila remite a una fuente de alcance general (columna «Ref.»; datos completos en Referencias). Se indica sección solo cuando se verificó su título; las demás remisiones son al capítulo o a la obra. La fila sin referencia verificada lo dice.',
]));
B.push(P('**Cómo usarlo.** (1) Partir de una señal del STCI confirmada con datos de nivel L2 o superior. (2) Identificar qué entrada la explica: espaciamiento s, tiempo por parada τ, longitud del viaje L, velocidad de acceso v o presupuesto de acceso B (artículo; Mendoza A., 2026a, §2.2). (3) Ubicar en la Figura D1 las familias que actúan sobre esa entrada. (4) Revisar en la Tabla D1 qué exige estudiar cada opción. (5) Llevar las candidatas a un prediseño con los especialistas de la ciudad y del operador. La columna «fuera del modelo» recuerda que la frecuencia, el horario, la tarifa y la información también influyen en la retención de usuarios y el STCI no los mide.'));
B.push(...FG('e2_figD1_levers', 6.4, 'D1', 'Familias de palancas y entradas del STCI que tocan.', 'Elaborado por el autor a partir de la Tabla D1.'));
B.push(P('Las familias combinan entre sí: un patrón expreso (A) suele requerir transbordos coordinados (B) y alimentadores en las estaciones que deja de servir (C). La Tabla D1 detalla cada opción.'));
B.push(...TC('D1', 'Catálogo referencial de opciones (sin orden de preferencia)'));
B.push(TABLE(['Familia', 'Opción', 'En qué consiste', 'Entrada del STCI', 'Qué exige estudiar', 'Ref.'], [
  ['A. Patrones de parada', 'Todas las paradas (local)', 'Cada tren se detiene en todas las estaciones; es la base del modelo', 'τ, L', 'Referencia de comparación', 'Vuchic y Newell (1968)'],
  ['A', 'Expreso por zonas', 'Un tren sirve un grupo de estaciones y sigue sin parar hasta el destino principal; otro sirve el grupo siguiente', 'τ por viaje; separa viajes largos y cortos (L)', 'Capacidad de vía y puntos de adelantamiento; flota; frecuencia resultante en cada estación', 'Vuchic (2005), §2.4; Gu et al. (2016); Moore Ede et al. (2012)'],
  ['A', 'Paradas alternas', 'Trenes alternos se saltan estaciones alternas; las estaciones principales las sirven todos', 'τ', 'Espera más larga donde para la mitad de los trenes; información al usuario', 'Vuchic (2005), §2.4; Gu et al. (2016); Moore Ede et al. (2012)'],
  ['A', 'Expreso y local combinados', 'Servicios expresos y locales en el mismo corredor', 'τ, L', 'Adelantamientos, regularidad, demanda por tramo', 'Gu et al. (2016)'],
  ['A', 'Parada a solicitud', 'El vehículo se detiene solo si alguien sube o baja; más común en bus', 'τ en estaciones de baja demanda', 'Seguridad operativa y reglas de la agencia', 'Kikuchi y Vuchic (1982)'],
  ['B. Frecuencia y horario', 'Más frecuencia y regularidad', 'Menos espera y menos dependencia del horario', 'Fuera del modelo (espera)', 'Costo operativo, flota, tripulación', 'TCRP (2003–2013), cap. 9'],
  ['B', 'Más horas de servicio', 'Noche o fin de semana: amplía los viajes que el sistema cubre', 'Fuera del modelo (demanda)', 'Ventanas de mantenimiento, costos', 'TCRP (2003–2013), cap. 9'],
  ['B', 'Transbordos coordinados', 'Horarios de bus y tren ajustados para reducir la espera de conexión', 'v del acceso en bus', 'Coordinación entre agencias, confiabilidad', 'Vuchic (2005), §4.4; TCRP (2003–2013), cap. 9'],
  ['C. Acceso y alimentadores', 'Bus alimentador', 'Rutas cortas que llevan a la estación desde su área', 'v, B', 'Demanda del área, frecuencia del alimentador', 'TCRP (2003–2013), cap. 10; TCRP (2012)'],
  ['C', 'Enlace directo a un polo', 'Servicio sin paradas entre la estación y un generador de viajes (aeropuerto, hospital, campus, centro de empleo)', 'v en esa estación', 'Volumen del polo; coincidencia con los horarios del tren', 'TCRP (2012)'],
  ['C', 'Estacionamiento y zona de ascenso y descenso', 'Acceso en auto propio o llevado por otra persona', 'v (auto), B', 'Ocupación (umbral de 90%), costo por plaza, uso del suelo', 'TCRP (2003–2013), cap. 3; TCRP (2012)'],
  ['C', 'Bicicleta', 'Estacionamiento seguro, bicicleta a bordo, bicicleta compartida', 'v, B', 'Espacio a bordo, seguridad vial en el área', 'TCRP (2003–2013), cap. 16; TCRP (2012)'],
  ['C', 'Caminata accesible', 'Rutas directas, cruces seguros y accesibilidad para personas con discapacidad', 'v (distancia en red)', 'Red peatonal real, obras viales, cumplimiento de la ADA', 'TCRP (2003–2013), cap. 16; TCRP (2012); ADA (1990); Lee y DiNitto (2027)'],
  ['C', 'Transporte a demanda y paratránsito', 'Vehículos que se piden por viaje dentro de una zona, incluido el paratránsito de la ADA', 'v, B', 'Costo por viaje, área de servicio, reglas de la ADA', 'TCRP (2003–2013), cap. 6; National Academies of Sciences, Engineering, and Medicine (2026), cap. 7'],
  ['C', 'Micromovilidad y vehículos automatizados', 'Patinetes y bicicletas eléctricas; lanzaderas automatizadas en fase de prueba', 'v en el último tramo', 'Regulación local, seguridad, madurez tecnológica', 'Sin referencia verificada en esta revisión'],
  ['D. Corredor y red', 'Bus expreso o de paradas limitadas paralelo', 'Bus con pocas paradas entre zonas residenciales y centros de empleo', 'L (viajes largos); complementa al tren', 'Carriles preferentes; complemento o competencia con el tren', 'Gu et al. (2016)'],
  ['D', 'Servicio pasante', 'Trenes que cruzan el centro y continúan, en lugar de terminar en él', 'L; transbordos', 'Capacidad en el centro, confiabilidad', 'Pigman y Nichols (2026)'],
  ['D', 'Modo de corta distancia', 'Tranvía, monorriel o sistema automatizado de distribución en el centro o entre polos cercanos', 'v en el último tramo; red', 'Selección de modo, costo de capital, demanda', 'Vuchic (2005), caps. 11–12'],
  ['E. Estaciones', 'Reubicar, añadir o consolidar', 'Cambia el espaciamiento directamente', 's, B', 'Prediseño completo: demanda, cobertura, equidad, permisos y revisión ambiental', 'Vuchic (2005), cap. 5; Vuchic y Newell (1968)'],
  ['F. Suelo, información y tarifa', 'Desarrollo junto a las estaciones', 'Más viviendas y empleos cerca de las estaciones', 'Distribución de la demanda (fuera del modelo)', 'Planificación local; riesgo de desplazamiento', 'TCRP (2003–2013), caps. 15 y 17'],
  ['F', 'Información y tarifa integrada', 'Facilita planificar y combinar servicios', 'Fuera del modelo', 'Integración entre agencias', 'TCRP (2003–2013), caps. 11 y 12'],
], [1.1, 1.3, 2.1, 1.2, 1.7, 2.0], { size: 14, keep: false }));
B.push(SRC('Fuentes por fila en la última columna; datos completos en Referencias. Clasificación por familia y por entrada del STCI: elaboración propia. Umbral de 90% de ocupación: TCRP (2012).'));


// ---------- Glosario ----------
B.push(PB());
B.push(H1('Glosario de términos técnicos'));
B.push(P('Términos técnicos, siglas y palabras de uso poco común en el documento, en orden alfabético. La última columna da las páginas donde aparece el término (las tres primeras).'));
B.push(TABLE(['Término', 'Significado en este documento', 'Págs.'], CL.gloss([
  ['ACS', 'American Community Survey (Oficina del Censo de EE. UU.). Tablas B08301 (medio de transporte al trabajo), B08136 y B08134 (tiempo de viaje), B25070 (renta frente a ingreso).'],
  ['ADKAR', 'Modelo de gestión del cambio en cinco pasos: conciencia, deseo, conocimiento, capacidad y refuerzo (en inglés, awareness, desire, knowledge, ability, reinforcement).'],
  ['Alimentador', 'Servicio (bus, lanzadera, transporte a demanda) que lleva pasajeros a una estación desde su área. Anexo D, familia C.'],
  ['Anillo 1 / Anillo 2', 'Tractos censales a 0.5 mi / 2 mi de los 19 nodos del corredor, congelados en la línea base.'],
  ['BCA', 'Análisis beneficio–costo según la guía del USDOT (versión 2025).'],
  ['BIL / IRA', 'Bipartisan Infrastructure Law (2021) e Inflation Reduction Act (2022): leyes federales de EE. UU. que financian programas de transporte y energía.'],
  ['BRT', 'Bus rapid transit: autobús de tránsito rápido, con carril o prioridad propios.'],
  ['CBSA', 'Core-Based Statistical Area: área metropolitana definida por la Oficina de Administración y Presupuesto de EE. UU. (Orlando: 36740).'],
  ['CEA', 'Council of Economic Advisers: Consejo de Asesores Económicos de la Presidencia de EE. UU.'],
  ['CFCRC', 'Central Florida Commuter Rail Commission; publica paquetes de reunión con datos de SunRail.'],
  ['CIG', 'Capital Investment Grants: programa de subvenciones de capital de la FTA para proyectos de transporte público.'],
  ['CMP', 'Protocolo de medición del corredor (Corridor Measurement Protocol). Línea E2.1.'],
  ['Cpk', 'Índice de capacidad de proceso. 1.33 es el mínimo recomendado para un proceso existente (Montgomery, 2020). Regla de puerta K36: límite inferior del intervalo > 1.33 con 90% de confianza.'],
  ['D1–D4', 'Restricciones del Módulo 1: Concentración, Brecha modal, Bloqueo (lock-in) y Penalización climática.'],
  ['DiD', 'Diferencia en diferencias: cambio en el grupo tratado menos cambio en el de comparación (Angrist y Pischke, 2009, cap. 5).'],
  ['DMAIC', 'Definir, Medir, Analizar, Mejorar, Controlar: ciclo de mejora de procesos de Six Sigma (Montgomery, 2020, cap. 2) y columna metodológica del UMTP.'],
  ['Expreso por zonas / paradas alternas', 'Patrones de parada: un tren sirve un grupo de estaciones y sigue sin parar hasta el destino principal / trenes alternos se saltan estaciones alternas. Anexo D, familia A.'],
  ['FODA', 'Fortalezas, Oportunidades, Debilidades y Amenazas (44 factores en el Módulo 1).'],
  ['FSIP', 'Módulo de impacto social y financiero del plan original (escenarios económicos).'],
  ['GTFS', 'Formato público de horarios de transporte (General Transit Feed Specification).'],
  ['Hub-S / Hub-M / Hub-L', 'Familia modular de hubs: pequeño, mediano (con estacionamiento estructurado) y grande (con instalación de transbordo de bus). No confundir con el artículo STCI, donde las mismas siglas son tamaños de estación por distancia al centro que fijan la velocidad de acceso por defecto.'],
  ['IEC / IEEE / OCPP / OpenADR', 'Normas abiertas de energía citadas en el REITP: IEC 61850 (redes de comunicación para la automatización de sistemas eléctricos; IEC, 2026), IEEE 2030.5 (perfil de energía inteligente para recursos energéticos distribuidos; IEEE, 2024), OCPP 2.0.1 (protocolo de carga de vehículos eléctricos; Open Charge Alliance, 2025) y OpenADR 2.0b (respuesta automatizada a la demanda; IEC, 2018).'],
  ['K01, K35, K36, K51, K55, K56', 'KPI modal; puntaje de cumplimiento de puerta; capacidad Cpk; razón de tiempo transporte público / auto; STCI; monitor de deriva del STCI.'],
  ['L0–L3', 'Niveles de evidencia por parámetro, como en el artículo STCI (Tabla 3): L0 supuesto o valor por defecto; L1 dato público regional o de toda la agencia; L2 dato público por estación; L3 observado en campo, en espacios públicos, con método documentado.'],
  ['LODES', 'Datos de origen y destino de empleo de la Oficina del Censo (LEHD).'],
  ['MOE', 'Margen de error al 90% que publica la ACS.'],
  ['MPO', 'Metropolitan planning organization: organización metropolitana de planificación del transporte (en Orlando, MetroPlan Orlando).'],
  ['Nodos del corredor (19)', 'Las 17 estaciones de SunRail, la terminal del Auto Train de Amtrak en Sanford y la estación de Brightline en el aeropuerto internacional de Orlando (terminal C).', '19 nodos'],
  ['NTD', 'National Transit Database de la Federal Transit Administration (FTA).'],
  ['OD', 'Par origen–destino.'],
  ['P1 / P2 / S1 / S2', 'Grado de fuente: P1 oficial o primaria; P2 revisada por pares o institucional; S1 secundaria fiable; S2 solo puntero.'],
  ['PE / PD', 'Preliminary engineering / project development: entrada a ingeniería preliminar o a desarrollo del proyecto en el programa CIG.'],
  ['Prediseño conceptual', 'Estudio posterior a una señal del STCI que evalúa opciones con criterios técnicos, económicos, políticos, de viabilidad, de permisos y ambientales. Fuera del alcance del UMTP actual.'],
  ['REITP', 'Renewable Energy Integration & Technology Plan: módulo 4 (energía) del plan original.'],
  ['SEA, AIIP, SMNS, LCNF', 'Siglas de los módulos 2, 3, 5 y 6 del plan original (Tabla 9); su contenido se resume en la Tabla 9 y su texto está en el Anexo B.'],
  ['SOP', 'Procedimiento operativo estándar. Los de este documento están en el Anexo A.'],
  ['STCI', 'Índice de coherencia espaciamiento–tiempo (K55). Objeto del artículo de la Etapa 1.'],
  ['TCAR', 'Sigla del estudio de alternativas del corredor Sunshine de FDOT (2024), fuente del costo de la estación de intercambio (Tabla 7).'],
  ['TCRP', 'Transit Cooperative Research Program (Transportation Research Board).'],
  ['VPN / BCR', 'Valor presente neto / razón beneficio–costo.'],
], XR, XREG), [2.0, 6.2, 1.2], { size: 16, keep: false }));


// ---------- Índice de obras citadas (patch y) ----------
B.push(PB());
B.push(H1('Índice de obras citadas'));
B.push(P('Cada obra de las Referencias con su cita abreviada, el tipo de fuente y las páginas donde se cita, para localizar en qué parte del análisis se apoya cada una. Los datos completos están en «Referencias».'));
B.push(TABLE(['Obra (cita abreviada)', 'Tipo de fuente', 'Páginas donde se cita'], CL.works(REFLIST, 'es', XR, XREG), [3.0, 2.9, 3.4], { keep: false, size: 16 }));

// ---------- Avisos legales (patch y: misma licencia y misma estructura que el artículo STCI; modelo: Cuando los problemas colisionan v1.7) ----------
B.push(PB());
B.push(H1('Avisos legales y propiedad intelectual'));
B.push(LH2('Derechos de autor y autoría'));
B.push(P('© 2026 Jorge R. Mendoza A. Algunos derechos reservados conforme a la licencia que se indica a continuación. El autor afirma su derecho a ser identificado como autor de esta obra y a oponerse a un tratamiento despectivo de ella, en la medida en que esos derechos morales existan en la jurisdicción aplicable.'));
B.push(P('**Alcance de la reivindicación.** Los derechos de autor protegen la expresión de este documento: su texto, sus tablas, sus figuras y la selección y disposición de su contenido. No protegen las ideas, los métodos ni los sistemas, que cualquier persona sigue siendo libre de utilizar (17 U.S.C. §102(b)). Los métodos clásicos que aquí se citan (por ejemplo, Vuchic y Newell, 1968) pertenecen a sus autores y se citan como tales.'));
B.push(P('**Creación independiente.** El material fue desarrollado de forma independiente por el autor a partir de fuentes públicas (Referencias) y de sus documentos de trabajo (Anexo B). Cualquier semejanza con trabajos no citados es involuntaria; se agradecen los avisos sobre antecedentes relevantes.'));
B.push(LH2('Licencia'));
B.push(P('El texto, las tablas y las figuras de esta obra se distribuyen bajo la Licencia Creative Commons Atribución-NoComercial 4.0 Internacional (CC BY-NC 4.0), la misma del artículo de la Etapa 1 (Mendoza A., 2026a): https://creativecommons.org/licenses/by-nc/4.0/deed.es'));
B.push(P('Usted puede copiar, redistribuir y adaptar la obra en cualquier medio o formato con fines no comerciales, siempre que (a) otorgue el crédito correspondiente, (b) proporcione un enlace a la licencia, y (c) indique si hizo cambios. No puede sugerir que el autor lo respalda a usted o a su uso. La licencia no otorga derechos sobre marcas de terceros ni sobre las obras de terceros citadas. La licencia otorgada para una versión es irrevocable para esa versión. *Cuando los problemas colisionan* conserva su propia licencia (CC BY-NC-ND 4.0; Mendoza A., 2026b): este documento la cita por sección y no reproduce sus tablas, formularios ni procedimientos.'));
B.push(P('Los scripts citados en este compendio, como los del kit de réplica del artículo, y el software de la aplicación complementaria del autor se distribuyen bajo la licencia PolyForm Noncommercial 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0. Copyright (c) 2026 Jorge R. Mendoza A. El software se entrega «tal cual», sin garantía de ningún tipo.'));
B.push(LH2('Permiso adicional para el sector público y académico de EE. UU.'));
B.push(P('Además de esas licencias, el autor concede sin coste los siguientes permisos sobre esta obra, el marco que describe y su software.'));
B.push(P('**1. Entidades públicas.** Cualquier organismo de gobierno federal, estatal, tribal, territorial o local de los Estados Unidos, incluidas las agencias de transporte público y las autoridades públicas que estos creen («entidad pública»), y su personal en el ejercicio de sus funciones, puede usar, reproducir, adaptar y compartir la obra y su software para cualquier fin público, sin pago de tarifa ni regalía.'));
B.push(P('**2. Instituciones académicas.** Cualquier college o universidad acreditada, u organización pública de investigación, de los Estados Unidos puede hacer lo mismo para docencia, investigación y servicio público.'));
B.push(P('**3. Contratistas.** Un contratista o consultor solo puede usar la obra mientras presta servicios a una entidad pública o a una institución académica de las anteriores, y solo dentro del alcance de esos servicios. Puede cobrar sus propios servicios, pero no la obra: no puede cobrar por ella, sublicenciarla, venderla ni incorporarla a un producto comercial o a un servicio de software comercial en línea. Lo que entregue basado en la obra queda bajo estos mismos términos y debe citar al autor.'));
B.push(P('**4. Versiones comerciales.** Toda versión comercial, reventa o licencia pagada de la obra o de su software requiere un acuerdo escrito previo con el autor, incluida la versión comercial que una entidad pública quiera comprar a un tercero. Cualquier otro uso comercial, incluido el desarrollo de un producto o servicio por una empresa o ente privado, requiere también ese acuerdo. Contacto para acuerdos: mendozaantich@outlook.com.'));
B.push(P('**5. Cita.** Todo uso cita al autor como autor de la obra teórica y del software, con título, versión y DOI según «Cómo citar». La obra se entrega «tal cual», sin garantía de ningún tipo. El texto operativo de este permiso, en inglés, acompaña al kit de réplica (archivo LICENSE); esta versión es traducción de cortesía.'));
B.push(LH2('Cómo citar'));
B.push(P('Jorge R. Mendoza A. (2026). *Reserva de Etapa 2 del UMTP: compendio evolutivo del trabajo futuro que quedó fuera del artículo STCI* (Versión 1.6) [Documento de trabajo]. Identificador permanente (DOI): pendiente de asignación en el depósito. ORCID del autor: https://orcid.org/0009-0002-7380-9532'));
B.push(P('Cita en el texto (APA 7): (Mendoza A., 2026) o Mendoza A. (2026). Si se cita junto con otras obras del autor de 2026 (el artículo de la Etapa 1 o *Cuando los problemas colisionan*), se añade una letra al año (2026a, 2026b, 2026c) según el orden de la lista de referencias de quien cita.'));
B.push(LH2('Edición e idioma'));
B.push(P('La edición en español es la versión original y la única disponible. Si se prepara una edición en inglés, será una traducción del autor bajo la misma licencia y, ante una discrepancia, prevalecerá la edición en español, igual que en el artículo de la Etapa 1.'));
B.push(LH2('Uso de inteligencia artificial y contribuciones del autor'));
B.push(P('El trabajo fue concebido y dirigido por el autor. Un modelo de lenguaje (Claude, de Anthropic) asistió en la compilación, el cálculo, la auditoría, la redacción y el formato. El autor revisó el contenido y es el único responsable. El sistema de IA no es autor ni coautor.'));
B.push(P('**Contribuciones del autor** (taxonomía CRediT; Brand et al., 2015). Jorge R. Mendoza A.: conceptualización, metodología, análisis formal, investigación, curación de datos, validación, visualización, redacción del borrador original, revisión y edición, y administración del proyecto. La asistencia de IA apoyó la redacción, el formato y la generación de código bajo la dirección del autor; no ocupa ningún rol de contribución.'));
B.push(LH2('Obras de terceros y marcas'));
B.push(P('Las obras citadas se mencionan solo con fines de atribución y no se reproduce ninguna parte sustancial de ellas. SunRail, LYNX, Votran, Metra y los demás nombres de servicios, organismos y empresas pertenecen a sus titulares; «Claude» y «Anthropic» son marcas de Anthropic PBC. Su uso es descriptivo y no implica afiliación ni respaldo.'));
B.push(LH2('Exención y limitación de responsabilidad'));
B.push(P('Este documento se entrega «tal cual», sin garantía expresa ni implícita de ningún tipo, incluida la idoneidad para un fin particular. Ninguna cifra se afirma como hallazgo fuera de su etiqueta de estado (Tabla 1), y nada de lo que contiene constituye asesoramiento profesional, jurídico, financiero ni de ingeniería, ni una propuesta para ninguna agencia u operador, ni una evaluación de su desempeño. En la máxima medida permitida por la ley, el autor no responde de ninguna pérdida o daño derivado del uso de este documento o de la confianza depositada en él. Nada en este aviso excluye una responsabilidad que no pueda excluirse por ley.'));
B.push(LH2('Datos, confidencialidad y ausencia de respaldo'));
B.push(P('**Disponibilidad de datos.** Solo se usan fuentes públicas o publicadas por entes privados para uso público (Referencias); los documentos de trabajo se identifican en el Anexo B. No se usa información confidencial ni propietaria de ninguna organización.'));
B.push(P('**Ausencia de respaldo institucional.** Las opiniones y los métodos expresados son exclusivamente del autor. No representan la posición oficial de ninguna institución, agencia, empresa u organismo, y la mención de cualquiera de ellos no implica que haya revisado, aprobado o respaldado esta obra. Esta investigación no recibió subvención específica de ningún organismo de financiación de los sectores público, comercial o sin fines de lucro.'));
B.push(LH2('Comentarios, versión y registro'));
B.push(P('Se agradecen los comentarios, las correcciones y los avisos de atribución errónea o de antecedentes relevantes; podrán usarse en versiones futuras sin obligación alguna, y las contribuciones sustanciales se reconocerán con permiso de su autor.'));
B.push(P('Versión 1.6 (documento de trabajo) · 9 de diciembre de 2026; revisada el 17 de diciembre de 2026 · Depósito público y DOI: pendientes · Registro de derechos de autor: pendiente de decisión del autor. Los derechos sobre este documento se otorgan únicamente mediante las licencias CC BY-NC 4.0 (texto, tablas y figuras) y PolyForm Noncommercial 1.0.0 (software), con el permiso adicional descrito en «Licencia».'));
B.push(PB());
B.push(H1('Sobre el autor'));
B.push(P('Jorge R. Mendoza A. es profesional de operaciones y mejora de procesos, con más de 15 años de experiencia en varios sectores: mantenimiento ferroviario y de transporte público, manufactura, ingeniería civil, logística y consultoría de procesos, en Estados Unidos, España y Venezuela. Tiene la certificación Lean Six Sigma Green Belt y un Executive MBA, con certificaciones adicionales en análisis de datos, ciberseguridad y plataformas tecnológicas empresariales. ORCID: https://orcid.org/0009-0002-7380-9532.'));
B.push(P('Su línea principal de investigación es el Urban Mobility Transformation Plan (UMTP), un marco modular para mejorar la eficiencia y la viabilidad del transporte público en áreas metropolitanas de alta densidad de EE. UU. Su instrumento central, el STCI, es un diagnóstico reproducible del espaciamiento entre estaciones que compara cada segmento de un corredor con una banda de referencia publicada y gradúa la solidez de cada hallazgo frente a supuestos alternativos. Se ha aplicado como piloto en dos corredores de tren de cercanías, SunRail (Florida Central) y Rail Runner Express (Nuevo México), con datos públicos GTFS y de pasajeros. Los documentos y el software son de uso libre para las agencias públicas y las instituciones académicas de EE. UU.'));
B.push(P('También estudia los problemas híbridos: disrupciones que surgen de la interacción de cambios concurrentes dentro de una organización y de las que no responde ningún titular único. El marco resultante, *Cuando los problemas colisionan*, establece criterios verificables para declarar una colisión entre problemas, un lenguaje ordinal de dimensionamiento utilizable por no especialistas y reglas trazables de escalamiento y asignación de responsables. Lo acompaña una implementación de referencia en Python que reproduce cada regla, tabla y figura a partir de un conjunto de reglas con huella digital. El marco es un documento de trabajo, previo a la validación: el texto especifica un piloto retrospectivo que aún no se ha realizado.'));

// ---------- ensamblaje ----------
const C = [];
C.push(...COVER({
  title: 'Reserva de Etapa 2 del UMTP',
  subtitle: 'Compendio evolutivo del trabajo futuro que quedó fuera del artículo STCI: qué existe, en qué estado, de dónde viene, qué valor tiene y cómo retomarlo',
  alt: 'UMTP Stage 2 Reserve: an evolutionary compendium of the future work left outside the STCI article',
  affil: 'Florida, EE. UU. · ORCID https://orcid.org/0009-0002-7380-9532',
  series: 'Urban Mobility Transformation Plan (UMTP) · Etapa 2 · Documento de trabajo',
  version: 'Versión 1.6 · 9 de diciembre de 2026; revisada el 17 de diciembre de 2026 · Sustituye a la v1.5 (cambios en el Anexo C)',
  notice: '© 2026 Jorge R. Mendoza A. Licencia Creative Commons Atribución-NoComercial 4.0 Internacional (CC BY-NC 4.0), con permiso adicional de uso libre para el sector público y académico de EE. UU.; software bajo licencia PolyForm Noncommercial 1.0.0. Algunos derechos reservados. Ver «Avisos legales y propiedad intelectual» al final de este documento.'
}));
C.push(PB());   // title page alone; author note from page 2 (patch w)
C.push(...BOX('Nota del autor: qué es este documento y qué no es', [
  '**Es** el archivo ordenado de todo lo que el UMTP construyó hasta noviembre de 2026 y que no entró en el artículo de la Etapa 1 (Mendoza A., 2026a). Conserva cada línea con su última versión, su estado de evidencia, sus cifras, sus fuentes, su valor futuro y el procedimiento para retomarla.',
  '**No es** una publicación ni un conjunto de resultados. Ninguna cifra se afirma como hallazgo fuera de su etiqueta de estado (Tabla 1). Las cifras retiradas se registran para conservar la trazabilidad, no para usarse.',
  '**Independencia.** Esta investigación es de iniciativa propia, con financiación propia, y se realiza fuera de cualquier función laboral. Ninguna organización aportó información, datos, asesoramiento ni revisión distintos de los que publica para el público. Todos los datos utilizados son públicos y se citan en las Referencias.',
  '**Financiación.** Esta investigación no recibió subvención específica de ningún organismo de financiación de los sectores público, comercial o sin fines de lucro.',
  '**Intereses en competencia.** El autor ofrece licencias comerciales de esta obra y de su software, así como de *Cuando los problemas colisionan* y de su software de referencia (Seamwise). No declara otros intereses económicos relacionados con este trabajo.',
  '**Respaldo.** Las opiniones, los métodos y las conclusiones son exclusivamente del autor y no representan la posición oficial de ninguna institución, agencia, empresa u organismo. La mención de cualquiera de ellos no implica que haya revisado, aprobado o respaldado esta obra. La única asistencia recibida fue la de un modelo de lenguaje, Claude (Anthropic), en la redacción, estructuración, traducción, formato, scripts de cálculo, figuras, verificación y conciliación analítica; el autor revisó los resultados y es el único responsable del contenido.',
  '**Fuentes.** Públicas o publicadas por entes privados para uso público (Referencias). No contiene información interna de ninguna organización. Los archivos con prefijo UMTP_ que se citan en las líneas «Fuente:» son documentos de trabajo del autor, todavía no publicados; hasta su depósito con el kit de réplica, un tercero no puede verificarlos.',
  '**Obra del autor citada.** *Cuando los problemas colisionan* (v1.7) es una obra independiente con su propia licencia (CC BY-NC-ND 4.0). Aquí solo se cita por sección (§6).',
  '**Uso de inteligencia artificial.** Concebido y dirigido por el autor. Claude (Anthropic) asistió en la compilación, cálculo, auditoría y redacción. El autor revisó el contenido y es el único responsable.'
]));
C.push(PB());
C.push(IDXHEAD('Índice de contenido'));
REG.h.forEach(([lvl, t]) => C.push(IDX('', t, lvl)));
C.push(PB());
C.push(IDXHEAD('Índice de tablas'));
REG.t.forEach(([lab, t]) => C.push(IDX(lab, t, 2)));
C.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
C.push(IDXHEAD('Índice de figuras'));
REG.f.forEach(([lab, t]) => C.push(IDX(lab, t, 2)));
C.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
C.push(IDXHEAD('Índice de procedimientos (SOP)'));
REG.t.filter(([, t]) => t.startsWith('SOP-')).forEach(([lab, t]) => C.push(IDX(lab, t, 2)));
C.push(new Paragraph({ spacing: { after: 200 }, children: [] }));
C.push(IDXHEAD('Índice de avisos legales'));
REG.l.forEach(t => C.push(IDX('', t, 2)));
C.push(new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: 'Las páginas corresponden a la maquetación entregada (carta EE. UU.). Al final del documento, antes de los avisos legales, están el glosario de términos técnicos y el índice de obras citadas, con las páginas donde aparece cada término y cada obra.', size: 16, color: '5B6B74', italics: true })] }));
C.push(PB());
C.push(...B);

fs.writeFileSync(path.join(__dirname, 'index_keys.json'), JSON.stringify({ h: REG.h.map(x => key(x[1])), o: [...REG.t.map(x => x[1]), ...REG.f.map(x => x[1]), ...REG.l].map(key) }));
fs.writeFileSync(path.join(__dirname, 'e2_xref_in.json'), JSON.stringify({ ...XREG, cut: { refs: [key('Referencias'), key('Anexo A. Procedimientos operativos estándar (SOP)')], gloss: key('Glosario de términos técnicos'), works: key('Índice de obras citadas'), legal: key('Avisos legales y propiedad intelectual') } }));
build(L, C, path.join(__dirname, 'UMTP_Reserva_Etapa2_compendio_v1.6_es.docx'));
