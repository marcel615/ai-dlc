# 빠른 요청 예시

[프로젝트 경로 또는 등록 이름](../project-connection.md#작업-대상)을 지정한다. 요청에 필요한 Lifecycle Skill을 선택한다.

| 요청 예시 | Skill |
| --- | --- |
| `Example Project 기능 아이디어 제안해` | `feature-discovery` |
| `Example Project 백로그 정제해` 또는 `ABC-123 다시 상세화해` | `backlog-refinement` |
| `Example Project ABC-123 작업 시작해`, `작업 재개해`, `작업 마무리해` | `task-development` |
| `Example Project ABC-123 공식 API 계약 변경을 관리해` | `contract-management` |
| `Example Project에 별도로 진행한 제품 기획 논의를 반영해 줘` | `project-planning` |
| `Example Project 오늘 개발 중 발견한 개선점과 실험 결과를 기록해 줘` | `development-feedback` |
| `Example Project 사이클 시작`, `사이클 3회 시작`, `사이클 재개` | `development-cycle` |

Task 키를 생략한 신규 착수는 [Jira의 착수 기준](../providers/jira.md#착수와-pr)을 사용한다. 사이클의 권한과 머지 조건은 [개발 사이클](../workflows/development-cycle.md)을 따른다.
