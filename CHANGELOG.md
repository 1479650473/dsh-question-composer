# Changelog

All notable changes to this project are documented in this file.

## [0.1.0] - 2026-08-16

- Initial release: enhanced `ask_user_question` composer for DeepSeek Harness.
- Batch question tabs with per-tab answer collection and one batch submit.
- Number-key (`1`–`9`) option selection and `Enter` confirmation.
- Confirm summary before submit (single-choice, custom, multi-select).
- Plan-review intent routing to a dedicated decision card.
- Bilingual `zh` / `en` dictionaries on the `question-composer` namespace.
- `dsh.bundle` manifest (`cordis.patch.yml`) and `dsh.client` web injection for `dsh plugin add`.
- Keyless unit tests with native-require wrappers for official client artifacts.