# Правила проекта

## Видео и анимация
- Любые видео-анимации делать **только через Lemo-Opuscar** (https://github.com/lemomo-ai/lemo-opuscar).
  - Если репозитория нет в сессии: `git clone https://github.com/lemomo-ai/lemo-opuscar.git ../lemo-opuscar`
  - Следовать его `CLAUDE.md` / `AGENTS.md` / `DIRECTOR.md`, стиль выбирать из `styles/`.

## Озвучка
- Озвучку генерировать **только через ElevenLabs** (MCP-инструменты `mcp__ElevenLabs__*`, напр. `creative_generate_speech`).
- Голос по умолчанию: `voice_id = CwhRBWXzGAHq8TQ4Fs17`.
- Встроенные голоса/TTS из Lemo-Opuscar для озвучки не использовать — готовый аудиофайл из ElevenLabs подставлять в фильм.
