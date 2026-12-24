<div align="center">

<img src="web/public/logo.png" width="120" alt="Logo ARTEX DEEP RED" />

# ARTEX DEEP RED

**Pentest autônomo com evidências verificáveis (Edição PT-BR / Dark Red).**

Baseado no projeto upstream [BaaRai/ARTEX](https://github.com/BaaRai/ARTEX) (licenciado sob AGPL-3.0), com interface traduzida para **Português (PT-BR)**, tema escuro **#000000 + Deep Red**, identidade visual própria e container worker (`Dockerfile.worker`) expandido para detecção de vulnerabilidades **High e Critical**.

[![License](https://img.shields.io/github/license/nks1097/artex-deep-red?color=dc2626)](LICENSE)
[![CI](https://github.com/nks1097/artex-deep-red/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/nks1097/artex-deep-red/actions/workflows/ci.yml)
[![Go](https://img.shields.io/github/go-mod/go-version/nks1097/artex-deep-red?color=dc2626)](go.mod)

[Início rápido](#início-rápido) · [Comparativo Deep Red](#artex-original-vs-artex-deep-red) · [Ferramentas de Pentest](#ferramentas-de-pentest-do-artex-deep-red) · [Catálogo Detalhado](docs/FERRAMENTAS.md) · [Capturas de tela](#capturas-de-tela) · [Como funciona](#como-funciona) · [Instalação](#instalação) · [Configuração](#configuração) · [Segurança](#segurança)

[![Entrar no Discord](https://img.shields.io/badge/JOIN%20US%20ON-DISCORD-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/VKyvMTcgXh) [![Seguir no X](web/public/x-badge-big.svg)](https://x.com/racem_m3lm)

</div>

---

O **ARTEX DEEP RED** é uma plataforma *self-hosted* de testes de invasão (pentest) orientada por LLMs. Ele não é apenas um chat em cima de um scanner: um planejador (*planner*) divide o objetivo em intenções (*intents*), os *workers* executam ferramentas reais em containers isolados e os resultados são gravados em **dois grafos interligados** — um para o que se conhece sobre o alvo e outro para o progresso da investigação. Cada achado carrega a requisição e a resposta capturadas que o comprovam, e toda ação autônoma passa por regras de escopo, portões de aprovação e orçamentos de execução.

- **Ele explora, não apenas conversa.** Decomposição de metas, disparo de intenções, execução por *workers* e gravação de evidências formam um ciclo fechado até que o objetivo seja comprovado.
- **Dois grafos, uma trilha de auditoria.** O grafo global de ativos registra *o que existe*; o grafo de exploração por tarefa registra *o que foi testado, o que retornou e por quê*. Âncoras conectam os dois.
- **Achados com provas reais.** Um proxy MITM gravador e uma extensão de navegador capturam o tráfego real; vulnerabilidades, trechos de evidência e retestes ficam vinculados exatamente à requisição/resposta.
- **Autonomia com freios.** Aprovações humanas (*human-in-the-loop*), regras por prefixo de `argv`, travas de escopo/bloqueio, limites de tokens e turnos, controle de taxa (*noise governor*) e isolamento contra *prompt injection* nas saídas das ferramentas.
- **Self-hosted e agnóstico a modelo.** Um único binário Go com a interface Next.js embutida, PostgreSQL, suporte a Anthropic, endpoints compatíveis com OpenAI, Bedrock Gateway ou Ollama local.

---

## ARTEX (Original) vs ARTEX DEEP RED

![Comparativo ARTEX Original vs ARTEX DEEP RED](screenshots/artex-vs-deep-red.png)

| Aspecto | ARTEX Original (`upstream`) | ARTEX DEEP RED (`nks1097/artex-deep-red`) |
| --- | --- | --- |
| **Interface Web e Identidade** | Inglês (EN), tema claro padrão, logo original | **100% PT-BR**, tema escuro **#000000 + Deep Red**, ícones e logos próprios |
| **Ferramentas no Sandbox Worker (`Dockerfile.worker`)** | `11` utilitários básicos (`ffuf`, `artex-nmap`, `adb`, `frida`, `curl`, `python3`, `nc`, etc.) | **`36` ferramentas e bibliotecas** (`+25`), com verificação SHA-256 / commit pinado |
| **Templates Nuclei Offline no Worker** | `0` (presente apenas na imagem do painel) | **`13.899` templates** (`v10.5.1`) embarcados offline em `/opt/nuclei-templates` |
| **Web, API, SQLi, XSS e JWT no Worker** | Somente `ffuf` | `+ nuclei`, `httpx`, `subfinder`, `katana`, `dnsx`, `dalfox`, `sqlmap`, `feroxbuster`, `gobuster`, `arjun`, `jwt_tool`, `wafw00f` |
| **Segredos, Containers, AD e Binários no Worker** | Ausentes no worker isolado | `+ gitleaks`, `trivy`, `impacket`, `ldap3`, `scapy`, `hydra`, `ncrack`, `john`, `hashcat`, `ssh-audit`, `sshpass`, `binutils`, `file` |
| **Skills e Playbook Crítico** | `23` skills | **`24` skills** (nova `high-critical-hunting` ativa para `pentest`, `worker` e `planner` + 4 skills atualizadas) |
| **Documentação Técnica** | Docs em inglês + referência `ghcr.io/baarai/...` | Guia completo em português ([docs/FERRAMENTAS.md](docs/FERRAMENTAS.md)) e registry configurado para `ghcr.io/nks1097/...` |

```mermaid
flowchart LR
  subgraph ORIG["ARTEX Original (Sandbox Worker Mínimo)"]
    O1["ffuf + artex-nmap + curl + python3"]
    O2["0 templates Nuclei no worker"]
    O3["Sem gitleaks / trivy / jwt_tool / sqlmap no worker"]
  end
  subgraph DEEP["ARTEX DEEP RED (Sandbox Worker High/Critical)"]
    D1["nuclei (13.899 templates) + httpx + subfinder + katana + dnsx"]
    D2["sqlmap + dalfox + arjun + jwt_tool + feroxbuster + ffuf + gobuster"]
    D3["gitleaks + trivy + impacket + ldap3 + hydra + hashcat + binutils"]
    D4["Skill high-critical-hunting + UI PT-BR #000000 Deep Red"]
  end
  ORIG -->|"Upgrade verificado por SHA-256 + PT-BR"| DEEP
```

---

## Ferramentas de Pentest do ARTEX DEEP RED

Todas as ferramentas abaixo vêm integradas nativamente (detalhes técnicos e parâmetros em [docs/FERRAMENTAS.md](docs/FERRAMENTAS.md)):

### 1. Ferramentas CLI no Sandbox Worker (`artex-worker`) e Painel (`artex`)

| Categoria | Ferramentas instaladas |
| --- | --- |
| **CVEs & Vulnerabilidades** | `nuclei` (`v3.11.1`) + **13.899 templates** embutidos offline (`/opt/nuclei-templates`, `v10.5.1`) |
| **Reconhecimento Web & DNS** | `httpx` (`v1.12.0`), `subfinder` (`v2.17.0`), `katana` (`v1.8.0`), `dnsx` (`v1.3.1`), `wafw00f`, `whois`, `dig` (`dnsutils`), `bbot` (`3.1.0`, imagem principal), Playwright + Chromium (`@playwright/mcp`, `@playwright/cli`, imagem principal) |
| **Fuzzing, Rotas e Parâmetros** | `ffuf` (`v2.3.0`), `feroxbuster` (`v2.14.0`), `gobuster` (`3.5`), `arjun` (`2.2.7`), wordlists em `/opt/wordlists/` (`common.txt`, `api.txt`, `subdomains.txt`, `params.txt`, expansível via `wordlists/fetch-seclists.sh`) |
| **Injeção, XSS e JWT** | `sqlmap` (`1.9.9`), `dalfox` (`v3.2.4`), `jwt_tool` (commit `3bc7407`), `python3-jwt`, `python3-cryptography` |
| **Segredos, Containers & SAST** | `gitleaks` (`v8.30.1`), `trivy` (`v0.77.0`) |
| **Rede, Active Directory & Brute-force** | `nmap` (completo na imagem principal; `artex-nmap` TCP connect via proxy no worker), `python3-impacket`, `python3-ldap3`, `python3-paramiko`, `python3-scapy`, `hydra`, `ncrack`, `john`, `hashcat`, `ssh-audit`, `sshpass`, `arp-scan`, `arping`, `fping`, `netdiscover`, `rpcbind`, `nfs-common` *(4 últimos na imagem principal)* |
| **Android & Engenharia Reversa** | `frida` (`17.23.2`), `frida-tools` (`14.11.0`), `adb` (`platform-tools` `37.0.3` + `artex-adb` / `artex-adb-relay` / `artex-adb-broker`), `artex-android-surface`, `binutils` (`readelf`, `objdump`, `strings`), `file`, `xxd`, sidecar **Ghidra** (`docker-compose.ghidra.yml`), sidecar **REA / JADX** (`Dockerfile.mcp-rea`) |
| **Utilitários & Scripting** | `python3` (`aiohttp`, `bs4`, `lxml`, `requests`, `yaml`), `curl`, `wget`, `jq`, `ripgrep`, `sqlite3`, `netcat-openbsd`, `openssh-client`, `git`, `perl`, `tmux` |

### 2. Ferramentas Internas dos Agentes (Runtime Go)

- **Exploração HTTP, Concorrência, Injeção e OOB:** `RawHTTP`, `RaceHTTP`, `AuthMatrix` (IDOR/BOLA multi-identidade), `verify_sqli`, `verify_timing`, `batch_probe`, `oob_probe`, `WebFetch`
- **Análise de Tráfego Proxy/HAR (`traffic/`):** `traffic_search`, `traffic_get`, `traffic_blob`, `traffic_messages`, `traffic_surface`, `traffic_signals`, `traffic_ai_surface`, `traffic_blind_diff`, `diff_identity`, `traffic_object_flow`
- **Engenharia Reversa Ghidra:** `ghidra_status`, `ghidra_analyze`, `ghidra_job`, `ghidra_functions`, `ghidra_decompile`, `ghidra_strings`, `ghidra_attack_surface`
- **Descoberta, Ingestão & Conhecimento:** `ingest_bbot`, `ingest_scan_output`, `ingest_android_surface`, `ingest_source_surface`, `save_task_credential`, `list_task_credentials`, `cve_lookup`, `knowledge_lookup`, `record_fact`, `record_coverage`, `expand_digest`
- **Base SDK, Shell & Escopo:** `Read`, `Write`, `Edit`, `MultiEdit`, `LS`, `Glob`, `Grep`, `Bash`, `TodoWrite`, `shell_open`, `shell_send`, `shell_read`, `shell_close`, `shell_list`, `network_access`, `path_access`, `ask_operator`, `insert_assets`, `list_assets`, `list_untested_assets`, `list_companies`, `add_company_scope`, `add_task_scope`
- **Grafo, Achados, Retestes & Orquestração:** `graph_overview`, `node_detail`, `list_facts`, `list_findings`, `report_finding`, `bind_finding_traffic`, `get_finding_traffic`, `update_finding_report`, `set_finding_status`, `get_finding_retest_context`, `record_finding_retest_result`, `set_goals`, `set_constraints`, `list_goals`, `prove_goal`, `goal_met`, `upsert_hypothesis`, `record_capability`, `add_intent`, `add_hint`, `steer_work`, `kill_work`, `list_tasks`, `spawn_task`, `pause_task`, `create_skill`, `create_custom_tool`, `create_mcp` (entre outras ferramentas de trace e gerenciamento descritas em [docs/FERRAMENTAS.md](docs/FERRAMENTAS.md))

### 3. Servidor MCP (`artex-mcp-server` — 10 tools)

- **Leitura:** `artex_health`, `artex_list_tasks`, `artex_get_task`, `artex_list_findings`, `artex_get_task_coverage`, `artex_get_task_frontier`, `artex_get_task_egress`, `artex_get_task_report`
- **Ação:** `artex_create_task`, `artex_start_finding_retest`

### 4. Skills Especializadas (`skills/` — 24 playbooks)

`high-critical-hunting`, `api-recon`, `api-security`, `ai-app-security`, `nuclei-scan`, `bbot-recon`, `playwright-cli`, `homoglyph`, `codeaudit`, `greybox-source`, `gsc-sast`, `patch-diff`, `third-party-code-review`, `binary-security-review`, `edr-bypass-re`, `electron-fuses`, `ghidra`, `rea`, `android-surface`, `android-device`, `ad-network-audit`, `cloud-k8s-audit`, `scopesentry`, `finding-evidence`.

---

> **Primeira vez instalando?** Veja o guia rápido abaixo ou o [INSTALL.md](INSTALL.md) (em inglês) e o catálogo completo em [docs/FERRAMENTAS.md](docs/FERRAMENTAS.md).

## Início rápido

### Passo 1 — Clonar e configurar o `.env`

```bash
git clone https://github.com/nks1097/artex-deep-red.git
cd artex-deep-red
cp .env.example .env
```

*(No Windows PowerShell, use `Copy-Item .env.example .env`.)*

Abra o `.env` e preencha **dois campos obrigatórios**:
1. **`POSTGRES_PASSWORD`**: escolha qualquer senha forte para o banco local.
2. **`ARTEX_RUNNER_TOKEN`**: é uma senha aleatória local (64 caracteres hexadecimais) gerada por **você** para autenticar o painel (`artex`) com o executor (`artex-runner`) — **não** vem de nenhum site externo e **não** é o token do `/setup`.

Gere o `ARTEX_RUNNER_TOKEN` com **um** dos comandos abaixo e cole o resultado depois de `ARTEX_RUNNER_TOKEN=` *(nunca escreva `$(...)` no `.env`)*:

- **Linux / macOS / Git Bash:**
  ```bash
  openssl rand -hex 32
  ```
- **Windows PowerShell (com Python):**
  ```powershell
  python -c "import secrets; print(secrets.token_hex(32))"
  ```
- **Windows PowerShell nativo (sem OpenSSL nem Python):**
  ```powershell
  $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); ($b | ForEach-Object { $_.ToString('x2') }) -join ''
  ```

### Passo 2 — Construir e subir os containers

> **Atenção:** os dois comandos de `build` abaixo são obrigatórios antes do `up -d` (sem o `--profile build-only build`, a primeira tarefa falha por falta de `artex-worker` e `artex-egress-proxy`).

```bash
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy
```

Agora inicie conforme seu sistema operacional:

- **Windows / macOS (Docker Desktop — obrigatório usar `docker-compose.desktop.yml`):**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.desktop.yml up -d
  ```
- **Linux nativo:**
  ```bash
  docker compose up -d
  ```

*(Sem o `docker-compose.desktop.yml` no Windows/macOS, o container `artex` reinicia em loop no autoteste de isolamento. Veja [Docker Desktop no Windows e macOS](#docker-desktop-no-windows-e-macos).)*

### Passo 3 — Primeiro acesso (`/setup`) e onde encontrar o Token de configuração

Abra **http://localhost:8787** no navegador.

A tela inicial pedirá **Token de configuração** + uma nova senha de acesso (mínimo 12 caracteres):

> **Não confunda os tokens:**
> - **`ARTEX_RUNNER_TOKEN`** (do `.env`) serve **apenas** para os containers internos conversarem entre si. **Ele NÃO funciona na tela `/setup`.**
> - **Token de configuração (`Setup token`)** é um código temporário de **32 caracteres** gerado automaticamente pelo servidor dentro dos logs do container `artex` na inicialização (e não fica salvo em disco).

Pegue o **Token de configuração** por qualquer uma das opções abaixo:

- **Opção mais fácil — Docker Desktop (Windows / macOS):**
  1. Abra o **Docker Desktop** → aba **Containers**.
  2. Expanda o grupo do projeto (`artex-deep-red`) e clique no container **`artex-1`** (`artex:local`).
  3. Abra a aba **Logs** e procure a linha:
     ```text
     [auth] no admin password is set. Setup token for the /setup page: <32-caracteres>
     ```
  4. Copie exatamente esse código `<32-caracteres>` e cole em **Token de configuração** em `http://localhost:8787`.

- **Via Windows PowerShell:**
  ```powershell
  docker compose -f docker-compose.yml -f docker-compose.desktop.yml logs artex | Select-String "Setup token"
  ```

- **Via Linux / macOS:**
  ```bash
  docker compose logs artex | grep "Setup token"
  ```

*(Se você reiniciar o container `artex` antes de concluir o cadastro em `/setup`, o servidor gera um novo token nos logs — use sempre o mais recente.)*

> Imagens multi-arquitetura (`linux/amd64`, `linux/arm64`) estão configuradas no workflow de release para publicação no GitHub Container Registry em `ghcr.io/nks1097/artex-deep-red` (e imagens auxiliares `ghcr.io/nks1097/artex-*`). Para todos os modos de instalação (script, binários, código-fonte, GHCR), veja [Instalação](#instalação).

---

## Workers multi-provedor

Em **Sistema → LLM**, configure os perfis desejados. Em **Sistema → Configurações**, defina a contagem de workers simultâneos para pelo menos **2** antes de iniciar uma tarefa (o valor se aplica às tarefas iniciadas depois da alteração). Em **Sistema → Agentes → Worker**, mantenha o modelo seguindo o da tarefa (um modelo fixo no Worker tem prioridade sobre a rotação).

Ao criar uma tarefa, selecione os perfis na **cadeia de configuração LLM**, defina a ordem e habilite **Habilitar rotação multi-LLM nos workers**. Para uma tarefa existente, abra o controle de LLM dela, ajuste a chave ou ordem dos perfis e salve.

A rotação distribui sucessivas intenções entre os perfis A, B, A, B, independentemente da ordem de conclusão. Intenções diferentes podem rodar em paralelo em provedores distintos; cada intenção mantém o provedor escolhido, salvo em caso de *failover*. O `planner` e outros papéis sem vínculo continuam usando o perfil principal da tarefa. Desligar a rotação restaura o *failover* sequencial padrão da tarefa. Provedores marcados como excluídos são pulados; salvar a cadeia zera o estado de falha anterior sem interromper chamadas em voo.

As APIs de criação de tarefa e `PUT /api/tasks/{id}/llm` aceitam `llm_rotate: true` junto à lista ordenada `llm_profile_ids`. Omitir `llm_rotate` em uma atualização preserva o valor atual.

---

## Capturas de tela

### Nova interface ARTEX DEEP RED (PT-BR · Tema #000000 + Deep Red)

![Nova interface ARTEX DEEP RED](screenshots/artex-deep-red-ui.jpg)

| Tarefas | Achados (*Findings*) |
| :---: | :---: |
| ![Tarefas](screenshots/tasks.png) | ![Achados](screenshots/findings.png) |

| Execução de tarefa: sessões e chamadas | Grafo de exploração |
| :---: | :---: |
| ![Execução](screenshots/sessions.png) | ![Grafo de exploração](screenshots/graph.png) |

| Grafo de cobertura de ativos | Gravação de tráfego |
| :---: | :---: |
| ![Cobertura de ativos](screenshots/assets_test.png) | ![Tráfego](screenshots/traffic.png) |

| Chat *Human-in-the-loop* | Aprovações de interceptação |
| :---: | :---: |
| ![Chat](screenshots/chat.png) | ![Interceptação](screenshots/intercept.png) |

<details>
<summary>Mais capturas de tela (ativos, agentes, LLM, logs)</summary>

| Ativos | Gestão de agentes |
| :---: | :---: |
| ![Ativos](screenshots/assets.png) | ![Agentes](screenshots/agents.png) |

| Configuração de LLM | Logs do backend |
| :---: | :---: |
| ![LLM](screenshots/llm.png) | ![Logs](screenshots/logs.png) |

</details>

---

## Como funciona

### Arquitetura de dois grafos: exploração + ativos

O ARTEX separa *quais são os objetivos* de *quanto já foi testado* em dois grafos independentes conectados por âncoras:

- **Grafo de ativos (compartilhado entre tarefas).** Fonte única de verdade para `root_domain / subdomain / ip / service / app / endpoint`, organizada por empresa/escopo. A hierarquia e as chaves de deduplicação são calculadas pelo código; os agentes apenas submetem observações brutas.
- **Grafo de exploração (por tarefa).** Raciocínio e progresso da tarefa: nós `goal / intent / fact / finding / hint` ligados por arestas `spawns / derived_from / yields / proves` formando uma cadeia rastreável.
- **Âncoras entre os grafos.** `exploration_anchors(node_id, asset_id)` associa intenções, fatos e achados a ativos concretos: mostra quais ativos uma frente tocou e quais intenções testaram determinado ativo, alimentando a **cobertura de testes por ativo**.

```mermaid
flowchart LR
  subgraph EG["Grafo de exploração (por tarefa · cadeia de avanço)"]
    direction TB
    G["goal"]
    I1["intent A"]
    F1["fact"]
    I2["intent B"]
    FD["finding (vulnerabilidade)"]
    G -->|spawns| I1
    I1 -->|yields| F1
    F1 -->|derived_from| I2
    I2 -->|proves| FD
  end
  subgraph AG["Grafo de ativos (compartilhado · fonte de verdade)"]
    direction TB
    RD["root_domain"]
    SD["subdomain"]
    SV["service"]
    EP["endpoint"]
    RD --> SD --> SV --> EP
  end
  I1 -. anchor .-> SD
  F1 -. anchor .-> SV
  I2 -. anchor .-> EP
  FD -. anchor .-> EP
```

O **planner** lê o grafo de exploração, avalia os objetivos e despacha novas intenções apenas quando há direção não coberta; o **worker** assume uma intenção, executa as ferramentas, grava ativos/fatos/achados de volta nos dois grafos e finaliza.

### O loop do motor (*engine*)

O motor é orientado a eventos: qualquer alteração no grafo acorda o planejador, os workers assumem e executam intenções e o retorno dispara a próxima rodada, até que `prove_goal` conclua a tarefa.

```mermaid
sequenceDiagram
  autonumber
  participant EV as Debounce de alteração no grafo
  participant P as Planner
  participant FR as Fila de intenções (frontier)
  participant W as Worker (Sandbox)
  participant PX as Proxy gravador MITM
  participant DB as Grafos + Atividade

  EV-->>P: Acordar
  P->>DB: Ler estado (graph_overview + cobertura/escopo)
  P->>FR: Despachar 0..N intenções (com asset_ids)
  Note over P,FR: Maioria das ativações despacha 0 (sem nova frente = fim)
  W->>FR: claimNext assume uma intenção
  W->>DB: Buscar ativos vinculados aos asset_ids
  W->>PX: Execução real (nuclei / ffuf / sqlmap / Bash / HTTP)
  PX-->>W: Resposta rastreada + CA verificada
  W->>DB: Gravar fato / ativo / achado + atividade passo a passo
  DB-->>EV: Alteração no grafo
  EV-->>P: Acordar novamente (ciclo fechado)
```

### Cadeias de ataque duráveis e memória compartilhada

Cadeias de ataque reais exigem múltiplos passos ordenados (achar uma injeção → obter credenciais → movimentar lateralmente). O planejador mantém uma **lista de tarefas persistente por tarefa entre despertares**: ele registra a cadeia e só despacha a etapa seguinte quando seus pré-requisitos são comprovados por fatos.

Os workers também podem **pesquisar os traces de execução uns dos outros** (`search_all_worker_traces`, `list_worker_traces`, `get_worker_trace`). Observações intermediárias que ainda não viraram fatos formais (mensagens de erro, fragmentos de resposta, parâmetros ocultos) podem ser reaproveitadas pelo próximo worker.

---

## Recursos

### Evidências reais, não apenas logs de chat

- **Proxy MITM gravador** (`:8788`) com CA gerada automaticamente: toda chamada Bash/HTTP é rastreada, permitindo vincular a requisição e a resposta exatas a um achado. No modo sandbox, o tráfego HTTP(S) dos workers passa primeiro pelo proxy de egress da tarefa (validação de escopo) e segue para o proxy gravador ([docs/SANDBOX.md](docs/SANDBOX.md)).
- **Extensão de navegador** (`extension/`) para alvos autenticados: faça login normalmente (com CAPTCHA, OTP por e-mail ou 2FA), capture a sessão e envie requisições/respostas direto para o repositório de tráfego local.

  <details>
  <summary>Como usar a extensão de captura de tráfego</summary>

  - Carregue a extensão descompactada da pasta `extension/` (Chrome/Edge: Modo Desenvolvedor → Carregar sem compactação);
  - No popup, informe a URL e o token do seu ARTEX e clique em **Start capture** na aba desejada;
  - Navegue normalmente no sistema alvo; requisições/respostas de texto são enviadas em lotes para `POST /api/traffic/ingest` (corpos binários são ignorados, textos truncados em 256 KiB e lotes de até 50 entradas);
  - Clique em **Stop** ao terminar. Todo o histórico permanece armazenado localmente.

  </details>

- **Navegador compartilhado com visualização ao vivo e *Take over*** (Funções → Browser): desabilitado por padrão (cada execução usa seu próprio navegador headless privado). Habilite via `-shared-browser` ou `ARTEX_SHARED_BROWSER=true` para visualizar em tempo real e intervir em CAPTCHAs, códigos 2FA/SMS ou SSO/MFA. Quando aparece uma verificação humana, o agente pausa via `ask_operator`; clique em **Assumir controle**, resolva na tela e clique em **Devolver controle**. Para login em janela nativa completa, utilize `-shared-browser-headed` / `ARTEX_BROWSER_HEADED=true` com `DISPLAY` disponível no host.
  - *Limitação conhecida:* no Linux, o navegador compartilhado/Playwright roda Chromium com `--no-sandbox` dentro do container isolado sem bits setuid e com `no-new-privileges`. Abra apenas páginas confiáveis para o escopo da tarefa.
- **Achados verificados:** cada achado possui nível de prova (POE), status de verificação e notas. Um achado só se torna `verified` com tráfego vinculado e citações literais verificadas na resposta (corpos `gzip`/`deflate` são decodificados automaticamente antes da checagem).
- **Replay de tráfego:** abra qualquer troca capturada e reenvie a requisição (método, URL, cabeçalhos e corpo) direto nos detalhes de tráfego.
- **Ciclo de reteste de vulnerabilidades:** o agente dedicado `retester` reexecuta a prova do achado e registra `Still reproducible / Fixed / Cannot confirm`, preservando evidências originais e relatórios.
- **Relatórios e exportações:** relatórios completos com evidências e arquivos de tarefa armazenados criptografados em repouso.

### Controle sem perder velocidade

- **Portão de interceptação (*Interception gate*):** qualquer chamada de ferramenta pode exigir aprovação humana, com regras por `string`, `regex` ou **prefixo de `argv`** (array JSON de 1 a 8 tokens apenas para `Bash`, ex.: `["git","push"]`). Cada decisão registra quem aprovou: `human`, `rule`, `model`, `system` ou `turbo`.
- **Portão de escopo e alvos (*Target gate*):** define o denominador de cobertura e bloqueia alvos fora do escopo declarado. Toda alteração no portão fica auditada no histórico de atividade com operador, IP de origem e valores anterior/novo.
- **Modo Turbo:** chave por tarefa (desligada por padrão). Quando ativada, aprova automaticamente solicitações de escopo que estejam estritamente **dentro** do escopo previamente autorizado pelo operador (subdomínios de domínios autorizados ou IPs dentro de faixas autorizadas), além de interceptações comuns — mas **nunca** autoriza regras explicitamente bloqueadas (*deny rules*), amplia escopo externo ou libera alterações persistentes em ferramentas customizadas, MCPs ou skills.
- **Orçamentos de execução (*Budgets*):** `ARTEX_TASK_BUDGET_TOKENS` / `ARTEX_TASK_BUDGET_TURNS` limitam o gasto total da tarefa; `ARTEX_INTENT_BUDGET_TOKENS` / `ARTEX_INTENT_BUDGET_TURNS` limitam cada execução individual de worker. Perto do limite, a tarefa entra em encerramento controlado (*wrap-up*) para consolidar achados sem estourar o orçamento.
- **Controle de ruído (*Noise governor*):** `ARTEX_NOISE_PROFILE=quiet|balanced|aggressive` controla a cadência por host (`2`, `5` ou `20` req/s), aplica *jitter*, respeita `Retry-After` em HTTP `429`/`503` e instrui os scanners dos agentes com flags de baixa agressividade.
- **Fronteira contra saída não confiável (ativa por padrão):** envolve resultados de ferramentas entre marcadores com *nonce* para mitigar ataques de *prompt injection* vindos do alvo (`ARTEX_UNTRUSTED_BOUNDARY=0` desabilita).

### Ativos e cobertura

- **Grafo de cobertura e livro-razão (*Coverage ledger*):** destaca ativos em escopo já testados vs não testados, com intenções, fatos e achados vinculados a cada nó.
- **Sincronização ScopeSentry:** importa alvos e ativos de uma instância [ScopeSentry](https://github.com/Autumn-27/ScopeSentry) por projeto ou tarefa diretamente para o grafo de ativos.
- **Categorias, templates, relações e arquivamento de tarefas.**

### Plataforma

- **Perfis de LLM com failover:** Anthropic, OpenAI, gateways compatíveis com OpenAI, Bedrock Gateway e Ollama local sem chave.
- **Contabilização de tokens e gravação de prompts/respostas LLM.**
- **Servidores MCP, skills, memória e workspace por tarefa.**
- **Análise estática opcional com Ghidra (`ghidra_*`):** sidecar isolado para decompilar binários, extrair strings e ranquear superfície de ataque; veja [`docs/ghidra.md`](docs/ghidra.md).
- **Pesquisa Web:** suporte a Brave, Tavily ou Keenable configurável em **Sistema → Configurações** com chave criptografada em repouso.
- **Binário único:** frontend Next.js embutido via `go:embed`; PostgreSQL é a única dependência externa.

---

## Instalação

> Requer **PostgreSQL 16+**; a exploração requer um **LLM** (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY` ou Ollama/gateway compatível configurável na UI).

### Opção 1: Script de instalação rápida (recomendado)

```bash
git clone https://github.com/nks1097/artex-deep-red.git
cd artex-deep-red
./install.sh
```

O script detecta ou instala o Docker e oferece **① tudo via Docker** (gera `.env`, compila painel, runner e imagens sandbox, e sobe o stack) ou **② compilação e execução local**.

### Opção 2: Docker Compose (Build local ou GHCR)

Compile localmente a partir do repositório:

```bash
git clone https://github.com/nks1097/artex-deep-red.git
cd artex-deep-red
cp .env.example .env            # defina POSTGRES_PASSWORD e ARTEX_RUNNER_TOKEN (veja "Como gerar o ARTEX_RUNNER_TOKEN" acima)
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy
docker compose up -d
# → http://localhost:8787
```

Requer o plugin Docker **buildx** (`docker buildx version`). Em sistemas Linux/Docker Engine sem BuildKit nativo, instale `docker-buildx-plugin` (ou `brew install docker-buildx` no macOS).

Em `.env`, coloque aspas caso a senha contenha `#`, e use `$$` para `$` literal. A imagem principal e o container `artex-worker` já incluem todas as ferramentas listadas em [docs/FERRAMENTAS.md](docs/FERRAMENTAS.md), templates Nuclei em `/opt/nuclei-templates`, wordlists em `/opt/wordlists/` (conjuntos extras via `wordlists/fetch-seclists.sh`) e skills em `/app/skills`.

#### Stack via imagens pré-compiladas (GHCR)

`docker-compose.ghcr.yml` executa o stack completo usando as imagens publicadas no GitHub Container Registry (`ghcr.io/nks1097/...`):

```bash
cp .env.example .env            # defina POSTGRES_PASSWORD e ARTEX_RUNNER_TOKEN (veja "Como gerar o ARTEX_RUNNER_TOKEN" acima)
docker compose -f docker-compose.ghcr.yml --profile build-only pull
docker compose -f docker-compose.ghcr.yml up -d
# → http://localhost:8787
```

#### Docker Desktop no Windows e macOS

O Docker Desktop roda dentro de uma VM Linux e serve diretórios do host (`./data`, `./keys`, `./skills`) como *bind mounts* que ignoram `chown`/`chmod` estritos (forçando `0777` no Windows/WSL ou `fakeowner` no macOS). Por segurança, o autoteste de isolamento do ARTEX recusa subir nesse cenário para impedir que o executor `uid 10001` escreva em diretórios restritos do painel.

Para resolver mantendo **o isolamento 100% ativo**, adicione o overlay `docker-compose.desktop.yml`, que troca esses três diretórios por *named volumes* gerenciados dentro do filesystem Linux da VM:

```bash
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy
docker compose -f docker-compose.yml -f docker-compose.desktop.yml up -d
```

Se atualizar as skills localmente no Docker Desktop, sincronize o volume de skills para que o stack em execução veja as alterações imediatamente:

```bash
docker compose -f docker-compose.yml -f docker-compose.desktop.yml cp ./skills/. artex:/app/skills
```

*(Instalações em Linux nativo sobre ext4/xfs não precisam do `docker-compose.desktop.yml`.)*

### Opcional: Análise estática de binários com Ghidra

Suba o sidecar isolado do Ghidra (`internal: true`, sem acesso externo à internet, `read_only`, `cap_drop: ALL`) para habilitar as ferramentas `ghidra_*`:

```bash
docker compose -f docker-compose.yml -f docker-compose.ghidra.yml up -d
```

Consulte [`docs/ghidra.md`](docs/ghidra.md) para detalhes de configuração e limites de recursos.

### Opção 3: Binários pré-compilados (Releases)

Baixe o arquivo `.zip` da sua plataforma na aba [Releases](https://github.com/nks1097/artex-deep-red/releases), contendo `artex`, `start.sh` (`start.bat` no Windows), `skills/` e `config.example.json`:

```bash
cp config.example.json config.json   # configure a conexão PostgreSQL
./start.sh                           # → http://localhost:8787
```

Para validar integridade de releases publicados pelo GitHub Actions (`v*`):

```bash
sha256sum -c SHA256SUMS
gh attestation verify <zip> --repo nks1097/artex-deep-red
```

### Opção 4: Compilar binário único do código-fonte

Requer Node.js >= 20.9 (Node 22 LTS recomendado) e Go:

```bash
cd web && npm ci && npm run build:static && cd ..
cp -r web/out server/webui/dist
CGO_ENABLED=0 go build -tags embedui -o artex ./cmd/artex
./start.sh
```

### Opção 5: Pacotes multi-plataforma

```bash
./build.sh --release
# saída: dist/artex-<versao>-*.zip

ARTEX_TARGETS=linux/amd64,windows/amd64 ./build.sh --release
```

---

## Configuração

**Banco de dados** (`config.json`, `ARTEX_PG_DSN` ou variáveis `ARTEX_PG_*`):

```json
{
  "database": {
    "host": "127.0.0.1", "port": 5432,
    "user": "artex", "password": "yourpass",
    "dbname": "artex", "sslmode": "disable"
  }
}
```

**LLM:** defina `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` ou cadastre diretamente em **Sistema → LLM** (incluindo Ollama local em `http://127.0.0.1:11434/v1`). Variáveis opcionais: `ARTEX_LLM_PROVIDER` (`anthropic | openai | openai-responses | ollama | bedrock-gateway`), `ARTEX_LLM_MODEL`, `ARTEX_LLM_BASE_URL`, `ARTEX_LLM_PROXY`, `ARTEX_LLM_PRIVATE_ENDPOINTS` (ex.: `host.docker.internal:11434` para permitir testes em endpoints privados locais).

- **Dica de Base URL:** para o formato **Anthropic**, informe o host **sem** `/v1` (`https://api.anthropic.com`). Para provedores formato **OpenAI**, mantenha `/v1` no final (`https://api.openai.com/v1`).
- **Armazenamento de arquivos frios (S3 opcional):** defina `ARTEX_ARCHIVE_STORAGE=s3` para liberar espaço local após verificação ([docs/task-archive-storage.md](docs/task-archive-storage.md)).
- **Concorrência:** workers simultâneos por tarefa em **Sistema → Configurações** (padrão `3`).
- **Detecção de loops de polling e falhas:** `ARTEX_ANTIPOLL_REPEAT` (padrão `3`) e `ARTEX_FAILLOOP_REPEAT` (padrão `3`) pausam um worker preso repetindo a mesma chamada idêntica.
- **Resolvedores DNS de enriquecimento:** `ARTEX_DNS_RESOLVERS` (padrão usa `/etc/resolv.conf`; `off` desativa).
- **Sidecar JEPA opcional:** `ARTEX_JEPA_MODE=off|shadow|active` com `docker-compose.jepa.yml` ([docs/jepa.md](docs/jepa.md)).
- **Flags de execução:** `./start.sh -addr :8787 -proxy :8788`.

### PostgreSQL externo

Por padrão o `docker-compose.yml` inclui o serviço `postgres`. Para apontar para um PostgreSQL 16+ externo, configure `ARTEX_PG_DSN` ou as variáveis individuais `ARTEX_PG_HOST`, `ARTEX_PG_PORT`, `ARTEX_PG_USER`, `ARTEX_PG_PASSWORD`, `ARTEX_PG_DBNAME` e `ARTEX_PG_SSLMODE` (recomendado quando a senha tiver caracteres especiais como `/`, `?`, `@`, `:`). O diretório `data/` continua armazenando localmente payloads de tráfego, logs de LLM e arquivos de trabalho das tarefas.

### Deploy atrás de Proxy Reverso (Nginx / HTTPS na porta 443)

Como frontend, API e SSE compartilham a porta `8787` (`127.0.0.1:8787` por padrão), mantenha `8787` interna e exponha apenas HTTPS `:443` com buffering desativado para o stream SSE:

```nginx
server {
    listen 443 ssl;
    server_name seu.dominio.com;

    location / {
        client_max_body_size 513m;
        proxy_request_buffering off;

        proxy_pass http://127.0.0.1:8787;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 3600s;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
    }
}
```

Configure `ARTEX_TRUSTED_PROXIES` (ex.: `127.0.0.1/32` ou o gateway da rede Docker) para atribuição correta do IP do cliente no limite de tentativas de login (10 por minuto por IP) e envio automático de HSTS. Para embutir o console em `iframe`, configure `ARTEX_FRAME_ANCESTORS` com as origens HTTPS permitidas.

---

## Operações

### Backups e chaves de criptografia

```bash
scripts/backup.sh --with-data          # dump do Postgres + backup de ./data (retém 14)
scripts/backup.sh --keep 7             # somente dump do Postgres (retém 7)
```

> **Importante:** segredos gravados no banco (chaves de LLM, headers customizados, credenciais de tarefas, tokens MCP/notificações) são criptografados com AES-256-GCM pela chave em `keys/secret.key` (ou `ARTEX_SECRET_KEY`). **Faça backup do volume/diretório `keys/` junto com o dump do banco** — sem essa chave o ARTEX recusa iniciar diante de segredos criptografados.

No Docker Desktop (named volumes), faça backup direto dos volumes ou copie via `docker compose -f docker-compose.yml -f docker-compose.desktop.yml cp artex:/app/data ./data` e `.../app/keys ./keys`.

### Atualização (*Upgrading*)

As migrações SQL (`schema.sql` e `db/migrations/`) rodam automaticamente na inicialização em transações seguras:

```bash
./update.sh
```

Ou manualmente via Docker Compose:

```bash
git pull
docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy
docker compose -f docker-compose.yml -f docker-compose.desktop.yml up -d
docker compose -f docker-compose.yml -f docker-compose.desktop.yml cp ./skills/. artex:/app/skills
```

---

## Desenvolvimento

```bash
./dev.sh    # backend(:8787) + proxy de tráfego(:8788) + frontend next dev(:5173) → http://localhost:5173
```

- Backend: `go run ./cmd/artex` (sem `-tags embedui`, o frontend não vai embutido)
- Frontend: `cd web && npm run dev` (proxy reverso para `/api` com *hot reload*)
- Testes Go: `go test ./...`
- Checagens rápidas de CI: `./scripts/verify.sh` (`--full` inclui `-race` e build estático web; `--security` executa `govulncheck`)
- Preview com dados simulados (sem backend): `cd web && NEXT_PUBLIC_MOCK=1 npm run dev`

---

## Arquitetura

O **ARTEX DEEP RED** é um **sistema autônomo de pentest multi-agente orientado por LLMs**: um backend Go (com frontend Next.js embutido via `go:embed`) conectado ao PostgreSQL, construído sobre o SDK [`norma`](https://github.com/Autumn-27/norma) (`agentcore` / `tool` / `permission` / `harness` / `memory` / `transcript`).

```mermaid
flowchart TB
  subgraph FE["Frontend Next.js (binário único via go:embed)"]
    UI["Painel · Tarefas · Ativos · Cobertura · Tráfego · Workspace · Configurações"]
  end
  subgraph SRV["server (Go net/http)"]
    API["REST /api/*  Autenticação JWT  SSE"]
    ENG["engine · loop de agendamento"]
    MGR["Manager · ciclo de vida de tarefas e stores"]
  end
  subgraph AG["agent (norma SDK)"]
    GO["goals · decomposição de metas + escopo"]
    PL["planner · gerador único de intenções"]
    WK["worker · executor ×N (container isolado)"]
    MA["mainagent · human-in-the-loop"]
  end
  subgraph DB["PostgreSQL"]
    AGRAPH["Grafo de ativos · assets / companies / task_scope"]
    EGRAPH["Grafo de exploração · exploration_nodes / anchors / activity"]
  end
  subgraph SUB["Subsistemas de apoio"]
    PROXY["Proxy MITM gravador + CA própria"]
    GUARD["guard / intercept · portão de aprovação"]
    ENR["enrich · enriquecimento assíncrono DNS/HTTP"]
    EXT["MCP · skills · memória · relatórios"]
  end

  UI -->|HTTP| API
  API --> MGR --> ENG
  ENG --> PL
  ENG --> WK
  API --> MA
  API --> GO
  PL --> DB
  WK --> DB
  MA --> DB
  GO --> DB
  WK -->|"Bash / HTTP rastreados"| PROXY
  WK --> GUARD
  WK --> ENR
  PL -.-> EXT
  WK -.-> EXT
  MA -.-> EXT
```

| Camada | Responsabilidade |
| --- | --- |
| **Frontend** | Exportação estática Next.js embutida por `go:embed`; tarefas, ativos, grafos de exploração/cobertura, tráfego e chat *human-in-the-loop* |
| **server** | Roteamento `net/http`, autenticação JWT, SSE; `Manager` coordena tarefas, motores e bancos |
| **engine** | Uma goroutine `plannerLoop` + `N` goroutines de *worker* por tarefa; controle de timeouts/pausas |
| **agent** | `goals` / `planner` / `worker` / `mainagent`; `ToolSet` expõe os dois grafos como ferramentas ao LLM |
| **db** | Persistência PostgreSQL (`pgx`); schema e migrações versionadas aplicadas na inicialização |
| **Apoio** | Proxy gravador MITM, portão de aprovação, enriquecimento assíncrono, MCP, skills, memória e relatórios |

Para o mapa detalhado em nível de código consulte [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); para operação, backups e rotação de chaves veja [docs/OPS.md](docs/OPS.md).

---

## Segurança

Relate vulnerabilidades de segurança de forma privada via GitHub Security Advisories; consulte [SECURITY.md](SECURITY.md).

Propriedades de segurança implementadas:

- **Segredos em repouso:** chaves de LLM, proxies, headers de gateway, variáveis MCP, credenciais de tarefas, tokens de bot/notificação, regras de reescrita e snapshots de tráfego são criptografados com **AES-256-GCM** usando `keys/secret.key` (ou `ARTEX_SECRET_KEY`).
- **Configuração inicial protegida:** `/setup` exige token único exibido nos logs de inicialização; bind padrão em `127.0.0.1`.
- **Proteção contra força bruta no login:** 10 tentativas por minuto por IP (`ARTEX_TRUSTED_PROXIES`).
- **Fronteira de dados não confiáveis:** saídas de ferramentas são isoladas contra *prompt injection* por padrão.
- **Integridade de supply chain:** artefatos Docker e binários usam digests SHA-256 pinados, CycloneDX SBOM e atestação de build.

---

## Sobre este projeto

O **ARTEX DEEP RED** (`nks1097/artex-deep-red`) é uma edição customizada em **Português (PT-BR)**, tema escuro `#000000 + Deep Red` e suíte expandida de scanners no sandbox worker, construída sobre o projeto comunitário [BaaRai/ARTEX](https://github.com/BaaRai/ARTEX) — continuação mantida do projeto ARTEX criado originalmente por [Autumn-27](https://github.com/Autumn-27), sob a mesma licença **AGPL-3.0**.

---

## Referências

- [Cairn](https://github.com/oritera/Cairn)
- Interface de detalhes de aprovação inspirada em [AegisHook](https://github.com/RuoJi6/AegisHook)

---

## Licença e Termo de Responsabilidade

### Licença Open Source

Este projeto é licenciado sob a **GNU Affero General Public License v3.0 (AGPL-3.0)**; consulte o arquivo [LICENSE](LICENSE) para os termos completos.

Qualquer pessoa pode usar, modificar e distribuir este projeto, porém **trabalhos derivados também devem ter o código-fonte aberto sob AGPL-3.0**; em especial, **se você modificar este projeto e disponibilizá-lo a usuários através de rede (por exemplo, como serviço online), deverá disponibilizar o código-fonte completo correspondente a esses usuários**.

> **Importante:** a licença open source não restringe o uso legal, porém as restrições de uso e isenção abaixo constituem termos adicionais de responsabilidade dos mantenedores.

**O ARTEX DEEP RED é uma ferramenta de segurança ofensiva. Utilize-o exclusivamente em sistemas de sua propriedade ou contra alvos explicitamente autorizados para teste (laboratórios próprios, ativos da sua organização ou programas de bug bounty / divulgação coordenada dentro do escopo publicado e das regras de engajamento). Qualquer uso sem autorização viola estes termos.**

### Uso permitido

- Ler, estudar e auditar o código-fonte deste projeto;
- Executar contra sistemas próprios ou ambientes de laboratório isolados;
- Executar contra alvos autorizados de bug bounty / pentest dentro do escopo contratado e regras de engajamento;
- Pesquisa acadêmica e revisão de segurança defensiva/ofensiva autorizada.

### Ações proibidas

- Escanear, sondar, explorar ou atacar qualquer site, serviço online ou sistema em rede sem autorização explícita do proprietário;
- Testar fora do escopo publicado de um programa ou violar regras de engajamento;
- Invasão ilegal, exfiltração não autorizada, extorsão, negação de serviço (DoS) ou qualquer atividade criminosa/destrutiva;
- Qualquer uso que viole as leis e regulamentações vigentes.

### Responsabilidade de conformidade e isenção de garantias

Os usuários devem cumprir integralmente as leis de cibersegurança, proteção de dados e crimes cibernéticos aplicáveis. **Toda responsabilidade legal decorrente do uso desta ferramenta recai exclusivamente sobre o usuário.** Este software é fornecido "como está", sem garantias de qualquer tipo.

---

## Sandbox em Container (`ARTEX_SANDBOX=required` por padrão)

> **Comportamento padrão:** `ARTEX_SANDBOX` vem ativo como `required`. Comandos dos agentes (`Bash`, shell interativo e scripts) executam dentro de containers descartáveis por tarefa **`artex-worker`** gerenciados pelo **`artex-runner`**, nunca diretamente no container do painel. Se `artex-runner` estiver indisponível, o ARTEX recusa iniciar tarefas sem fallback local. Para desabilitar apenas em desenvolvimento local, defina `ARTEX_SANDBOX=off`.

Construção manual completa a partir do código-fonte:

```bash
# Defina ARTEX_RUNNER_TOKEN no .env com a saída de:
openssl rand -hex 32

docker compose build artex artex-runner
docker compose --profile build-only build artex-worker artex-egress-proxy
docker compose up -d
```

Não coloque `ARTEX_RUNNER_TOKEN=$(openssl rand -hex 32)` literalmente no `.env` (o Compose não executa subcomandos no `.env`). Tanto o painel quanto o `artex-runner` recusam iniciar caso o token contenha `$(` ou `${`.

Consulte [`docs/SANDBOX.md`](docs/SANDBOX.md) para detalhes da API do runner, rede interna por tarefa, proxy allowlist HTTP/SOCKS5 e limites de isolamento.
