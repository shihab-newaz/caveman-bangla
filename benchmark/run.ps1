# Runs every prompt against every variant and records tokens + replies.
#   pwsh run.ps1                 all 28 prompts x 5 variants
#   pwsh run.ps1 -Only 01,17     just these prompt ids
#   pwsh run.ps1 -Out <dir>      continue an interrupted run (finished runs are skipped)
param(
    [string]$Prompts = (Join-Path $PSScriptRoot 'prompts.txt'),
    [string]$Model = 'sonnet',
    [string[]]$Only,
    [string]$Out
)

$root = $PSScriptRoot
if (-not $Out) { $Out = Join-Path $root "results\$(Get-Date -Format 'yyyyMMdd-HHmmss')" }
$raw = Join-Path $Out 'raw'
$work = Join-Path $Out 'empty-cwd'
New-Item -ItemType Directory -Force $raw, $work | Out-Null

[Console]::OutputEncoding = [Text.UTF8Encoding]::new()
$OutputEncoding = [Text.UTF8Encoding]::new()
$env:MAX_THINKING_TOKENS = '0'   # thinking counts as output tokens and would drown the difference

$variants = [ordered]@{
    'A-no-skill'         = $null
    'B-as-is'            = Join-Path $root 'variants\B-as-is.md'
    'C-caveman-bangla'   = Join-Path $root 'variants\C-caveman-bangla.md'
    'D-caveman-banglish' = Join-Path $root 'variants\D-caveman-banglish.md'
    'E-caveman-bangla-safe' = Join-Path $root 'variants\E-caveman-bangla-safe.md'
}

# -Only 01,17 arrives as numbers or as one string depending on how it was called
if ($Only) { $Only = ($Only -join ',') -split ',' | ForEach-Object { '{0:d2}' -f [int]$_ } }

$items = Get-Content $Prompts -Encoding utf8 | Where-Object { $_.Trim() } | ForEach-Object {
    $id, $cat, $text = $_ -split '\|', 3
    [pscustomobject]@{ id = $id; category = $cat; prompt = $text }
}
if ($Only) { $items = $items | Where-Object { $_.id -in $Only } }

$total = @($items).Count * $variants.Count
$n = 0
Push-Location $work
try {
    foreach ($item in $items) {
        foreach ($v in $variants.Keys) {
            $n++
            $file = Join-Path $raw "$($item.id)__$v.json"
            if (Test-Path $file) { Write-Host "[$n/$total] $($item.id) $v  (done before)"; continue }

            $cli = @('-p', '--model', $Model, '--output-format', 'json', '--safe-mode',
                     '--tools', '', '--strict-mcp-config', '--no-session-persistence')
            if ($variants[$v]) { $cli += '--append-system-prompt-file', $variants[$v] }

            $resp = $item.prompt | & claude @cli
            $json = try { ($resp -join "`n") | ConvertFrom-Json } catch { $null }
            if (-not $json -or $json.is_error) {
                Write-Warning "[$n/$total] $($item.id) $v failed: $($resp -join ' ')"
                continue
            }
            [pscustomobject]@{
                id = $item.id; category = $item.category; variant = $v; prompt = $item.prompt
                output_tokens = $json.usage.output_tokens
                chars = $json.result.Length
                seconds = [math]::Round($json.duration_ms / 1000, 1)
                models = ($json.modelUsage.PSObject.Properties.Name -join ',')
                reply = $json.result
            } | ConvertTo-Json | Set-Content $file -Encoding utf8
            Write-Host "[$n/$total] $($item.id) $v  $($json.usage.output_tokens) tokens"
        }
    }
}
finally { Pop-Location }

$rows = Get-ChildItem $raw -Filter *.json | ForEach-Object { Get-Content $_ -Raw -Encoding utf8 | ConvertFrom-Json }
if (-not $rows) { Write-Warning 'No successful runs.'; return }

$rows | Select-Object id, category, variant, output_tokens, chars, seconds, models |
    Export-Csv (Join-Path $Out 'summary.csv') -Encoding utf8

$md = foreach ($g in $rows | Group-Object id | Sort-Object Name) {
    "`n# $($g.Name). $($g.Group[0].prompt)"
    foreach ($r in $g.Group | Sort-Object variant) { "`n## $($r.variant) ($($r.output_tokens) tokens)`n`n$($r.reply)" }
}
$md | Set-Content (Join-Path $Out 'replies.md') -Encoding utf8

$base = ($rows | Where-Object variant -eq 'A-no-skill' | Measure-Object output_tokens -Sum).Sum
$rows | Group-Object variant | Sort-Object Name | ForEach-Object {
    $sum = ($_.Group | Measure-Object output_tokens -Sum).Sum
    [pscustomobject]@{
        variant = $_.Name; runs = $_.Count; output_tokens = $sum
        vs_no_skill = if ($base) { '{0:+0;-0;0}%' -f (($sum / $base - 1) * 100) } else { '-' }
    }
} | Format-Table -AutoSize

Write-Host "Results: $Out"
