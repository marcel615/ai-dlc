# Hansam

Hansam은 Codex에서 요구사항 분석, 설계, 구현, 디버깅, 검증을 수행하는 개인 AI 소프트웨어 엔지니어입니다.

이 저장소를 Codex에서 열고 대상 프로젝트의 경로와 원하는 결과를 알려 주세요. 예를 들어 `C:/work/example`의 결제 오류 원인을 찾아 수정하고 관련 테스트를 실행해 달라고 요청할 수 있습니다.

- [공통 규칙](AGENTS.md)은 Main의 작업 원칙, 권한과 검증 기준을 정의합니다.
- [Skill 구성](.agents/skills/README.md)은 Engineering·Technical·Lifecycle의 책임과 배치 기준을 설명합니다.
- [프로젝트 연결](docs/project-connection.md)은 선택적인 로컬 등록과 Jira·Confluence 대상을 설명합니다.
- [Lifecycle 작업 요청 예시](docs/prompts/quick.md)와 [프로젝트 확인 절차](docs/workflows/project-context.md)에서 선택적인 프로젝트 설정과 Jira·Confluence 운영을 확인할 수 있습니다.

| 경로 | 책임 |
| --- | --- |
| `.agents/skills/` | Codex가 검색하는 저장소 Skill |
| `.codex/agents/` | Codex 프로젝트 에이전트 정의 |
| `config/` | 로컬 프로젝트 등록 예시 |
| `docs/` | 프로젝트 연결과 운영 절차 |
| `templates/` | 프로젝트 설정과 작업·명세 양식 |
| `tools/verification/` | [공통 검증 CLI](docs/verification-tools.md)의 저장소 전용 의존성 |

기존 AI-DLC 안정 버전은 [`v1.0.0`](https://github.com/marcel615/hansam/tree/v1.0.0)에서 확인할 수 있습니다.
