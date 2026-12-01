---
name: contract-management
description: 공식 요구사항이나 계약 원본을 확인하고 변경의 영향·호환성·승인·검증을 같은 Task에서 관리한다.
---

# 계약 관리

[프로젝트 확인](../../../../docs/workflows/project-context.md)에서 필요한 공식 원본만 같은 기준 SHA로 확인한다.

- 기존 동작과 관련 구현·소비자를 대조하고, 영향·대안·호환성과 전환 순서·복구 제약·검증 방법을 필요한 만큼 정리한다.
- 같은 Task에 결정과 근거를 연결한다. 상세 협의는 필요할 때 [작업 상세화 및 설계 기록](../../../../docs/providers/confluence.md#작업-상세화-및-설계-기록)에 남긴다. 원본 수정 전에 명시 승인 또는 유효한 [사이클 위임](../../../../docs/workflows/development-cycle.md#실행-범위와-위임)을 확인한다.
- 승인된 계약 변경과 해당 기능의 구현은 [Task 개발](../task-development/SKILL.md)의 동일 Task·PR에서 검증한다. 원본 수정이 독립적인 완료 조건이면 그 Task에서 처리한다.
