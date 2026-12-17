<#
.SYNOPSIS
    Cria a estrutura de pastas e arquivos base da API Express.
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File .\criar-estrutura.ps1
.EXAMPLE
    .\criar-estrutura.ps1 -Destino "C:\dev\minha-api"
.EXAMPLE
    .\criar-estrutura.ps1 -SemArquivos
#>
[CmdletBinding()]
param(
    [string]$Destino = ".",
    [switch]$SemArquivos
)

$ErrorActionPreference = "Stop"

$raiz = [System.IO.Path]::GetFullPath((Join-Path (Get-Location) $Destino))

Write-Host ""
Write-Host "Destino: $raiz" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path -LiteralPath $raiz)) {
    New-Item -ItemType Directory -Path $raiz -Force | Out-Null
}

$pastas = @(
    "src"
    "src\config"
    "src\db"
    "src\http"
    "src\middlewares"
    "src\modules"
    "src\modules\auth"
    "src\modules\users"
    "src\routes"
    "src\types"
    "db"
    "db\migrations"
    "tests"
    "tests\unit"
    "tests\integration"
)

foreach ($pasta in $pastas) {
    $caminho = Join-Path $raiz $pasta
    if (Test-Path -LiteralPath $caminho) {
        Write-Host "  pasta    ja existe  $pasta" -ForegroundColor DarkGray
    }
    else {
        New-Item -ItemType Directory -Path $caminho -Force | Out-Null
        Write-Host "  pasta    criada     $pasta" -ForegroundColor Green
    }
}

if (-not $SemArquivos) {
    $arquivos = @(
        # raiz do projeto
        "tsconfig.json"
        "vitest.config.ts"
        "render.yaml"
        "db\migrate.mjs"
        "db\migrations\001_init.sql"
        # aplicacao
        "src\server.ts"
        "src\app.ts"
        "src\errors.ts"
        # configuracao
        "src\config\env.ts"
        "src\config\logger.ts"
        # banco
        "src\db\client.ts"
        # camada http
        "src\http\request-id.ts"
        "src\http\error-handler.ts"
        # middlewares
        "src\middlewares\auth.ts"
        "src\middlewares\rate-limit.ts"
        # modulo auth
        "src\modules\auth\auth.types.ts"
        "src\modules\auth\auth.service.ts"
        "src\modules\auth\jwt.ts"
        # modulo users
        "src\modules\users\users.types.ts"
        "src\modules\users\users.schema.ts"
        "src\modules\users\users.mapper.ts"
        "src\modules\users\users.repository.ts"
        "src\modules\users\users.service.ts"
        # rotas
        "src\routes\index.ts"
        "src\routes\auth.routes.ts"
        "src\routes\users.routes.ts"
        "src\routes\health.routes.ts"
        # tipos
        "src\types\express.d.ts"
        # testes
        "tests\setup.ts"
        "tests\unit\users.service.test.ts"
        "tests\integration\health.test.ts"
    )

    foreach ($arquivo in $arquivos) {
        $caminho = Join-Path $raiz $arquivo
        $pasta = Split-Path -Parent $caminho

        if (-not (Test-Path -LiteralPath $pasta)) {
            New-Item -ItemType Directory -Path $pasta -Force | Out-Null
        }

        if (Test-Path -LiteralPath $caminho) {
            Write-Host "  arquivo  ja existe  $arquivo" -ForegroundColor DarkGray
        }
        else {
            New-Item -ItemType File -Path $caminho | Out-Null
            Write-Host "  arquivo  criado     $arquivo" -ForegroundColor Green
        }
    }

    # arquivos que comecam com ponto, criados separadamente por clareza
    $arquivosOcultos = @(
        ".env.example"
        ".gitignore"
    )

    foreach ($arquivo in $arquivosOcultos) {
        $caminho = Join-Path $raiz $arquivo
        if (Test-Path -LiteralPath $caminho) {
            Write-Host "  arquivo  ja existe  $arquivo" -ForegroundColor DarkGray
        }
        else {
            New-Item -ItemType File -Path $caminho | Out-Null
            Write-Host "  arquivo  criado     $arquivo" -ForegroundColor Green
        }
    }
}

Write-Host ""
Write-Host "Estrutura pronta em: $raiz" -ForegroundColor Cyan
Write-Host ""

Get-ChildItem -LiteralPath $raiz -Recurse -Directory |
    ForEach-Object { $_.FullName.Replace($raiz, ".") } |
    Sort-Object |
    ForEach-Object { Write-Host "  $_" -ForegroundColor DarkGray }