# English localization

## Scope

The English version is being introduced as a bilingual layer. Chinese remains the source language and can be restored at any time with the language selector.

## Implementation approach

- Interface text is translated at runtime, including text inserted later by the bookshelf, lesson panels, help cards, and feedback form.
- The language preference is stored locally in the browser.
- Original Chinese strings are retained and restored when the user switches back to 中文.
- Lesson-specific explanations, questions, answer feedback, textbook catalogue metadata, and the humanities scroll content require a dedicated content-translation pass. They are not automatically rewritten by the interface dictionary.
- Scanned textbook page images and third-party textbook passages are not silently altered; any translated editions of those materials require appropriate permission.

## Translation batches

1. Core application interface: language selector, bookshelf, navigation, common lesson-panel controls, help, feedback, and loading/error messages.
2. Lesson content: translate lesson titles, prompts, explanations, experiment steps, observations, conclusions, and feedback in each lesson module while preserving IDs, formulas, units, and behavior.
3. Catalogue and humanities content: translate book metadata, geography and humanities navigation, scroll descriptions, and supporting copy.
4. QA: verify both languages, mobile layouts, offline builds, and representative lessons in every subject.

The repository contains hundreds of lesson modules and many structured lesson-data files. A complete translation therefore needs to be delivered in verified batches rather than by replacing Chinese text indiscriminately.
