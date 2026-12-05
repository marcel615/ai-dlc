#Requires -Version 7.0
param(
    [Parameter(Mandatory)] [object] $Dispatch,
    [string] $AdditionalProjectRoot,
    [switch] $AutoReview,
    [switch] $Mxc
)

$ErrorActionPreference = 'Stop'
$round = $Dispatch.roundDispatch
if (-not $Dispatch.prompt -or -not $Dispatch.hansamRoot -or -not $Dispatch.runId -or
    -not $round.id -or $round.number -lt 1 -or $round.claimedBy) {
    throw 'Pass the current unclaimed cycle-state dispatch result.'
}

$codex = Get-Command codex -CommandType Application | Select-Object -First 1
$codexArgs = @()
if ($Mxc) { $codexArgs += '-c', 'windows.sandbox=mxc' }
$codexArgs += 'exec', '--json', '-C', $Dispatch.hansamRoot
if ($AutoReview) { $codexArgs += '--approve-for-me' }
if ($AdditionalProjectRoot) { $codexArgs += '--add-dir', $AdditionalProjectRoot }
$codexArgs += '-'

$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$PSNativeCommandUseErrorActionPreference = $false
$Dispatch.prompt | & $codex.Source @codexArgs | ForEach-Object {
    $_
    # Keep Codex events intact and emit the round identity when Codex assigns a session.
    if ($_ -match '"thread\.started"') {
        try { $event = $_ | ConvertFrom-Json } catch { $event = $null }
        if ($event.type -eq 'thread.started' -and $event.thread_id) {
            [ordered]@{
                type = 'hansam.round.started'
                execution = 'codex-cli'
                runId = $Dispatch.runId
                round = $round.number
                dispatchId = $round.id
                sessionId = $event.thread_id
            } | ConvertTo-Json -Compress
        }
    }
}
exit $LASTEXITCODE
