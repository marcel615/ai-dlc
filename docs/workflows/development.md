# Task 운영 절차

[프로젝트 확인](project-context.md)으로 Task와 대상 저장소를 식별한다. [Jira 운영](../providers/jira.md#착수와-pr)을 필요한 전환에 적용한다. 기술적 판단과 실제 동작 확인에는 관련 [Engineering·Technical Skill](../../.agents/skills/README.md)을 사용한다.

## 착수·기록·재개

- 승인 범위, 제외 항목, 수용 조건, 선행 작업을 확인한다. 필요한 공식 계약과 코드를 대조하고 변경·검증 범위를 결정한다. 신규 착수는 Jira 전환을 확인하고 기준 브랜치의 최신 SHA에서 정해진 접두사와 Jira 키가 포함된 작업 브랜치를 만든다. 보호 브랜치에는 직접 작업하지 않는다.
- [현재 작업 양식](../../templates/docs/current-task.md)을 참고해 프로젝트 루트 `docs/current-task.md`에 목표·수용 조건, 관련 계약 SHA와 설계·결정, 검증 근거, 최근 작업 단계와 재개 정보를 필요한 만큼 남긴다. 상세 이슈 본문과 CI 결과는 링크한다. 중단 전과 주요 외부 변경 후 갱신한다. 현재 작업 기록을 넘길 때 미완료 기록과 사용자 편집을 보존한다.
- 같은 작업 트리에서 현재 작업 기록을 동시에 변경하지 않는다. [재개 절차](../providers/jira.md#기존-작업-재개)로 실제 상태·관계·PR·Git 변경을 확인한다. 관련 없는 변경이나 다른 작업의 사용 중인 worktree는 보존한다.

## 검증·리뷰·PR

- 구현 전에 계약·범위와 필요한 검증을 명확히 한다. 계약 수정은 [계약 관리](../../.agents/skills/lifecycle/contract-management/SKILL.md)로 승인 및 소비자 영향·검증을 확인하고 같은 Task·PR에 담는다. 공식 원본 확인, 사용자 승인이나 확인된 필수 실패를 검증 보류로 우회하지 않는다.
- [verification](../../.agents/skills/engineering/verification/SKILL.md)으로 수용 조건을 판단하고 [code-review](../../.agents/skills/engineering/code-review/SKILL.md)로 실제 diff를 검토한다. 변경이 인증·인가 동작, 데이터 마이그레이션 또는 여러 모듈의 동작에 영향을 주거나 사용자가 독립 리뷰를 요청하면 구현에 참여하지 않은 [Reviewer](../agent-operation.md)에게 읽기 전용 검토를 맡긴다. 판단에 필요한 범위·권한·설정·기준 SHA·검토 head와 증거를 전달한다. 필수 리뷰가 완료될 때까지 해당 게이트를 보류한다. 사람 리뷰 및 저장소 규칙도 각각 확인한다.
- 작업 하나당 검토 가능한 PR 하나를 사용한다. 실행 가능한 검사와 리뷰를 마치고 환경상 미검증 항목은 이유·영향·후속 방법·머지 전 필수 여부를 PR에 남긴다. 환경 설정·주입이 막히면 [환경 변수와 비밀값](../../.agents/skills/technical/infrastructure/SKILL.md#환경-변수와-비밀값)을 적용한다. Jira와 PR을 연결한 뒤 실제 상태를 확인한다.
- 실행 중인 개발 사이클의 작업 브랜치 푸시와 PR 생성·갱신에는 [사이클 위임](development-cycle.md#실행-범위와-위임) 및 [게시 승인 절차](development-cycle.md#게시머지-실행과-환경-승인)를 적용한다. 독립 실행에서는 사용자 요청에 포함된 게시 범위를 따른다.
- PR 최신 head의 필수 검사, 리뷰, 보호 규칙, 충돌과 지적을 확인한다. 머지 전 필수 검증을 마치지 못했으면 머지와 완료를 보류한다. head가 변경되면 영향받은 검증을 다시 확인한다. 독립 실행의 머지는 사용자에게 맡긴다. 유효한 사이클 위임은 [조건부 머지 기준](development-cycle.md#회차-진행)을 적용한다.

## 마무리

- 사용자 마무리 요청 또는 위임을 확인한 뒤 실제 머지·기준 브랜치·수용 조건을 대조한다. 계약 변경이 있으면 공식 반영 파일·SHA도 확인한다. 해당 Task만 완료하고 [연결 후보 상태](../providers/confluence.md#작업-완료-상태-반영)를 확인한다.
- 현재 완료 조건에 포함되는 결함은 해당 Task에서 해결한다. 독립 개선 가치가 있고 중복되지 않는 항목은 [discussion-logging](../../.agents/skills/lifecycle/discussion-logging/SKILL.md)으로 기록한다. 기록 보류는 별도로 알린다.
- 로컬 기준 브랜치는 안전할 때 fast-forward로 반영한다. 작업 브랜치는 보호 대상, 미반영 변경, 다른 worktree 사용 여부를 확인한 뒤 정리한다. 원격 브랜치 수동 삭제는 별도 요청 범위에서 수행한다.
