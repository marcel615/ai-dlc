---
name: development-cycle
description: 명시적으로 요청한 프로젝트 개발 사이클에서 작업 선정을 조율하고 위임 범위의 회차 완료 및 재개를 관리한다.
---

# 개발 사이클

[개발 사이클 절차](../../../../docs/workflows/development-cycle.md)에서 위임, 상태·잠금·재개와 머지 조건을 확인한다.

- 상태 조회·착수·저장·대기·재개에는 [상태 CLI](scripts/cycle-state.mjs)를 사용한다. [명령과 복구 절차](../../../../docs/workflows/development-cycle.md#상태-cli)에 따라 검증한 프로젝트 worktree 루트를 전달한다.
- 진행 중인 회차와 적합한 기존 작업을 우선 확인한다. 승인 후보와 승인 대기 후보에 적합한 항목이 없을 때 신규 발굴을 검토한다.
- 필요한 경우에만 정제·계약·개선 기록 Skill을 활용하고 실제 개발·검증·리뷰·PR은 [Task 개발](../task-development/SKILL.md)로 수행한다.
- 한 회차는 Task 또는 Epic 하나의 실제 완료를 기준으로 센다. Epic은 필수 Task와 통합 검증까지 확인한다. 요청된 횟수를 채우거나 적합한 작업이 없으면 종료한다.
