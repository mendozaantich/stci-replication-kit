# STCI v1.3: guía de instalación y ejecución del kit de réplica

Esta guía corresponde al Anexo I del artículo (Mendoza A., 2026). Lleva al lector desde la descarga hasta reproducir las cifras del artículo y aplicar el instrumento a un corredor nuevo. La secuencia de trabajo de cada etapa está en los procedimientos por etapa (UMTP_STCI_SOP_por_etapa_v1.5_es.md, en esta misma carpeta): esta guía dice qué instalar y qué ejecutar; los SOP dicen en qué orden se decide cada paso y cómo se verifica.

## 1. Qué hace falta

- **Python 3** (probado con 3.11, 3.12 y 3.13). Los cálculos usan solo la biblioteca estándar: no hay que instalar paquetes.
- **Un navegador web** (Chrome, Edge, Firefox o Safari) para abrir la aplicación de fichas.
- Opcional, solo para redibujar las figuras: el paquete matplotlib (`pip install matplotlib`). No hace falta para reproducir las cifras.
- No hace falta conexión a internet para ejecutar el kit, salvo para descargar el GTFS de un corredor.

## 2. Descargar el kit

1. Abrir el registro del artículo en Zenodo (DOI en la portada del artículo) y descargar `UMTP_STCI_kit_v1.3.zip`.
2. Descomprimirlo. Queda una carpeta `UMTP_STCI_kit_v1.3`. Todo lo que sigue se ejecuta desde esa carpeta.

## 3. Instalar Python

- **Windows:** descargar el instalador de https://www.python.org/downloads/ y, en la primera pantalla, marcar «Add python.exe to PATH». El comando es `py`.
- **macOS:** descargar el instalador de la misma página. El comando es `python3`.
- **Linux:** suele venir instalado. El comando es `python3`.

Comprobar: abrir una terminal y escribir `py --version` (Windows) o `python3 --version`. Debe responder «Python 3.x».

## 4. Abrir una terminal en la carpeta del kit

- **Windows:** abrir la carpeta `UMTP_STCI_kit_v1.3` en el Explorador, escribir `cmd` en la barra de direcciones y pulsar Intro.
- **macOS:** clic derecho sobre la carpeta → Servicios → «Nuevo terminal en la carpeta».
- **Linux:** clic derecho dentro de la carpeta → «Abrir en una terminal».

## 5. Verificar el kit en un solo paso

```
py verify_kit.py          (Windows)
python3 verify_kit.py     (macOS y Linux)
```

El script comprueba la huella SHA-256 de cada archivo contra `MANIFEST_sha256.txt`, vuelve a calcular SunRail y la credibilidad, y compara con el artículo. Salida esperada:

```
1. Huellas / fingerprints (MANIFEST_sha256.txt)
  [OK] archivos que coinciden / matching files (…): 0
2. SunRail (sección 5 / section 5)
  [OK] STCI: 41.8
  [OK] en banda / debajo / encima (in / below / above): (3, 11, 2)
  [OK] Monte Carlo P5–P95: (33.4, 51.3)
3. Credibilidad y calidad del dato / credibility and data quality (sección 3 / section 3)
  [OK] grados R/P/C/F: (3, 1, 11, 1)
  [OK] FC, FA: (0.5, 0.25)
  [OK] DQ: 0.56
RESULTADO / RESULT: el kit reproduce el artículo / the kit reproduces the article
```

Tarda unos segundos. Si una línea dice DIFERENTE, ver la sección 10.

## 6. Reproducir el piloto del Rail Runner (Anexo H)

1. Descargar el GTFS de la dirección indicada en `fuentes_gtfs_manifest.json` y descomprimirlo en una carpeta, por ejemplo `gtfs_railrunner`.
2. Ejecutar `py verify_kit.py gtfs_railrunner` (o `python3 …`). Además de lo anterior, debe mostrar STCI 35.8, bandas (4, 8, 2) y DQ 0.5.

Las agencias reemplazan su GTFS con el tiempo. Si los resultados difieren, comprobar la huella SHA-256 del ZIP contra el manifiesto; si no coincide, usar una copia archivada de esa versión (por ejemplo, en el Wayback Machine).

## 7. Ejecutar cada etapa por separado (con los SOP)

| Etapa (SOP) | Qué ejecutar | Qué produce |
|---|---|---|
| 1 Configurar (SOP-E1) | Revisar `UMTP_STCI_node_parameter_sheet_v0.3.json` (entradas por estación) y `UMTP_STCI_L0_register_v1.0.json` | Variables con su nivel de evidencia |
| 2 Diagnosticar (SOP-E2) | `STCI_PAR=tcqsp python3 audit/stci_check_v14.py` (en Windows: `set STCI_PAR=tcqsp` y luego `py audit\stci_check_v14.py`) | Semáforo, STCI, Monte Carlo y variantes A–P en `audit/stci_check_tcqsp.json` |
| 3 Calibrar (SOP-E3) | `python3 audit/stci_egress_q_variants.py` y `python3 audit/stci_credibility_dq.py` | P1, P2, P3, grado, FC y DQ |
| 4 Auditar (SOP-E4) | `python3 audit/stci_threshold_sensitivity.py`; luego la aplicación de fichas (sección 9) | FA, sensibilidad de umbrales, revisión e historial |

Para la sensibilidad con las velocidades de FTA (2011), usar `STCI_PAR=fta`.

## 8. Aplicar el instrumento a un corredor nuevo

1. Seguir SOP-A («Carga de datos de otra ciudad») para reunir las fuentes: GTFS del operador, perfil anual del National Transit Database (NTD) y velocidades de acceso.
2. Copiar `audit/stci_corridor2_railrunner.py` con otro nombre, por ejemplo `audit/stci_corridor_micorredor.py`. Es la plantilla: lee cualquier GTFS. El resultado se guarda con el mismo nombre del script y extensión .json.
3. Editar en la copia solo estas líneas:
   - unidades de `shape_dist_traveled` (línea con `/ 1.609344`: quitar la división si el feed ya está en millas);
   - `route_type == '2'` (2 = tren; cambiar si el modo es otro);
   - `CEN`: coordenadas del centro o centros del corredor (sirven para asignar el tamaño de cada estación);
   - `NTD`: pasajero-milla y viajes no enlazados por año, del perfil NTD de la agencia (de ahí sale L);
   - `V`: velocidades de acceso por tamaño (a pie, bus y auto; la de bus, del NTD de la agencia local);
   - `q`: puntajes de calidad de cada entrada (sección 3.2 del artículo);
   - el texto `feed=` con la versión del GTFS.
4. Ejecutar `python3 audit/stci_corridor_micorredor.py carpeta_del_gtfs`.
5. Leer el resultado con SOP-E2 a SOP-E4. Comparar con otros corredores solo con los mismos umbrales y el mismo e_max (Anexo G); el STCI absoluto depende del tipo de corredor (Anexo H).

## 9. Abrir la aplicación de fichas

1. Abrir `app/UMTP_STCI_fichas_app_v0.5_es.html` (o `_en.html`) con doble clic. Funciona sin internet; sin conexión usa la tipografía del sistema.
2. Elegir el modo Técnica, Junta o Captura. Cada ficha indica su paso del SOP («Receta»).
3. El asistente A.1 a A.7 guía la carga de datos de una sesión según SOP-A.

Es un prototipo (versión 0.4): muestra las cifras del kit de SunRail y de su variante Q. No calcula el STCI de datos nuevos (los marca con ⟳): esos valores salen del script de la sección 8. La sesión de ejemplo no se guarda al cerrar el navegador; exportar con los botones CSV o JSON.

## 10. Problemas frecuentes

- **«python no se reconoce como comando»:** en Windows usar `py`; si tampoco funciona, reinstalar Python marcando «Add python.exe to PATH».
- **«No such file or directory» o «FileNotFoundError»:** la terminal no está en la carpeta del kit (sección 4).
- **Una huella no coincide:** el archivo cambió desde la publicación; volver a descargar el kit.
- **Cifras distintas en el Rail Runner:** otra versión del GTFS (sección 6).

## Licencia y cita

Software: PolyForm Noncommercial 1.0.0; documentos: CC BY-NC 4.0; ambos con el permiso adicional de uso libre para el sector público y académico de EE. UU. (archivo LICENSE). Cita: Jorge R. Mendoza A. (2026). *Coherencia espaciamiento–tiempo en un corredor de tren de cercanías: calibración de un modelo clásico con datos públicos* (Versión 1.3). Contacto: mendozaantich@outlook.com.
