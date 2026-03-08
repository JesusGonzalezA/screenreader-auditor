Fase 3: MCP Prompts (Skills) + Audit Session
Objetivo: La parte diferenciadora — convertir el MCP de "herramientas crudas de screen reader" en un "toolkit guiado de auditoría de accesibilidad". Los Prompts MCP actúan como skills que instruyen al LLM sobre cómo realizar auditorías.

Steps

Habilitar capability prompts en src/server.ts: añadir prompts: {} a capabilities y registrar ListPromptsRequestSchema + GetPromptRequestSchema.

Prompt full_accessibility_audit en src/prompts/audit-prompts.ts:

Argumentos: url (required), browser (default: "Google Chrome"), wcagLevel (default: "AA")
El mensaje instruye al LLM paso a paso:
Verificar setup con check_setup
Verificar app activa, activar navegador si necesario
Usar @playwright/mcp (si disponible) para navegar a la URL
Iniciar VoiceOver
Auditar headings (navegar con findNextHeading, verificar jerarquía h1→h2→h3)
Auditar landmarks (verificar <nav>, <main>, <header>, <footer>)
Auditar links (texto descriptivo, no "click here")
Auditar formularios (labels asociados, errores anunciados)
Auditar imágenes (alt text)
Auditar tablas (headers, scope)
Si un paso falla por inaccesibilidad → registrar como violation, seguir con siguiente paso
Si se pierde el foco → detectar y recuperar

Generar reporte al finalizar
Prompt heading_structure_audit: auditoría enfocada solo en estructura de headings.

Prompt form_accessibility_audit: auditoría enfocada en formularios.

Prompt navigation_audit: auditoría de navegación por teclado y landmarks.

Prompt generate_report: instruye al LLM sobre cómo formatear los findings en JSON/CSV/Markdown/VPAT, con opción de pasar una plantilla personalizada.

AuditSession en src/audit/audit-session.ts:

Entidad que mantiene estado: url, startedAt, screenReader, findings[], spokenPhraseLog[], status
Tool start_audit: crea sesión
Tool log_finding: añade finding a la sesión activa (type, wcagCriteria, impact, element, screenReaderOutput, expectedBehavior, recommendation)
Tool end_audit: finaliza sesión, prepara datos para reporte
Tool get_audit_status: devuelve estado actual (findings count, duración, último elemento)
Value object Finding en src/audit/finding.ts: id, type (violation|warning|pass), wcagCriteria[], impact (critical|serious|moderate|minor), element, screenReaderOutput, expectedBehavior, recommendation.

Verificación Fase 3:

prompts/list devuelve todos los prompts
prompts/get con full_accessibility_audit devuelve instrucciones completas
Tools de audit session funcionan end-to-end
Test manual: ejecutar prompt completo contra una web de ejemplo
