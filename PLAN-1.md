# Plan: Screen Reader Auditor — Implementación Completa
TL;DR: Transformar el monolito actual (index.ts — 768 líneas, solo VoiceOver) en un MCP server publicable en npm con arquitectura SOLID, soporte para VoiceOver + Virtual Screen Reader, skills de auditoría vía MCP Prompts, gestión de flujo resiliente, y generación de reportes. Se compone con @playwright/mcp como segundo MCP server (no bundled). Dividido en 4 fases incrementales.

## Fase 1: Arquitectura Base + Build Pipeline
* Objetivo: Refactorizar el monolito aplicando SOLID, configurar tsup, y dejar listo para publicar en npm.

### Steps

- Crear estructura de carpetas siguiendo vertical slicing + dependency inversion:
src/
├── index.ts                      ← entry point (solo bootstrap)
├── server.ts                     ← configuración del Server MCP
├── screen-readers/
│   ├── screen-reader.port.ts     ← interfaz/puerto abstracto (ScreenReaderPort)
│   ├── voiceover/
│   │   ├── voiceover.adapter.ts  ← implementación concreta VoiceOver
│   │   └── voiceover.tools.ts    ← definición de Tool[] para VoiceOver
│   └── virtual/
│       ├── virtual.adapter.ts    ← implementación Virtual Screen Reader
│       └── virtual.tools.ts      ← definición de Tool[] para Virtual
├── navigation/
│   ├── focus-tracker.ts          ← rastrea posición del foco (anti-pérdida)
│   └── application-manager.ts    ← cambiar entre aplicaciones (macOSActivate)
├── audit/
│   ├── audit-session.ts          ← entidad que mantiene estado de auditoría
│   ├── finding.ts                ← value object para hallazgos
│   └── audit.tools.ts            ← tools de auditoría (start_audit, log_finding...)
├── reports/
│   ├── report.ts                 ← entidad de reporte
│   ├── report-generator.ts       ← genera JSON/CSV/Markdown
│   └── report.tools.ts           ← tool generate_report
├── prompts/
│   └── audit-prompts.ts          ← MCP Prompts (skills de auditoría)
├── resources/
│   └── audit-resources.ts        ← MCP Resources (reporte actual, logs)
├── setup/
│   └── setup-check.tools.ts      ← tool para verificar configuración
└── utils/
    └── verify-voiceover-applescript.applescript

- Extraer interfaz ScreenReaderPort en src/screen-readers/screen-reader.port.ts: abstracción con métodos start(), stop(), next(), previous(), act(), interact(), stopInteracting(), press(), type(), perform(), itemText(), lastSpokenPhrase(), spokenPhraseLog(), itemTextLog(), clearLogs(), detect(), click(). Esto es DIP: los tools dependen de la abstracción, no de @guidepup/guidepup directamente.

- Crear VoiceOverAdapter en src/screen-readers/voiceover/voiceover.adapter.ts: implementa ScreenReaderPort delegando a voiceOver de guidepup. Mover toda la lógica de los case del switch actual aquí.

- Refactorizar el handler de tools en src/server.ts: el CallToolRequestSchema handler actual es un switch de 20+ cases — reemplazar por un Map<string, ToolHandler> donde cada módulo registra sus handlers. Patrón Strategy.

- Configurar tsup — crear tsup.config.ts: format ESM, banner con shebang #!/usr/bin/env node, entrada index.ts, output dist/, copiar archivos .applescript.

- Actualizar package.json:
Añadir "bin": { "screenreader-audit": "dist/index.js" }
Añadir "files": ["dist"]
Scripts: "build": "tsup", "dev": "tsx [index.ts](http://_vscodecontentref_/21)", "prepare": "npm run build", "check": "biome check ."
Añadir devDeps: tsup, typescript, tsx
Añadir "engines": { "node": ">=18" }
Crear tsconfig.json: target: ES2022, module: NodeNext, moduleResolution: NodeNext, strict: true, outDir: dist.

- Tests unitarios para ScreenReaderPort adapters con mocks de guidepup. Framework: vitest (rápido, ESM nativo, compatible con biome).

Verificación Fase 1:

npm run build compila sin errores
npm run check (biome) pasa
Tests unitarios pasan
El MCP server arranca con node dist/index.js y responde a tools/list