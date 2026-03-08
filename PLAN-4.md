Fase 4: Reportes + Publicación npm
Objetivo: Sistema de reportes con plantillas personalizables y primer publish en npm.

Steps

Habilitar capability resources en src/server.ts: añadir resources: {} y registrar handlers.

Resource screenreader://audit/latest en src/resources/audit-resources.ts: expone el último reporte de auditoría como JSON. El LLM o el cliente pueden leerlo.

Tool generate_report en src/reports/report.tools.ts:

Parámetros: format (json|csv|markdown), template? (string con plantilla custom)
Para JSON: serializa AuditReport directamente
Para CSV: genera tabla plana con columnas: id, type, wcag, impact, element, screenReaderOutput, recommendation
Para Markdown: genera tabla Markdown con resumen + findings detallados
Para custom template: el usuario pasa un template tipo Mustache/Handlebars como string y el tool lo rellena. Alternativa más simple: el prompt generate_report instruye al LLM para que formatee según la plantilla.

Prompt fill_report_template: el usuario pasa una plantilla (CSV con headers, estructura VPAT, etc.) y el LLM la rellena con los datos de la auditoría. Esto es más flexible que un template engine porque el LLM entiende cualquier formato.

Preparar publicación npm:

README.md completo: qué es, instalación, configuración en Claude/Cursor/VS Code, uso con @playwright/mcp, ejemplos
CHANGELOG.md
.npmignore o verificar que "files": ["dist"] solo incluye lo compilado
GitHub Actions: CI (biome check + tests + build) + publish on tag
Verificar npm pack --dry-run para confirmar contenido del paquete

Documentar configuración compuesta con Playwright MCP:

Verificación Fase 4:

generate_report genera JSON, CSV y Markdown correctos
resources/read devuelve el último reporte
npm pack genera tarball limpio
npx screenreader-audit arranca el servidor
README documenta todo el flujo