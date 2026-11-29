# 공통 검증 도구

검증할 동작과 필요한 증거는 [verification](../.agents/skills/engineering/verification/SKILL.md)에서 판단한다. 대상 프로젝트의 실행 환경, 테스트, 데이터와 정리 절차는 해당 저장소에서 관리한다.

| 도구 | 사용 범위 |
| --- | --- |
| Chrome DevTools CLI | DOM, 네트워크, 콘솔, 성능 조사 |
| Playwright CLI | 화면 탐색, 사용자 입력, 조작 결과와 스크린샷 |
| curl + jq | 실제 HTTP 상태와 JSON 응답의 필요한 필드 |

## 설치

먼저 `node --version`, `curl --version`, `jq --version`과 기존 CLI·Skill 위치를 확인한다. 호환되는 기존 도구는 재사용한다. 아래 명령은 Windows PowerShell에서 Hansam 루트를 기준으로 실행한다. Node 22.12 이상과 Chrome Stable을 사용한다.

```powershell
npm.cmd ci --prefix tools/verification --ignore-scripts
if ($LASTEXITCODE -ne 0) { throw 'CLI installation failed' }
$devtools = (Resolve-Path tools/verification/node_modules/.bin/chrome-devtools.cmd).Path
$playwright = (Resolve-Path tools/verification/node_modules/.bin/playwright-cli.cmd).Path
$devtoolsSkill = '.agents/skills/chrome-devtools-cli'
if (-not (Test-Path -LiteralPath $devtoolsSkill)) {
    Copy-Item -Recurse -LiteralPath tools/verification/node_modules/chrome-devtools-mcp/skills/chrome-devtools-cli -Destination $devtoolsSkill
}
if (-not (Test-Path -LiteralPath '.agents/skills/playwright-cli')) {
    & $playwright install --skills=agents
}
& $devtools --version
& $playwright --version
```

Chrome DevTools의 공식 npm 배포본은 CLI와 그 내부 데몬을 함께 제공한다. 이 구성은 `chrome-devtools` 실행 파일만 사용한다. Playwright CLI는 기존 Chrome Stable을 사용할 수 있다. 공식 Skill은 설치된 배포본에서 가져오며, 새 Codex 세션에서 Hansam의 `.agents/skills/`를 탐색한다. CLI 버전을 바꿀 때는 그 버전의 공식 Skill도 갱신한다. 각 worktree에서 필요할 때 설정한다.

Windows x64에서 `jq`가 없으면 다음 명령으로 공식 릴리스를 받아 검증한다.

```powershell
if (-not (Get-Command jq.exe -ErrorAction SilentlyContinue)) {
    $jqBin = New-Item -ItemType Directory -Force tools/verification/bin
    $jqFile = Join-Path $jqBin.FullName 'jq.exe'
    if (-not (Test-Path -LiteralPath $jqFile)) {
        $jqDownload = "$jqFile.download"
        try {
            Invoke-WebRequest 'https://github.com/jqlang/jq/releases/download/jq-1.8.2/jq-windows-amd64.exe' -OutFile $jqDownload
            $jqHash = 'a6fc67fedaf9128a3309a1e2ebb8b986aeccf70122ee46d2cb4849e423f0c627'
            if ((Get-FileHash -LiteralPath $jqDownload).Hash -ne $jqHash) {
                throw 'jq SHA-256 mismatch'
            }
            Move-Item -LiteralPath $jqDownload -Destination $jqFile
        } finally {
            if (Test-Path -LiteralPath $jqDownload) { Remove-Item -LiteralPath $jqDownload }
        }
    }
    & $jqFile --version
}
```

다른 OS에서는 npm이 제공하는 `.bin` 실행 파일과 해당 플랫폼의 [curl](https://curl.se/download.html) 및 [jq](https://jqlang.org/download/) 배포본을 이용한다. 의존성·바이너리·공식 Skill 복사본은 로컬에 설치한다.

## 브라우저

작업 전용 임시 디렉터리와 검증 URL을 정한다. 브라우저의 개인 프로필, 저장된 로그인 상태와 기존 브라우저 연결을 사용하지 않는다. Chrome DevTools CLI는 고정된 배포 버전의 `--sessionId`에 16진수 ID를 지정한다. 그 ID를 모든 명령에 전달한 뒤 동일 세션을 `stop`하고 `status`로 확인한다. 초기 실행 예시는 다음과 같다.

```powershell
$evidenceDir = [System.IO.Directory]::CreateTempSubdirectory('hansam-verification-').FullName
$devtoolsRun = [Guid]::NewGuid().ToString('N')
& $devtools start --sessionId $devtoolsRun --headless --isolated --no-usage-statistics --no-performance-crux --no-file-navigations --redact-network-headers "--workspace=$evidenceDir"
if ($LASTEXITCODE -ne 0) { throw 'Isolated Chrome DevTools session failed to start' }
& $devtools list_pages --sessionId $devtoolsRun --output-format=json
```

Playwright CLI는 임시 작업 디렉터리에서 `-s=<실행 ID>` 세션을 만들고 기본 메모리 프로필로 `open --browser=chrome`을 사용한다. 전역 Playwright 설정에 프로필 기본값이 있다면 별도의 설정 파일에 `browser.isolated: true`를 명시하고 적용 설정을 확인한다. `close`와 `delete-data`는 해당 세션에만 실행한다. 명령과 증거 경로는 [Chrome DevTools CLI](https://github.com/ChromeDevTools/chrome-devtools-mcp/blob/chrome-devtools-mcp-v1.14.0/docs/cli.md)와 [Playwright CLI](https://playwright.dev/agent-cli/)의 공식 Skill과 도구 도움말을 참고한다.

콘솔 오류나 특정 네트워크 요청을 선별하고 성능 추적은 원인 조사에 필요한 경우 실행한다. 스크린샷은 임시 경로에 저장하고 Codex에서 이미지로 열어 화면을 확인한다.

## HTTP

임시 작업 디렉터리에서 상태와 본문을 함께 확인한다. Windows의 `curl.exe -q --silent --show-error --fail-with-body --max-time 10 --output response.json --write-out '%{http_code}' URL`은 HTTP 오류 본문을 저장하면서 오류 종료 코드를 반환한다. 별도 명령으로 `jq -er '.result.value' response.json`처럼 필요한 필드만 추출한다. 저장소 전용 jq는 `& $jqFile`로 호출한다. curl 종료 코드, HTTP 상태, JSON의 의미를 각각 대조한다. 헤더와 원본 본문을 증거로 남길 때는 자격 증명과 개인정보를 제외한다.
