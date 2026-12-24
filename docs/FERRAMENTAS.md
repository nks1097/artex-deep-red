# Catálogo Completo de Ferramentas — ARTEX DEEP RED

Documentação técnica em português do conjunto completo de ferramentas nativas dos agentes, utilitários CLI embutidos nas imagens Docker, servidor MCP (`artex-mcp-server`), skills de operação e análise de lacunas para uso em Pentest e Red Team.

---

## 1. Arquitetura de Execução e Sandbox

O stack padrão em Docker Compose (`ARTEX_SANDBOX=required`) separa responsabilidades em quatro serviços principais (além de sidecars opcionais):

| Componente | Imagem / Origem | Função |
| --- | --- | --- |
| **`artex`** (painel) | `Dockerfile` (`artex-deep-red`) | API, interface web Next.js, PostgreSQL, orquestração de agentes, proxy MITM gravador e ferramentas de banco/tráfego. Não executa comandos de agentes localmente quando `ARTEX_SANDBOX=required`. |
| **`artex-runner`** | `Dockerfile.runner` | Único serviço conectado ao `/var/run/docker.sock`; cria e gerencia containers isolados por tarefa via API autenticada por `ARTEX_RUNNER_TOKEN`. |
| **`artex-worker-<id>`** | `Dockerfile.worker` | Container descartável por tarefa (`uid/gid 10001`, `--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges:true`), montado apenas com `/workspace` e conectado à rede interna `artex-task-<id>`. |
| **`artex-egress-<id>`** | `Dockerfile.egress-proxy` | Proxy HTTP/HTTPS CONNECT (`:3128`) e SOCKS5 (`:1080`) por tarefa com allowlist de domínios/CIDRs, bloqueio de RFC1918/loopback/metadata e DNS pinning. |
| **Sidecars opcionais** | `docker-compose.ghidra.yml`, `docker-compose.jepa.yml`, `Dockerfile.mcp-rea` | Análise estática de binários (**Ghidra**), modelo JEPA (**artex-jepa**) e engenharia reversa Android/Java via MCP (**REA / JADX**). |

> **Paridade no Sandbox (`ARTEX_SANDBOX=required`):** O container **`artex-worker`** ([`Dockerfile.worker`](../Dockerfile.worker)) agora embarca nativamente as ferramentas de descoberta e exploração de vulnerabilidades High/Critical (`nuclei` + `/opt/nuclei-templates`, `httpx`, `subfinder`, `katana`, `dnsx`, `dalfox`, `sqlmap`, `ffuf`, `feroxbuster`, `gobuster`, `arjun`, `jwt_tool`, `gitleaks`, `trivy`, `wafw00f`, `python3-impacket`, `python3-ldap3`, `hydra`, `ncrack`, `john`, `hashcat`, `ssh-audit`, `binutils`, `file`), respeitando o rootfs read-only, `cap_drop ALL`, `uid 10001` e proxy de egress por tarefa. Já ferramentas pesadas como `bbot` e Playwright (`@playwright/mcp`, `@playwright/cli`) permanecem na imagem principal [`Dockerfile`](../Dockerfile).

---

## 2. Ferramentas Internas dos Agentes (Runtime Go)

### 2.1. Base de Arquivos, Shell e Navegação Web (`agent/`)
- **SDK padrão (`actool.DefaultTools()`):** `Read`, `Write`, `Edit`, `MultiEdit`, `LS`, `Glob`, `Grep`, `Bash`, `TodoWrite`
- **Requisições HTTP diretas:** `WebFetch` (roteado pelo proxy gravador e validado pelo escopo da tarefa)
- **Terminal interativo em sandbox (`tmux`, opcional via `ARTEX_SANDBOX_INTERACTIVE_SHELL`):** `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`

### 2.2. Controle de Escopo, Acesso e Operador
- `network_access` — declara e solicita aprovação de hostname ou IP no proxy de egress da tarefa
- `path_access` — solicita revisão de acesso a caminho no sandbox
- `ask_operator` — pausa ou consulta o operador humano durante a execução
- `insert_assets`, `list_assets`, `list_untested_assets`, `list_companies`, `add_company_scope`, `add_task_scope`

### 2.3. Ataque HTTP, Concorrência, Validação de Injeção e OOB
- `RawHTTP` — envio de requisições HTTP cruas com controle total de cabeçalhos e payload (`wire`)
- `RaceHTTP` — disparo concorrente de múltiplas requisições para testes de *race condition*
- `AuthMatrix` — replay automatizado multi-identidade (anônimo, dono, outros usuários) para detectar IDOR, BOLA e escalonamento de privilégios
- `verify_sqli` — verificação controlada e comparativa de SQL Injection (retorna veredito e IDs de troca HTTP)
- `verify_timing` — verificação controlada de vulnerabilidades baseadas em atraso/tempo
- `batch_probe` — disparo em lote de múltiplos valores/parâmetros em uma única chamada
- `oob_probe` — sondas Out-of-Band (OOB) e correlação de callbacks

### 2.4. Análise de Tráfego HTTP Gravado (`traffic/`)
- `traffic_search`, `traffic_get`, `traffic_blob`, `traffic_messages` — busca e leitura completa de requisições/respostas gravadas pelo proxy MITM
- `traffic_surface` — mapeamento consolidado de endpoints e superfície observada no tráfego
- `traffic_signals` — extração de sinais, tokens, reflexões e padrões sensíveis no tráfego
- `traffic_ai_surface` — identificação de rotas e superfícies ligadas a recursos de IA/LLM
- `traffic_blind_diff` — comparação diferencial de respostas para testes cegos (*blind*)
- `diff_identity` — comparação de comportamento HTTP entre identidades/sessões diferentes
- `traffic_object_flow` — rastreamento de fluxo produtor-consumidor de objetos/IDs entre usuários

### 2.5. Superfície, Ingestão de Scans, Credenciais e Conhecimento
- `get_intent_context`, `task_brief`
- `ingest_bbot`, `ingest_scan_output`, `ingest_android_surface`, `ingest_source_surface`
- `record_fact`, `record_coverage`
- `save_task_credential`, `list_task_credentials`
- `cve_lookup`, `knowledge_lookup`, `expand_digest`

### 2.6. Engenharia Reversa via Sidecar Ghidra (`agent/tools_ghidra.go`)
- `ghidra_status` — verifica saúde, versão e capacidades do sidecar Ghidra
- `ghidra_analyze` — envia binário da pasta da tarefa para análise estática
- `ghidra_job` — consulta status do job de análise
- `ghidra_functions` — lista funções extraídas
- `ghidra_decompile` — obtém código C decompilado de funções
- `ghidra_strings` — lista strings extraídas do binário
- `ghidra_attack_surface` — resume pontos de entrada e superfície de ataque do binário

### 2.7. Grafo de Exploração, Achados e Retestes
- **Planejador / Agente principal / Grafo:** `graph_overview`, `node_detail`, `list_facts`, `list_findings`, `report_finding`, `set_goals`, `set_constraints`, `list_goals`, `prove_goal`, `goal_met`, `upsert_hypothesis`, `record_capability`, `add_intent`, `add_hint`, `steer_work`, `kill_work`, `report_planning_wait`, `list_planning_continuations`, `lease_status`, `wait_for_lease`, `get_worker_output`, `get_worker_trace`, `list_worker_traces`, `search_all_worker_traces`
- **Evidências de achados e retestes (`server/`):** `bind_finding_traffic`, `get_finding_traffic`, `update_finding_report`, `set_finding_status`, `get_finding_retest_context`, `record_finding_retest_result`

### 2.8. Orquestração Multi-Tarefa e Administração da Plataforma (`server/`)
- **Multi-tarefa e telemetria:** `list_tasks`, `spawn_task`, `pause_task`, `get_task_graph`, `get_task_node_detail`, `list_task_findings`, `add_task_hint`, `get_task_worker_trace`, `list_task_worker_traces`, `search_task_worker_traces`, `list_llm_profiles`, `delete_assets_by_host`
- **Extensibilidade dinâmica:** `create_skill`, `update_skill_file`, `create_custom_tool`, `update_custom_tool`, `create_mcp`, `update_mcp`, `mcp_status`

---

## 3. Ferramentas CLI e de Segurança nas Imagens Docker

### 3.1. Imagem Principal (`Dockerfile`)
- **Reconhecimento e Fuzzing Web:**
  - `nuclei` (`v3.11.1`) + templates em `/opt/nuclei-templates` (`v10.5.1`)
  - `httpx` (`v1.12.0`), `subfinder` (`v2.17.0`), `katana` (`v1.8.0`)
  - `ffuf` (`v2.3.0`), `gobuster`, `wafw00f`, `dalfox` (`v3.2.4`), `sqlmap` (`1.9.9`)
  - `bbot` (`3.1.0`, com módulos como `wafw00f`, `paramminer_getparams`, `lightfuzz`, `sslcert`, `gowitness`, `retirejs`)
  - Wordlists em `/opt/wordlists/` (`common.txt`, `api.txt`, `subdomains.txt`, `params.txt`, além do script auxiliar `wordlists/fetch-seclists.sh`)
- **Automação de Browser:**
  - `@playwright/mcp` (`0.0.86`), `@playwright/cli` (`0.1.25`), `playwright` (`1.65.1`) + Chromium
- **Rede, Infraestrutura, Credenciais e Análise:**
  - `nmap`, `arp-scan`, `arping`, `fping`, `netdiscover`, `iproute2`, `net-tools`, `dnsutils`, `iputils-ping`, `whois`, `netcat-openbsd`, `inetutils-telnet`, `nfs-common`, `rpcbind`
  - `openssh-client`, `ssh-audit`, `sshpass`, `hydra`, `ncrack`, `john`, `hashcat`
  - `python3-impacket`, `python3-ldap3`, `python3-paramiko`, `python3-scapy`, `python3-jwt`, `python3-cryptography`, `python3-aiohttp`
  - `binutils` (`readelf`, `objdump`, `strings`), `file`, `sqlite3`, `ripgrep`, `jq`, `curl`, `wget`, `git`, `vim`, `xxd`, `unzip`, `xz-utils`
  - Bibliotecas Python: `requests`, `beautifulsoup4`, `lxml`, `urllib3`, `pyyaml`, `jinja2`, `colorama`, `tqdm`

### 3.2. Worker Isolado (`Dockerfile.worker`)
- **Descoberta, CVE e Fuzzing Web:** `nuclei` (`v3.11.1`) + `/opt/nuclei-templates` (`v10.5.1`), `httpx` (`v1.12.0`), `subfinder` (`v2.17.0`), `katana` (`v1.8.0`), `dnsx` (`v1.3.1`), `dalfox` (`v3.2.4`), `sqlmap` (`1.9.9`), `ffuf` (`v2.3.0`), `feroxbuster` (`v2.14.0`), `gobuster`, `arjun` (`2.2.7`), `jwt_tool` (commit `3bc7407`), `wafw00f` + `/opt/wordlists/`
- **Segredos, Containers e SAST/Artefatos:** `gitleaks` (`v8.30.1`), `trivy` (`v0.77.0`)
- **Rede, AD e Credenciais:** `nmap` (wrapper `artex-nmap` realizando TCP connect scan via proxy da tarefa), `python3-impacket`, `python3-ldap3`, `python3-paramiko`, `python3-scapy`, `hydra`, `ncrack`, `john`, `hashcat`, `ssh-audit`, `sshpass`
- **Mobile & Binários:** `adb` (`platform-tools` `37.0.3` via shims `artex-adb`, `artex-adb-relay`, `artex-adb-broker`), `artex-android-surface`, `frida` (`17.23.2`), `frida-tools` (`14.11.0`), `binutils` (`readelf`, `objdump`, `strings`), `file`
- **Utilitários base e libs Python:** `bash`, `curl`, `dnsutils`, `git`, `iputils-ping`, `jq`, `netcat-openbsd`, `openssh-client`, `perl`, `python3` (`aiohttp`, `bs4`, `cryptography`, `jwt`, `lxml`, `requests`, `yaml`), `procps`, `ripgrep`, `sqlite3`, `tmux`, `unzip`, `wget`, `whois`, `xxd`

### 3.3. Sidecar Opcional REA (`Dockerfile.mcp-rea`)
- `rea-task` (`rea mcp` — servidor MCP para engenharia reversa e análise dinâmica)
- `jadx-headless-mcp` (`v0.7.1`, sobre Eclipse Temurin JDK 21)
- `frida` (`17.23.2`), `adb` (`platform-tools` `37.0.3`), Node `24.22.1`

---

## 4. Servidor MCP do ARTEX (`artex-mcp-server`)

Definido em [`cmd/artex-mcp-server/main.go`](../cmd/artex-mcp-server/main.go) (documentado também em [`docs/MCP_SERVER.md`](MCP_SERVER.md)):

- **Somente leitura (8):**
  - `artex_health`
  - `artex_list_tasks`
  - `artex_get_task`
  - `artex_list_findings`
  - `artex_get_task_coverage`
  - `artex_get_task_frontier`
  - `artex_get_task_egress`
  - `artex_get_task_report`
- **Ações do operador (2):**
  - `artex_create_task`
  - `artex_start_finding_retest`

---

## 5. Skills Embutidas (`skills/` — 24 skills)

| Categoria | Skills |
| --- | --- |
| **Web, APIs, High/Critical e IA** | `high-critical-hunting`, `api-recon`, `api-security`, `ai-app-security`, `playwright-cli`, `homoglyph`, `nuclei-scan`, `bbot-recon` |
| **Código-fonte e SAST** | `codeaudit`, `greybox-source`, `gsc-sast`, `patch-diff`, `third-party-code-review` |
| **Binários e Mobile** | `binary-security-review`, `edr-bypass-re`, `electron-fuses`, `ghidra`, `rea`, `android-surface`, `android-device` |
| **Infra, Cloud e Plataforma** | `ad-network-audit`, `cloud-k8s-audit`, `scopesentry`, `finding-evidence` |

---

## 6. O que ainda depende de extensão externa (Análise de Lacunas Restantes)

Com as melhorias aplicadas no `Dockerfile.worker`, a grande maioria dos scanners Web, API, JWT, segredos (`gitleaks`), containers/dependências (`trivy`), XSS (`dalfox`), SQLi (`sqlmap`), CVEs (`nuclei`), enumeração (`feroxbuster`/`gobuster`/`arjun`/`dnsx`/`httpx`/`subfinder`/`katana`) e bibliotecas AD (`impacket`/`ldap3`) já roda dentro do sandbox. Permanecem como extensões opcionais fora do pacote base:

1. **`bbot` e Playwright headless no Worker:** mantidos na imagem principal `Dockerfile` pelo tamanho/dependências de browser.
2. **Active Directory & Pivoting Avançado:** `netexec` (CrackMapExec), `bloodhound-python`, `certipy-ad`, `kerbrute`, `evil-winrm`, `responder`, `chisel`, `ligolo-ng` (além de o `nmap` do sandbox ser TCP connect via proxy, sem raw socket SYN/UDP).
3. **Cloud CLIs & K8s nativos:** `kubectl`, `kubescape`, `prowler`, `scoutsuite`, `awscli`, `az`, `gcloud`.
4. **SAST pesado e Pós-exploração:** `semgrep`, `wpscan`, `metasploit-framework`, `ysoserial`, e listas completas da SecLists (carregáveis via `wordlists/fetch-seclists.sh`).
5. **Wireless / Hardware / OT-ICS:** ferramentas de Wi-Fi/RF (`aircrack-ng`, `bettercap`) ou protocolos industriais.

---

## 7. Configuração de Registry e Checklist GitHub

1. **Referências GHCR configuradas para `ghcr.io/nks1097/...`:**
   - `.env.example` e `.env` (`# ARTEX_JEPA_IMAGE=ghcr.io/nks1097/artex-jepa:latest`)
   - `docker-compose.jepa.yml` (`ghcr.io/nks1097/artex-jepa:<tag>`)
   - `docker-compose.ghcr.yml` (`ghcr.io/nks1097/artex-deep-red`, `artex-runner`, `artex-worker`, `artex-egress-proxy`)
   - `.github/workflows/release.yml` (publicação multi-arch em `ghcr.io/nks1097/...`)
2. **Não commitar o arquivo `.env` local** (mantido no `.gitignore` para não expor `POSTGRES_PASSWORD`, `ARTEX_RUNNER_TOKEN` ou chaves de LLM).
3. **Preservar a licença AGPL-3.0 (`LICENSE`) e os avisos do projeto upstream `BaaRai/ARTEX`.**
