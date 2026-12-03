---
"@monospaced/create-set": patch
---

The sync script replaces only Set's own skills, `set` and `set-*`, and the gitignore covers only those, so a project's other skills in `.claude/skills/` and `.agents/skills/` survive installs and can be committed.
