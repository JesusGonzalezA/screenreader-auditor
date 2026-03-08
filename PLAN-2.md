Fase 2: Virtual Screen Reader + Setup Check + Gestión de Flujo
Objetivo: Añadir Virtual Screen Reader como alternativa cross-platform, verificación de setup, y la lógica de resiliencia del flujo.

Steps

Añadir dependencia @guidepup/virtual-screen-reader al package.json. Esta librería no requiere setup de SO — funciona con un DOM (JSDOM). Ideal para CI y demos.

Crear VirtualScreenReaderAdapter en src/screen-readers/virtual/virtual.adapter.ts: implementa ScreenReaderPort. Necesita un container DOM — se puede alimentar con HTML obtenido de Playwright (el usuario pasa HTML vía tool, o el LLM lo obtiene de @playwright/mcp).

Tool virtual_start recibe html: string como parámetro — crea JSDOM, instancia virtual screen reader sobre el container. Esto permite auditar sin SO específico.

Tool check_setup en src/setup/setup-check.tools.ts:

Ejecuta voiceOver.detect() para verificar si macOS soporta VoiceOver
Ejecuta el AppleScript de verificación existente
Reporta estado: screen reader soportado, AppleScript habilitado, permisos
Devuelve instrucciones de setup si algo falta (incluyendo referencia a npx @guidepup/setup)
Nota importante: @guidepup/setup NO soporta macOS Sequoia/Tahoe (issues #40, #48). Documentar pasos manuales para esas versiones.
FocusTracker en src/navigation/focus-tracker.ts:

Mantiene un stack de "breadcrumbs" de navegación: { application, url?, element?, timestamp }
Cada operación de navegación registra posición
Método recoverFocus(): cuando se detecta pérdida de foco (ej: notificación), usa el stack para volver al último punto conocido
Se integra como middleware en los tool handlers

ApplicationManager en src/navigation/application-manager.ts:

Encapsula macOSActivate y macos_get_active_application
Método ensureBrowserFocused(browserName): verifica app activa, si no es el navegador, lo activa
Método ensureUrlLoaded(url): verifica que estamos en la URL correcta (coordina con FocusTracker)
El LLM (vía Prompts) sabe que debe usar primero Playwright para navegar y luego el screen reader
Estrategia de resiliencia en los prompts (Fase 3) más que en código:

Si un flujo no es accesible → el LLM registra un finding de tipo violation y usa workaround (ej: Tab en vez de heading navigation)
Si estamos en el IDE → el prompt instruye "antes de auditar, verifica app activa con macos_get_active_application y activa navegador si necesario"
Si se pierde el foco → el prompt instruye "verifica voiceover_item_text, si no corresponde al contexto esperado, recupera usando FocusTracker"

Verificación Fase 2:

Tests unitarios para VirtualScreenReaderAdapter (sin dependencia de SO)
Tests de integración para FocusTracker
check_setup devuelve estado correcto en macOS
Virtual Screen Reader funciona con HTML hardcoded