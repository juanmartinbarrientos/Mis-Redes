# 🛠️ BLUEPRINT MAESTRO — Cómo Crear desde Cero un Bot Comercial con IA para Casas de Computación

> **Objetivo de este documento:**  
> Esta es una especificación técnica completa, autocontenida y **100% marca blanca** para volver a construir desde cero un ecosistema completo de preventa informática (unificación de proveedores Excel → búsqueda híbrida FTS5 + `sqlite-vec` → armador de PCs con compatibilidad y volatilidad → Telegram + WhatsApp Evolution API v2 → Panel Web Admin).  
> **Modo de uso recomendado:** Creá una carpeta nueva para el cliente, copiá este archivo adentro, completá la **Sección 1 (Datos del Cliente)** y pedile a tu agente de programación (Antigravity / Gemini / Cursor / Claude):  
> *«Construí el proyecto completo paso a paso siguiendo exactamente `BLUEPRINT_CREAR_BOT_INFORMATICA.md` con los parámetros de la Sección 1.»*

---

## 1. PARÁMETROS DE PERSONALIZACIÓN (COMPLETAR PARA CADA CLIENTE)

| Parámetro | Valor de Ejemplo (Cambiar por cliente) |
|---|---|
| `NOMBRE_EMPRESA` | `MiCasaComputacion` |
| `PREFIJO_SKU` | `MCC` (ej. `MCC-CMP-00001`) |
| `INSTANCIA_WHATSAPP` | `micasa_bot` |
| `EXCEL_MAESTRO` | `Catalogo_Unificado.xlsx` |
| `TC_INICIAL` | `1570.0` (ARS por USD) |
| `LISTAS_GANANCIA` | `L1 Transfer = Costo × 1.16`, `L1 Tarjeta = Costo × 1.23`, `L2 Directo = Costo × (1.10 / 0.95)`, `L3 Mayorista = Costo × (1.08 / 0.95)` |
| `RECARGO_CUOTAS` | `3 cuotas: 15%`, `6 cuotas: 25%`, `12 cuotas: 45%` |
| `UMBRAL_BLOQUEO_SUBA_COSTO_PCT` | `10` (% máximo de suba de costo antes de bloquear pedidos guardados) |
| `MAX_PROVEEDORES_SIN_LOGISTICA` | `3` |
| `COSTO_LOGISTICA_POR_PROVEEDOR` | `3500` (ARS) |

---

## 2. STACK TECNOLÓGICO Y DEPENDENCIAS

### A. Python (`requirements.txt`, Python 3.11+)
```txt
google-genai>=1.0.0,<2.0.0
python-telegram-bot[job-queue]>=21.0,<23.0
pandas>=2.2.0,<3.0.0
openpyxl>=3.1.2,<4.0.0
python-dotenv>=1.0.1,<2.0.0
flask>=3.0.0,<4.0.0
Pillow>=10.3.0,<12.0.0
numpy>=1.26.0
sqlite-vec>=0.1.6
```

### B. Infraestructura WhatsApp (`docker-compose.yml` — Evolution API v2)
- **Imagen oficial vigente:** `evoapicloud/evolution-api:latest` (puerto `8080`, integración `WHATSAPP-BAILEYS`).  
  *(No usar imágenes viejas como `atendai/evolution-api` que suelen dar errores de registro/pull.)*
- **Servicios acompañantes:** `postgres:15-alpine` (persistencia con `healthcheck`) y `redis:7-alpine` (`--appendonly yes`, caché de sesiones).
- **Red hacia Flask local:** agregar `extra_hosts: ["host.docker.internal:host-gateway"]` en `evolution_api` para que el webhook envíe eventos a `http://host.docker.internal:5000/webhook/whatsapp`.
- **Variables clave en `evolution_api`:** `AUTHENTICATION_API_KEY=${EVOLUTION_API_KEY}`, `LANGUAGE=es`, `DATABASE_PROVIDER=postgresql`, `CACHE_REDIS_ENABLED=true`, `WEBHOOK_GLOBAL_ENABLED=false` (el webhook se configura por instancia).

### C. Variables de Entorno (`.env.example`)
```env
# IA Google Gemini (SDK google-genai)
GEMINI_API_KEY=tu_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
GEMINI_EMBEDDING_MODEL=gemini-embedding-001

# Bot de Telegram
TELEGRAM_BOT_TOKEN=tu_token_botfather
ADMIN_USER_IDS=123456789
RESELLER_USER_IDS=
ALLOWED_USER_IDS=123456789

# Reglas comerciales y de riesgo
CUOTAS_3_PCT=15
CUOTAS_6_PCT=25
CUOTAS_12_PCT=45
UMBRAL_BLOQUEO_SUBA_COSTO_PCT=10
MAX_PROVEEDORES_SIN_LOGISTICA=3
COSTO_LOGISTICA_POR_PROVEEDOR=3500
RESUMEN_DIARIO_HORA=19:00

# Panel Admin Web (Flask)
PANEL_ADMIN_USER=admin
PANEL_ADMIN_PASS=clave_segura_autogenerada
PANEL_SECRET_KEY=
PANEL_HOST=0.0.0.0

# WhatsApp (Evolution API v2)
EVOLUTION_API_URL=http://127.0.0.1:8080
EVOLUTION_API_KEY=clave_secreta_evolution
EVOLUTION_INSTANCE_NAME=empresa_bot
EVOLUTION_WEBHOOK_URL=http://host.docker.internal:5000/webhook/whatsapp
EVOLUTION_POSTGRES_USER=evolution
EVOLUTION_POSTGRES_PASSWORD=clave_postgres_segura
ADMIN_WHATSAPP_NUMBERS=54911XXXXXXXX
```

---

## 3. ESTRUCTURA DEL PROYECTO

```text
proyecto_bot/
├── Catalogo_Unificado.xlsx         # Excel maestro de proveedores (3 hojas)
├── catalogo.db                     # SQLite (WAL) + FTS5 (catálogo activo)
├── embeddings_catalogo.db          # SQLite (WAL) + sqlite-vec (vec0)
├── hardware_specs.db               # SQLite (WAL) de fichas técnicas + cola de aprobación IA
├── historial_consultas.db          # SQLite (WAL) operativo (consultas, usuarios, pedidos, radar, WA)
├── Historial_Consultas_Bot.xlsx    # Excel sincronizado en segundo plano por hilo daemon
├── logos_usuarios/                 # Logos JPG/PNG cargados por vendedores para PDFs
├── backups/                        # Backups rotativos de SQLite y Excel
│
├── preparar_db.py                  # Fase 1: Ingesta Excel, FTS5, Radar, Dólar 4 fuentes y recálculo TC
├── historial_consultas.py          # Fase 2: SQLite WAL central, cola Excel async, usuarios, pedidos, WA
├── hardware_specs.py               # Fase 3: Fichas verificadas (9 rubros), compatibilidad (10 reglas), cola IA
├── enriquecer_specs_ia.py          # Fase 3b: Extractor offline Web + Gemini (temp=0, Cero Invención)
├── busqueda_hibrida.py             # Fase 4: Motor RRF (FTS5 + sqlite-vec fonético + Gemini Embeddings)
├── armador_pc.py                   # Fase 5: Armador guiado/natural, logística, recotizador y volatilidad
├── pdf_presupuesto.py              # Fase 5b: Generador PDF 1.4 puro Python (logo + cuotas)
├── agente_catalogo.py              # Fase 6: Agente IA multimodal + aislamiento de roles + fallback local
├── bot_telegram.py                 # Fase 7a: Bot Telegram IPv4 resiliente + carrito + compuerta pedidos
├── whatsapp_bridge.py              # Fase 7b: Blueprint Flask /webhook/whatsapp con anti-baneo y PDF
├── configurar_evolution.py         # Fase 7c: Alta automática de instancia, webhook y QR en Evolution API
├── panel_admin.py                  # Fase 8: Panel Web Flask (5 pestañas, Basic Auth + CSRF)
│
├── docker-compose.yml              # Evolution API + Postgres + Redis
├── iniciar_bot.bat / iniciar_panel.bat / iniciar_whatsapp.bat / enriquecer_specs.bat
├── Dockerfile / .dockerignore / requirements.txt / .env.example
```

---

## 4. ESQUEMAS DE LAS 4 BASES SQLITE (TODAS CON `WAL` + `busy_timeout=5000`)

### Regla Obligatoria de Concurrencia en TODOS los Módulos
Cada conexión SQLite debe abrirse mediante un helper unificado `conectar_sqlite(db_path, *, readonly=False, row_factory=False)`:
- En modo **lectura/escritura**: `sqlite3.connect(p, timeout=5.0)` → `PRAGMA journal_mode=WAL;` → `PRAGMA busy_timeout=5000;`.
- En modo **solo lectura** (`?mode=ro`, `uri=True`): `PRAGMA busy_timeout=5000;` → `try: PRAGMA journal_mode=WAL; except OperationalError: pass` → `PRAGMA query_only=ON;`.

### Base 1: `catalogo.db`
- `productos(id PK, proveedor, categoria, descripcion, marca_sku, iva_porcentaje, usd_base, costo_ars_iva, l1_transfer, l1_tarjeta, l2_directo, l3_mayorista, sku_dec, iva_confirmada, revisar_variacion, fecha_actualizacion, proveedor_lista_origen)` + índices B-Tree en `sku_dec`, `marca_sku`, `proveedor`, `categoria`, `costo_ars_iva`.
- `productos_fts`: tabla virtual `FTS5` externa (`content='productos'`, `content_rowid='id'`, `tokenize='unicode61 remove_diacritics 2'`) sobre `descripcion, marca_sku, sku_dec, categoria, proveedor` (limpiando etiquetas de disponibilidad como `[24hs]`/`[48hs]`).
- `excluidos(id PK, proveedor, descripcion, motivo, usd, costo)`.
- `resumen(id PK, concepto, valor_1, valor_2, valor_3, valor_4, valor_5)` (almacena `TC dólar...` en `valor_1`).

### Base 2: `embeddings_catalogo.db` (`sqlite-vec`)
- Cargar extensión con `conn.enable_load_extension(True); sqlite_vec.load(conn); conn.enable_load_extension(False)`.
- `vec_productos`: `USING vec0(producto_id INTEGER PRIMARY KEY, embedding float[256] distance_metric=cosine)` — vectores fonéticos + trigramas/tetragramas + tokens numéricos para el 100% del catálogo (rebuild local en ~4s, 0 cuota API).
- `vec_conceptos`: `USING vec0(concepto_id INTEGER PRIMARY KEY, embedding float[256] distance_metric=cosine)` — arquetipos semánticos de intención del cliente embebidos con `gemini-embedding-001` (`output_dimensionality=256`).
- `embeddings_cache(texto_hash TEXT PK, vector BLOB, fecha TEXT)` — caché SHA-256 persistente para documentos y consultas (0 re-cálculo en recargas).
- `indice_meta(clave TEXT PK, valor TEXT)`.

### Base 3: `hardware_specs.db`
- 9 tablas verificadas por `clave_modelo TEXT PK`: `specs_cpu`, `specs_motherboard`, `specs_ram`, `specs_ssd`, `specs_gabinete`, `specs_gpu`, `specs_psu`, `specs_monitor`, `specs_notebook`.
- `catalogo_specs_link(sku_dec PK, tipo_hardware, clave_modelo, descripcion_catalogo)`.
- `specs_manuales(sku_dec PK, tipo_hardware, clave_modelo, descripcion_catalogo, campos_json, fecha_actualizacion)` — nunca se borra en rebuild; se reaplica automáticamente al reconstruir.
- `specs_propuestas_pendientes(id PK, sku_dec UNIQUE, tipo_hardware, descripcion_catalogo, marca_sku, campos_json, fuentes_json, confianza, notas_ia, score_demanda, estado, fecha_extraccion, fecha_resolucion)` — cola aislada que **jamás** publica datos al bot hasta aprobación explícita en el Panel Web.

### Base 4: `historial_consultas.db`
- `historial_consultas(id PK, fecha_hora, chat_id, user_id, usuario, tipo, consulta, respuesta, tiempo_segundos)`
- `revendedores(user_id PK, nombre, fecha_alta, activo, lista_precio, descuento_pct, telefono)`
- `perfiles_usuario(user_id PK, marca, margen_pct, logo_path)`
- `palabras_excluidas(palabra PK, fecha_alta)` (semilla: `'outlet'`)
- `presupuestos_guardados(id PK, user_id, fecha, titulo, datos_json)` (conserva últimos 5 por usuario)
- `pedidos(id PK, codigo, fecha, user_id, usuario, estado, total_costo, total_l2, detalle_json)`
- `alertas_precio(id PK, user_id, termino, precio_base, fecha)`
- `busquedas_sin_stock(id PK, fecha, user_id, usuario, termino)`
- `plantillas_pc(id PK, nombre UNIQUE, plataforma, socket, tipo_ram, ram_gb, marca_mother, gama_mother, tipo_ssd, capacidad_ssd, tipo_gabinete, descripcion)`
- `radar_cambios(id PK, fecha, archivo_origen, total_productos_antes, total_productos_despues, total_bajadas, total_oportunidades, reporte_json)`
- `solicitudes_whatsapp(id PK, fecha, telefono, push_name, mensaje, estado, remote_jid)`
- `whatsapp_autorizados(id PK, telefono UNIQUE, nombre, rol, lista_precio, descuento_pct, activo, fecha_alta, notas)`
- `configuracion_sistema(clave PK, valor)` (guarda `umbral_volatilidad_pct` editable en caliente)

---

## 5. PLAN DE IMPLEMENTACIÓN PASO A PASO (8 FASES)

### Fase 1 — Ingesta de Catálogo, Dólar Multi-Fuente y Radar (`preparar_db.py`)
1. Leer el Excel unificado (`Catalogo_Unificado`, `Excluidos_y_Pendientes`, `Resumen_Corrida`) con `pandas` y fallback a `openpyxl`.
2. Filtrar en vivo las `palabras_excluidas` dinámicas (moviéndolas a `excluidos`).
3. Antes de reconstruir, tomar `_tomar_snapshot_catalogo(db_path)` guardando `usd_base` y `costo_ars_iva` por `sku_dec`.
4. Reconstruir `productos`, índices B-Tree y `productos_fts`; disparar automáticamente:
   - `preparar_hardware_db()` (vinculación de fichas técnicas),
   - `_generar_radar_cambios()` (bajadas >10% + texto `/difusion` limpio + **subas bruscas ≥ umbral de volatilidad** + oportunidades de demanda sin stock),
   - `preparar_indice_hibrido()` (actualización `sqlite-vec`).
5. Implementar `consultar_dolar_oficial_con_respaldo()` con cascada de 4 fuentes independientes:
   1) `https://www.bna.com.ar/Personas` (regex tabla `Dolar U.S.A`),
   2) `https://dolarapi.com/v1/dolares/oficial`,
   3) `https://api.bluelytics.com.ar/v2/latest`,
   4) `https://mercados.ambito.com//dolar/oficial/variacion`.
6. Implementar `actualizar_tipo_cambio(nuevo_tc)` recalculando en caliente solo productos en USD y preservando proveedores nativos en ARS.

### Fase 2 — Persistencia Concurrente y Cola Excel Asíncrona (`historial_consultas.py`)
1. Implementar `conectar_sqlite(...)` con `WAL` + `busy_timeout=5000` y ejecutar `_init_db` una sola vez por proceso (`_DB_INIT_DONE`) para no convertir lecturas en escrituras.
2. En `registrar_consulta(...)`, hacer solo el `INSERT` en SQLite y llamar a `encolar_exportacion_excel()` fuera del lock.
3. Levantar un hilo daemon `HistorialExcelWorker` con `queue.Queue` que **agrupa ráfagas** (drena ítems pendientes antes de exportar) y guarda el `.xlsx` atómicamente (`tmp` + `os.replace` bajo `_EXCEL_FILE_LOCK`, tolerando `PermissionError` si Excel está abierto en Windows) + `atexit.register(esperar_exportacion_excel, 5.0)`.
4. Implementar normalización de teléfonos argentinos (`normalizar_telefono_wa`, `variantes_telefono_ar`: `54911...`, `5411...`, 10 dígitos locales) para vincular WhatsApp sin errores de prefijo.
5. Implementar backup atómico rotativo (`sqlite3.Connection.backup`, 7 días).

### Fase 3 — Fichas Técnicas, Compatibilidad y Enriquecimiento IA (`hardware_specs.py` + `enriquecer_specs_ia.py`)
1. **Regla estricta de Cero Invención:** todo campo no publicado oficialmente por el fabricante se guarda como `NULL`.
2. Cargar esquemas (`SPECS_SCHEMA_POR_TIPO`) y fichas verificadas para los 9 rubros (`cpu`, `motherboard`, `ram`, `ssd`, `gabinete`, `gpu`, `psu`, `monitor`, `notebook`) con vinculación por regex y por part number.
3. Implementar `verificar_compatibilidad_componentes(componentes)` con 10 reglas determinísticas: socket, DDR4/DDR5, SO-DIMM en escritorio, CPU sin iGPU (`F`/Ryzen sin `G`), cooler obligatorio (`TRAY`/`K`/`X`), VRM de mother básica vs CPU exigente, largo GPU (mm) vs gabinete, formato ATX/mATX/ITX, watts/certificación 80 Plus de fuente y alertas de BIOS.
4. Implementar `enriquecer_specs_ia.py`:
   - Toma el Top N de SKUs de hardware real más consultados sin ficha (`obtener_cola_specs_pendientes`, excluyendo periféricos/cables con `detectar_rubro_hardware_real`).
   - Busca páginas web priorizando dominios oficiales de fabricantes (DuckDuckGo HTML → descarga HTML limpio), extrae campos con Gemini (`temperature=0.0`, JSON estructurado, solo datos explícitos en la evidencia descargada) y los guarda en `specs_propuestas_pendientes` (`estado='pendiente'`) junto con las URLs fuente.

### Fase 4 — Motor de Búsqueda Híbrida (`busqueda_hibrida.py`)
Combinar 3 capas mediante **Reciprocal Rank Fusion (`k=60`)**:
1. **FTS5 exacto (`FTS5_ESTRICTO` + `SYNONYM_MAP`):** si encuentra resultados y la consulta no es una intención vaga, responde en `< 25 ms` sin tocar la red.
2. **Guardia anti-alucinación de modelos agotados:** si el cliente pidió un código numérico de modelo puntual (ej. `RTX 4060`) que tiene `0` stock, devolver `0` resultados en lugar de sustituirlo por otra placa.
3. **Vectores locales de errores ortográficos (`vec_productos` en `sqlite-vec`):** plegado fonético rioplatense (`v↔b`, `s/z/ce/ci`, `k/qu/c`, `notbuk`, `bideo`, `risen`, `maus`, `ekotank`) + trigramas/tetragramas + tokens numéricos hasheados en `float[256]`.
4. **Vectores neuronales de intención (`vec_conceptos` en `sqlite-vec` + `gemini-embedding-001`):** ~26+ arquetipos de necesidades cotidianas (*"algo barato para que mi hijo juegue Roblox sin que se trabe"*, *"se me corta la luz"*, *"no llega el wifi al fondo"*) cacheados por SHA-256.

### Fase 5 — Armador de PCs, Volatilidad y PDF (`armador_pc.py` + `pdf_presupuesto.py`)
1. `armar_pc_guiado(...)` con filtro opcional `familia_cpu` (`i3`/`i5`/`i7`/`ryzen 5`, etc.), consolidación automática de proveedores (≤ 3 sin recargo; ≥ 4 suma ítem `Logística`), cálculo de consumo en Watts, perfil de uso y comparación de 3 opciones (`A/B/C`).
2. `interpretar_pedido_pc_texto(texto)` para detectar pedidos completos de PC en lenguaje natural sin falsos positivos en componentes sueltos ni notebooks.
3. **Control de volatilidad (`recotizar_presupuesto`):**
   - Cada ítem guarda `_costo_ref_num` y `_precio_ref_num`.
   - Al recotizar, agrega badges `🔺 +X% _(antes $...)_` / `🔻 -Y% _(antes $...)_` por ítem y total.
   - Si falta stock o la suba de costo supera `obtener_umbral_volatilidad_pct()`, marca `bloqueado_pedido = True` con mensajes estrictamente separados (`motivo_bloqueo_revendedor` sin costos/proveedores vs `motivo_bloqueo_admin`).
4. `generar_pdf_presupuesto(...)` en PDF 1.4 puro Python (sin dependencias nativas pesadas), con logo JPG/PNG embebido, modo *solo total* o *detallado*, margen del revendedor y simulador opcional de 3/6/12 cuotas.

### Fase 6 — Agente IA Multimodal y Aislamiento de Roles (`agente_catalogo.py`)
1. Definir **dos juegos de herramientas totalmente separados**:
   - `AGENT_TOOLS` (11 tools): acceso completo a costos, USD, mayoristas, 4 listas, SQL analítico `SELECT`-only, excluidos y ofertas.
   - `RESELLER_TOOLS` (8 tools): envuelven cada búsqueda pasando por `_sanitizar_producto_revendedor` (jamás expone `proveedor`, `costo_ars_iva`, `usd_base` ni nombres `L1/L2/L3`).
2. **Resiliencia en `_enviar_con_respaldo`:**
   - Usar únicamente modelos con cuota activa (`gemini-3.1-flash-lite` ↔ `gemini-3.5-flash-lite`, timeout `35s`).
   - Rastrear `_session_models[key]` y **nunca** guardar `self._sessions[key] = chat` antes de que `send_message()` tenga éxito; nunca degradar permanentemente `self.model_name`.
   - Incluir `buscar_catalogo_fallback_local(texto, rol)` que resuelve tanto búsquedas de productos como armados de PC en lenguaje natural si Gemini sufre saturación (`503`/`429`/`504`).
3. Soporte nativo multimodal: `consultar()`, `consultar_audio()` y `consultar_imagen()` (lectura de presupuestos de competencia).

### Fase 7 — Bot de Telegram y Puente WhatsApp (`bot_telegram.py` + `whatsapp_bridge.py` + `configurar_evolution.py`)
1. **Telegram (`bot_telegram.py`):**
   - Forzar IPv4 y reintentos en ambos clientes `HTTPXRequest` (`request` y `get_updates_request`) con `httpx.AsyncHTTPTransport(retries=3, local_address="0.0.0.0")` y `app.run_polling(drop_pending_updates=True, bootstrap_retries=-1, timeout=20)`.
   - Menús interactivos, armador guiado de 9 pasos, plantillas rápidas, carrito con recotización en vivo, compuerta de bloqueo por volatilidad en `pedido_confirmar` / `pedido_enviar` + botón `pedido_aceptar_recotizado`, pedidos `#PED-XXX`, `/dolar`, `/tc`, `/difusion`, `/vigilar`, `/mi_perfil`, `/mi_logo`, `/recargar` y subida directa de `.xlsx`.
2. **WhatsApp (`whatsapp_bridge.py` registrado como Blueprint en `panel_admin.py` bajo `POST /webhook/whatsapp`):**
   - Validar secreto en tiempo constante (`hmac.compare_digest`).
   - Ignorar `fromMe`, `@g.us`, `status@broadcast` y deduplicar `msg_id`.
   - Identificar rol (`ADMIN_WHATSAPP_NUMBERS` → `whatsapp_autorizados` → `revendedores.telefono`); si no está autorizado, guardar en `solicitudes_whatsapp` y enviar aviso cortés con cooldown de 30 min.
   - Responder con presencia `"composing"` + delay aleatorio (1–2s) anti-baneo, adaptando Markdown a formato WhatsApp (`*negrita*`, `_cursiva_`).
   - Soportar texto, audio, imagen, `/pc <monto>`, armado natural en fallback y `PDF`/`/pdf` (con recotización previa y aviso de volatilidad).

### Fase 8 — Panel Admin Web (`panel_admin.py`)
- Proteger todo el panel (excepto `/webhook/whatsapp`) con HTTP Basic Auth + token CSRF en todos los `POST` (`hmac.compare_digest`) + cabeceras `X-Frame-Options: DENY` y `nosniff`.
- 5 pestañas operativas:
  1. **Panel General:** KPIs, TC manual + botón **🌐 Sincronizar Dólar Oficial**, **🛡️ Bloqueo suba costo (%)**, subida de `.xlsx` validando firma ZIP `PK\x03\x04` con backup automático, gestión inline de usuarios/revendedores/teléfonos/tarifas, buscador, pedidos `#PED-XXX` con notificación a Telegram, demanda sin stock y visor de consultas.
  2. **WhatsApp:** bandeja de solicitudes pendientes (aprobar en 1 clic con mensaje automático de bienvenida por WhatsApp) + padrón de números habilitados.
  3. **Compras por Mayorista:** consolidador de mercadería a retirar agrupado por proveedor.
  4. **Radar de Cambios:** subas bruscas de proveedor (volatilidad), bajadas >10% con texto `/difusion` y oportunidades sin stock.
  5. **Specs Pendientes:** cola IA **Pendientes de Aprobación** con fuentes clicables y edición inline (`✅ Aprobar` / `❌ Rechazar`), botón de extracción IA por lote/SKU, formulario manual y tabla filtrable de Notebooks con botón copiar ficha.

---

## 6. TRAMPAS TÉCNICAS RESUELTAS (NO REPETIR AL RECREAR)

1. **`PRAGMA journal_mode=WAL;` en conexiones `?mode=ro`:** si una DB todavía está en modo `delete` y se abre `?mode=ro`, ejecutar `PRAGMA journal_mode=WAL;` lanza `attempt to write a readonly database`. Solución: envolverlo en `try/except OperationalError` en conexiones `ro` y asegurarse de abrir primero en `rw` al inicializar.
2. **Bloqueo por Excel en `registrar_consulta`:** nunca reescribir el `.xlsx` de forma síncrona dentro del lock de SQLite; usar siempre un hilo daemon con cola coalescente y guardado atómico `tmp + os.replace`.
3. **Cuota Free Tier de `gemini-embedding-001` (100 textos/min):** no intentar embeber 15.000 SKUs uno por uno contra la API en cada `/recargar`; usar `vec_productos` local fonético/trigramas para typos + `vec_conceptos` neuronal (25–40 arquetipos cacheados por SHA-256) para intenciones en lenguaje natural.
4. **Google Search Grounding (`types.GoogleSearch()`) en Free Tier:** devuelve `429 RESOURCE_EXHAUSTED` en cuentas gratuitas; usar búsqueda web HTTP directa (DuckDuckGo HTML + scraping limpio de sitios oficiales) y pasar esa evidencia textual a Gemini con `temperature=0.0` y `response_mime_type="application/json"`.
5. **Envenenamiento de sesión en fallbacks de `google-genai`:** nunca asignar `self._sessions[key] = chat` antes de confirmar que `chat.send_message()` respondió sin error, y no sobreescribir permanentemente el modelo primario con un modelo de respaldo más lento.
6. **Cierres de `bot_telegram.py` en Windows por `httpx.ConnectError:` vacío:** Windows prioriza IPv6 al resolver `api.telegram.org`, y `python-telegram-bot` usa **dos** clientes separados (`request` y `get_updates_request`) con `bootstrap_retries=0` por defecto. Configurar `AsyncHTTPTransport(retries=3, local_address="0.0.0.0")` en ambos clientes y `bootstrap_retries=-1`.
7. **Imagen Docker de Evolution API v2:** usar `evoapicloud/evolution-api:latest` (no `atendai/evolution-api`).
8. **Aislamiento de roles y Cero Invención:** sanitizar datos de revendedor en Python (nunca depender solo del prompt) y guardar `NULL` en toda especificación no confirmada oficialmente.

---

## 7. CHECKLIST DE VERIFICACIÓN ANTES DE ENTREGAR A UN CLIENTE

- [ ] `py_compile` sin errores en todos los archivos `.py`.
- [ ] Las 4 bases SQLite reportan `journal_mode=wal` y `busy_timeout=5000` tanto en `rw` como en `ro`.
- [ ] Prueba de rol **Revendedor** (Telegram y WhatsApp): verificar 0 aparición de costos, USD, nombres de proveedores o listas `L1/L2/L3`.
- [ ] Prueba de **Búsqueda Híbrida**: SKU exacto (`FTS5_ESTRICTO`), modelo sin stock (`total=0`, sin inventar reemplazo), error ortográfico grave (`HIBRIDO_VEC_TYPO`) e intención vaga (`HIBRIDO_SEMANTICO_VEC`).
- [ ] Prueba de **Volatilidad**: presupuesto viejo con `+4%`/`-6%` muestra `🔺`/`🔻` sin bloquear; con `+15%` (`>10%`) bloquea pedido hasta aceptar nuevo precio.
- [ ] Prueba de **`/dolar` en cascada**: BNA activo + fallback comprobado a DolarApi / Bluelytics / Ámbito.
- [ ] Prueba de **WhatsApp**: webhook rechaza peticiones sin `EVOLUTION_API_KEY`, bloquea números no autorizados dejándolos en `solicitudes_whatsapp`, y responde con PDF al comando `PDF`.
- [ ] Prueba de **Cola de Aprobación de Specs**: una ficha extraída por `enriquecer_specs_ia.py` NO es visible para el bot hasta presionar `✅ Aprobar` en `/?tab=specs`.
