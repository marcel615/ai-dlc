# AI-DLC 프로젝트 확인

등록 프로젝트의 Jira Task, 후보, 계약, 논의 및 사이클 절차에 적용한다. [프로젝트 연결](../project-connection.md)로 등록 프로젝트 하나를 찾아 루트와 저장소를 확인한다.

1. 프로젝트 루트의 [`ai-dlc.yaml` 구성](../../templates/ai-dlc.example.yaml)에서 `schema_version: 3`, `repository`, `default_branch`, `areas`와 요청에 필요한 설정을 확인한다. fetch·push 원격의 `owner/repo`와 원격 기본 브랜치를 대조한다. Git 명령과 설정 확인은 프로젝트 루트에서, 검증 명령은 해당 영역 디렉터리에서 실행한다.
2. `areas`는 `specs`, `backend`, `frontend`, `analytics` 중 필요한 영역을 사용한다. 경로는 프로젝트 루트의 서로 중첩되지 않는 하위 디렉터리여야 한다. 실제 경로와 Git 루트를 확인하고 중첩 저장소, 경로 이탈, 미등록 영역 또는 로컬 지침 충돌이 있는 작업은 보류한다.
3. 공식 원본은 설정의 `requirements`와 `contracts`가 지정한 Specs 파일이다. 원격 기본 브랜치의 SHA를 확인하고 관련 원본을 모두 같은 SHA에서 읽는다. 필요한 원본을 확인할 수 없는 작업은 보류한다.
4. 명세와 코드를 대조해 Task에 필요한 변경·검증 영역을 판단하고 `docs/current-task.md`에 기록한다. 승인된 변경은 하나의 Task·브랜치·PR에 모은다. 기본 브랜치와 `development.protected_branches`에 직접 작업하거나 삭제하지 않는다. GitHub 보호 규칙은 별도로 확인한다.

독립 실행에서 후보 승인, 중요한 프로젝트 결정과 PR 머지는 사용자가 담당한다. 공식 원본 수정은 사용자 승인 또는 유효한 [사이클 위임](project-cycle.md)을 확인한 뒤 같은 Task PR에 반영한다. 재개와 품질 게이트는 [공통 개발 절차](development.md)를 따르고, 외부 작업에는 [Jira·Confluence 절차](../providers/jira.md)를 적용한다. 후보·상세화·계약·논의·사이클의 Skill은 [작업 요청 예시](../prompts/quick.md)에서 확인한다.
