# Compasso — Execução dos casos de teste CT-05 a CT-18

Registro da execução dos casos do documento *Compasso — Casos de teste por página e fluxo do usuário* (v2.0, 26/11/2026). CT-01 a CT-04 foram conferidos antes, na mesma sessão, e também passaram; o resumo deles está no fim.

## Preparação e registro

| Campo | Valor |
| --- | --- |
| Ambiente/versão | compasso 1.0.0, commit `ecdaa99`, servidor local `node server/local.mjs` (Node 22.23), SQLite em `.local/compasso.sqlite` |
| URL | http://127.0.0.1:5173 |
| Navegador/dispositivo | Navegador embutido do app Claude (Chromium), Linux. Viewport padrão 535×605 (layout de celular); CT-17 também em 1440×900 e 390×844. Fuso do navegador: UTC |
| Executor | Claude (assistente), a pedido de Matheus |
| Data | 01/12/2026 |
| Contas | Contas novas exclusivas `ct05@`, `ct06.adulto@`, `ct06.crianca@`, `ct07@`, `ct08@`, `ct14@`, `ct18@` (domínio `compasso.test`), com a senha sugerida no documento |

**Como foi executado.** Cliques e teclas reais nos passos de entrada (abrir aula, escolher resposta, verificar, tocar teclas, atalhos A–K/Z, Tab/Shift+Tab/Enter/Espaço, salvar perfil, trocar tema). Nos fluxos repetitivos (seis aulas do CT-07, repetições do CT-08, marcos do CT-12) os mesmos botões foram acionados por script na página. Os resultados foram lidos da tela e conferidos com `GET /api/me`.

**Som.** Não há escuta humana. O som foi verificado instrumentando a Web Audio na página: cada nota registrada abaixo é a amostra FluidR3 que de fato começou a tocar (`instrumento:nota`, por exemplo `piano:C4`). A qualidade percebida do timbre continua dependendo de escuta manual.

**Falha de rede (CT-18).** Na primeira execução, simulada interceptando o `fetch` da página. O modo "offline" rejeita a requisição como o navegador faz sem rede. O modo "resposta perdida" deixa a requisição chegar ao servidor e descarta a resposta. Os passos de rede caída foram depois reexecutados com a emulação Offline real do Chrome DevTools (ver [CT-18](#ct-18--recuperar-falha-ao-salvar-aula-ou-perfil)). O cenário "resposta perdida" continua dependendo de interceptação.

Evidências em [`docs/evidencias/`](evidencias/).

## Resumo

| Caso | Status | Defeito |
| --- | --- | --- |
| CT-05 Ler, responder e receber feedback | Aprovado | — |
| CT-06 Aprovar, reprovar e tentar novamente | Aprovado | — |
| CT-07 Desbloquear e concluir as seis aulas | Aprovado | — |
| CT-08 Refazer sem duplicar XP | Aprovado | — |
| CT-09 Tocar piano e ouvir duas mãos | Aprovado | — |
| CT-10 Praticar guitarra, bateria e andamento | Aprovado | DEF-05 (volume do chimbal, achado na medição de áudio; corrigido) |
| CT-11 Ouvir, acertar e errar no treino livre | Aprovado | DEF-04 (texto) |
| CT-12 Conferir histórico, XP e medalhas | Aprovado | DEF-04 (texto) |
| CT-13 Editar e persistir o perfil | Aprovado | DEF-01 |
| CT-14 Adaptar experiência por idade | Aprovado | — |
| CT-15 Preservar progresso após novo acesso | Aprovado | — |
| CT-16 Trocar tema e manter a escolha | Aprovado | — |
| CT-17 Usar desktop, celular e teclado | Aprovado | DEF-03 (usabilidade) |
| CT-18 Recuperar falha ao salvar aula ou perfil | Aprovado | DEF-02 |

Nenhum caso foi reprovado. Os defeitos são de severidade baixa e não impedem o resultado esperado. Todos foram corrigidos e reverificados no navegador (ver [Correções e reteste](#correções-e-reteste)).

## Defeitos encontrados

Descrição conforme a versão testada (commit `ecdaa99`).

| ID | Severidade | Descrição | Situação |
| --- | --- | --- | --- |
| DEF-01 | Baixa | A confirmação "Perfil atualizado." usava o mesmo bloco de erro (`className="error"`, `role="alert"`, fundo vermelho) e continuava visível ao trocar de página, até recarregar ou sair. | Corrigido |
| DEF-02 | Baixa | Sem rede, a mensagem exibida era o texto técnico do navegador, em inglês: "Failed to fetch". `request()` não tratava erro de rede nem resposta que não fosse JSON. Acontecia no perfil e na conclusão de aula. | Corrigido |
| DEF-03 | Baixa (usabilidade) | Ao abrir uma aula pelo teclado, o foco ficava no botão da página de fundo. Tab percorria a página atrás do modal (7 Tabs até "Fechar aula" no desktop), e Esc não fechava. O modal não prendia o foco. | Corrigido |
| DEF-04 | Cosmético | Plural fixo com valor 1: "1 aulas", "1 dias", "1 acertos nesta sessão". | Corrigido |
| DEF-05 | Baixa (áudio) | Achado na medição de áudio de 01/12/2026: a amostra do Chimbal (`drums:Gb2`) tem pico de −33,9 dBFS, cerca de 17 dB abaixo da Caixa, e o app tocava os três pads com o mesmo ganho. O som é distinto, como o CT-10 pede, mas ficava muito mais baixo que Bumbo e Caixa. | Corrigido |

## CT-05 — Ler, responder e receber feedback

**Pré-condição:** conta `ct05@` autenticada, sem aulas; primeira aula disponível.

| Passo | Resultado observado |
| --- | --- |
| 1 | "As sete notas musicais" abriu com o texto adulto e o teclado. Dó e Mi tocaram (2 amostras iniciadas). "Praticar o que aprendi" levou a "DESAFIO 1 DE 3". |
| 2 | Sem escolha, "Verificar resposta" estava desabilitado. Com Mi: "Isso mesmo!" e a explicação "A sequência é Dó, Ré, Mi, Fá, Sol, Lá, Si."; Mi marcada como correta e as três opções bloqueadas. |
| 3 | Na questão 2, "Cinco" (errada): "Vamos aprender com essa.", a explicação e "Sete" marcada como correta; opções bloqueadas. |
| 4 | "Fechar aula" fechou sem gravar: progresso vazio no servidor e 0 XP no topo. Ao reabrir, a aula voltou a "APRENDA E EXPERIMENTE" com o conteúdo. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Observação:** a alternativa errada escolhida fica só com o destaque de "selecionada", sem cor de erro. A correta é indicada com ✓.
**Evidências:** `CT-05-passo1-conteudo.jpg`, `CT-05-passo2-verificar-desabilitado.jpg`, `CT-05-passo2-resposta-correta.jpg`, `CT-05-passo3-resposta-errada.jpg`, `CT-05-passo4-reaberta.jpg`.

## CT-06 — Aprovar, reprovar e tentar novamente

**Pré-condição:** contas novas `ct06.adulto@` (adulto) e `ct06.crianca@` (até 12 anos).

| Passo | Resultado observado |
| --- | --- |
| 1 | Adulto, 1 de 3 corretas (33%): "Você precisa de pelo menos 60%. Revise a aula e tente novamente." Nada salvo, 0 XP, "Ritmo, pulso e compasso" continuou desabilitada. |
| 2 | "Revisar e tentar novamente" voltou ao conteúdo da aula. 2 de 3 (67%): "Aula concluída", salvo `67% / 34 XP`, próxima aula liberada. |
| 3 | Criança (visual `junior`, 2 questões): 1 de 2 (50%) reprovou, 0 XP, próxima bloqueada. Após revisar, 2 de 2 (100%) aprovou com `50 XP`. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Observação:** a tela de reprovação não mostra o percentual obtido (33%, 50%), só a regra dos 60%. O percentual aparece no histórico quando a aula é aprovada.
**Evidências:** `CT-06-passo1-adulto-reprovado-33.jpg`, `CT-06-passo2-adulto-aprovado-67.jpg`.

## CT-07 — Desbloquear e concluir as seis aulas

**Pré-condição:** conta nova `ct07@`, adulta, sem aulas.

| Passo | Resultado observado |
| --- | --- |
| 1 | Cinco módulos e seis aulas. Só o módulo 1 estava aberto, com "As sete notas musicais" habilitada e "Ritmo, pulso e compasso" desabilitada; módulos 2 a 5 bloqueados. |
| 2–3 | Cada aula foi aberta só depois da anterior aprovada, usando o laboratório e o gabarito. Laboratórios: teclado (Dó, Mi), metrônomo (3 cliques em 1,6 s), pauta SVG com Sol na 2ª linha, teclado (Dó–Fá), acordes Dó maior e Dó menor (6 amostras), exemplo Dó–Sol. Todas as respostas tiveram "Isso mesmo!". |
| — | Percentuais após cada aprovação: **17%, 33%, 50%, 67%, 83%, 100%**. |
| 4 | Ao final: 6/6, **300 XP**, os cinco módulos "Concluído". "Continuar aprendendo" (clique real) abriu "As sete notas musicais" para revisão. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Evidências:** `CT-07-passo1-conta-nova.jpg`, `CT-07-passo2-modulos-concluidos.jpg`, `CT-07-passo4-continuar-abre-primeira.jpg`.

## CT-08 — Refazer sem duplicar XP

**Pré-condição:** conta `ct08@` com "As sete notas musicais" aprovada em 67% (34 XP).

| Passo | Resultado observado |
| --- | --- |
| 1 | Refeita com 100%: registro passou a `100% / 50 XP` (+16 XP), total 50. |
| 2 | Repetida com 100%: continuou 50 XP. Refeita com 67%: continuou `100% / 50 XP`. |
| 3 | Histórico com uma única entrada ("100% de acerto · 50 XP"), topo 50 XP, "Ritmo, pulso e compasso" ainda liberada. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Evidências:** `CT-08-passo3-historico-uma-entrada.jpg`.

## CT-09 — Tocar piano e ouvir duas mãos

**Pré-condição:** Instrumentos › Piano.

| Passo | Resultado observado |
| --- | --- |
| 1 | Cliques reais em Dó, Dó♯, Sol♯ e Dó agudo tocaram `piano:C4`, `Db4`, `Ab4`, `C5`. |
| 2 | Teclas reais A S D F G H J K tocaram C4, D4, E4, F4, G4, A4, B4, C5 (Dó a Dó). Z tocou `piano:C3` (Dó grave). |
| 3 | "Ouvir as duas mãos" agendou C3 junto com C4, seguido de D4, E4 e F4 (intervalo de 0,45 s). Ao clicar de novo e mudar para Minha trilha, as notas agendadas receberam parada imediata. XP continuou 0. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado (som verificado pela amostra tocada; sem escuta humana).
**Evidências:** `CT-09-passo2-teclado.jpg`.

## CT-10 — Praticar guitarra, bateria e andamento

| Passo | Resultado observado |
| --- | --- |
| 1 | Guitarra com tablatura de 3 cordas. "Ouvir o solo" tocou `guitar:` A4, C5, A4, G4, E4, G4, A4, coerente com a tablatura. |
| 2 | Bumbo, Caixa e Chimbal tocaram `drums:C2`, `D2`, `Gb2`, três amostras distintas. |
| 3 | Metrônomo: 80 BPM a cada 750 ms; 40 BPM a cada 1501 ms; 180 BPM a cada 333 ms. Acento (1000 Hz) a cada 4 tempos, os demais a 700 Hz. Valores fora da faixa (250 e 10) ficaram limitados a 180 e 40 BPM. Parar: 0 cliques em 1,5 s. |
| 4 | Reiniciado e trocado para Piano: 0 cliques em 2 s. Reiniciado e trocado para Minha trilha: 0 cliques em 2 s. XP continuou 0. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Observação:** mudar o BPM com o metrônomo ligado reinicia a contagem no tempo 1.
**Evidências:** `CT-10-passo1-guitarra-tablatura.jpg`.

## CT-11 — Ouvir, acertar e errar no treino livre

| Passo | Resultado observado |
| --- | --- |
| 1 | Desceu, Subiu e Ficou igual começaram bloqueadas. "Ouvir as notas" tocou `piano:C4` e depois `G4` e liberou as opções. |
| 2 | "Subiu": "Isso! Você reconheceu a direção."; contador em 1; opções bloqueadas. |
| 3 | "Novo desafio" bloqueou as opções até ouvir de novo. O exemplo sorteado foi G4 → C4 (desceu). Ao responder "Subiu": "A resposta é: desceu. Ouça novamente e compare.", e o contador continuou em 1. |
| 4 | Ao sair para Minha trilha e voltar, o contador voltou a 0. XP continuou 0. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado; ver DEF-04 ("1 acertos").
**Evidências:** `CT-11-passo3-erro-direcao.jpg`.

## CT-12 — Conferir histórico, XP e medalhas

**Pré-condição:** conta `ct05@` sem aulas concluídas.

| Marco | XP / aulas / dias | Medalhas | Histórico |
| --- | --- | --- | --- |
| 0 aulas | 0 / 0 / 0 | nenhuma | convite "Sua primeira conquista está a uma aula de distância." |
| 1 aula | 50 / 1 / 1 | Primeira nota | 1 entrada |
| 3 aulas | 150 / 3 / 1 | Primeira nota, Em harmonia | 3 entradas |
| 6 aulas | 300 / 6 / 1 | as três, incluindo Ouvido musical | 6 entradas, 50 XP cada, soma igual ao topo |

Após recarregar: os mesmos 300 XP, 6 aulas, 3 medalhas e 6 entradas.

**Dias de prática.** Na conta `ct07@`, só as datas de conclusão foram alteradas no banco local: duas aulas em 24/11, uma em 28/11 e três em 01/12. O contador mostrou **3 dias**, sem exigir dias consecutivos. Refazer uma aula não alterou a data da primeira conclusão. O cálculo usa o fuso do navegador (UTC nesta execução).

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado; ver DEF-04 ("1 aulas", "1 dias").
**Evidências:** `CT-12-passo2-medalhas-6-aulas.jpg`.

## CT-13 — Editar e persistir o perfil

**Pré-condição:** conta `ct05@` autenticada, 300 XP.

| Passo | Resultado observado |
| --- | --- |
| 1 | Perfil pelo avatar: nome, e-mail **desabilitado**, faixa adulta, Piano. |
| 2 | Nome vazio barrado pelo navegador (campo obrigatório). Nome só com espaços enviado e rejeitado pelo servidor: "Confira os campos do perfil.", nome inalterado. |
| 3 | "Marina Teste" + Guitarra (digitação e cliques reais): "Alterações salvas.", saudação "No seu ritmo, Marina." e avatar "M". Após recarregar: nome e Guitarra salvos, e-mail inalterado, 300 XP. A página Instrumentos abriu em **Piano**, como o caso prevê. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado; ver DEF-01.
**Evidências:** `CT-13-passo3-perfil-salvo.jpg`, `CT-13-defeito-aviso-estilo-erro.jpg`.

## CT-14 — Adaptar experiência por idade

**Pré-condição:** conta `ct14@` autenticada.

| Faixa salva | Visual | Texto de "As sete notas musicais" | Desafios |
| --- | --- | --- | --- |
| Até 12 anos | `app junior` (fonte maior, cantos arredondados) | "Cada nota tem um nome! Cante comigo…" | 2 |
| 13 a 17 anos | padrão | "Pense nas notas como as peças de uma melodia…" (texto próprio) | 3 |
| 18 anos ou mais | padrão | "Dó, Ré, Mi, Fá, Sol, Lá e Si são os nomes…" (geral) | 3 |

Em "Ritmo, pulso e compasso", que não tem texto adolescente, a faixa 13–17 recebeu o texto geral. A aula aprovada como criança (`100% / 50 XP`) continuou salva depois de mudar para adolescente e para adulto.

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Evidências:** `CT-14-passo2-texto-infantil.jpg`.

## CT-15 — Preservar progresso após novo acesso

**Pré-condição:** conta `ct06.adulto@` com 1 aula em 67% / 34 XP.

| Momento | Página | Topo | Trilha | Histórico | Medalhas | Perfil |
| --- | --- | --- | --- | --- | --- | --- |
| Antes | Minha trilha | 1 dia, 34 XP | 1 de 6, 17%, próxima liberada | 67% · 34 XP | Primeira nota | CT06 ADULTO, adulto, piano |
| Após recarregar | **Minha trilha** | igual | igual | igual | igual | igual |
| Após sair e entrar | Minha trilha | igual | igual | igual | igual | igual |

Como visitante, entre a saída e a nova entrada, o topo mostrou 0 / 0. A confirmação de conclusão foi vista em CT-06.

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.

## CT-16 — Trocar tema e manter a escolha

O sistema do navegador já estava em modo escuro. Por isso a persistência foi testada com o modo claro, que contraria a preferência do sistema.

| Passo | Resultado observado |
| --- | --- |
| 1 | Botão "Ativar modo claro" deixou o tema claro, salvou `light` e passou a se chamar "Ativar modo escuro". Clicando de novo, voltou ao escuro, salvou `dark` e mudou a cor da barra do navegador para `#101a17`. |
| 2 | Trilha, Instrumentos e o modal de aula legíveis nos dois temas. XP inalterado. |
| 3 | Com o claro salvo, recarregar manteve o tema claro, mesmo com o sistema escuro. Depois foi possível voltar ao escuro. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado.
**Evidências:** `CT-16-passo3-claro-apos-recarregar.jpg`, `CT-16-passo2-escuro-instrumentos.jpg`.

## CT-17 — Usar desktop, celular e teclado

| Passo | Resultado observado |
| --- | --- |
| Desktop 1440×900 | Barra lateral com as 4 áreas; as 5 áreas abriram (incluindo o perfil). Sem rolagem horizontal. |
| Celular 390×844 | Navegação inferior fixa (y 780–844) com as 4 áreas; avatar abre o perfil; "Sair da conta" fica acima da barra ao rolar. Sem rolagem horizontal. Nos modais de cadastro e de aula, "Criar minha conta", "Já tenho uma conta", "Praticar o que aprendi" e "Verificar resposta" ficaram visíveis e clicáveis, sem sobreposição. |
| Teclado (desktop) | Tab percorreu logotipo → Minha trilha → Instrumentos → Treino auditivo → Conquistas → perfil lateral → tema → avatar, com contorno de foco de 3 px. Shift+Tab voltou. Espaço alternou o tema, e Enter abriu o perfil e uma aula. |
| Modal pelo teclado | Ver DEF-03: o foco não entra no modal da aula, Tab segue pela página de fundo e Esc não fecha. |

**Status:** Aprovado | **Resultado/defeito:** Conteúdo e ações acessíveis; DEF-03 registrado como defeito de usabilidade, como o caso pede. Conformidade integral de acessibilidade não verificada.
**Evidências:** `CT-17-passo2-celular-cadastro.jpg`.

## CT-18 — Recuperar falha ao salvar aula ou perfil

**Pré-condição:** conta `ct18@`; falha de rede simulada na página.

| Passo | Resultado observado |
| --- | --- |
| 1 | Perfil alterado ("Rede Teste", Bateria) e salvo sem rede: mensagem "Failed to fetch" (DEF-02), botão reabilitado, sem "Alterações salvas.", campos preenchidos mantidos, nada gravado no servidor. |
| 2 | Com rede lenta (2,5 s), o botão mostrou "Salvando…" desabilitado. Com a rede normal, "Alterações salvas." e servidor com "Rede Teste"/Bateria. |
| 3a | Aula concluída sem rede: "Failed to fetch" + "Revisar e tentar novamente", sem tela de conclusão, nada gravado. |
| 3b | Nova tentativa com resposta perdida: o servidor gravou `100% / 50 XP`, mas a tela mostrou o erro e não confirmou nada; topo ainda em 0 XP. |
| 3c | Reenvio: "Salvando…" desabilitado durante o envio, depois "Aula concluída". Total **50 XP**, um único registro, sem duplicar. |
| 4 | Após recarregar: 50 XP, uma entrada no histórico, perfil "Rede Teste"/Bateria. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado; ver DEF-02 (mensagem em inglês e técnica).
**Evidências:** `CT-18-passo3-falha-conclusao.jpg`.

### Reexecução com o Offline do Chrome DevTools (01/12/2026)

Os passos de rede caída foram refeitos com a emulação de rede **Offline** do DevTools, como o documento de casos pede, em vez da interceptação do `fetch`. Ambiente: Chrome 157 no Linux, controlado pelo protocolo do DevTools (MCP `chrome-devtools`), viewport 1920×879, fuso America/Sao_Paulo. Versão: commit `ecdaa99` com as correções ainda sem commit (DEF-01 a DEF-04). Mesmo servidor local e mesma conta `ct18@`, que já tinha "Rede Teste"/Bateria e 50 XP ("As sete notas musicais") da primeira execução. Cliques reais em todos os passos.

| Passo | Resultado observado |
| --- | --- |
| 1 | Nome alterado para "Offline DevTools", Offline ativado e "Salvar alterações" clicado. O `POST /api/profile` falhou com `net::ERR_INTERNET_DISCONNECTED` (painel de rede do DevTools). A tela mostrou "Sem conexão com o servidor. Verifique sua internet e tente novamente.", o botão voltou habilitado e o campo manteve o texto digitado. Com a rede de volta e antes de salvar, `/api/me` ainda tinha "Rede Teste". |
| 2 | Rede normal e novo clique em "Salvar alterações": "Alterações salvas.", saudação e barra lateral com "Offline DevTools", `/api/me` com o nome novo. |
| 3a | "Ritmo, pulso e compasso" (liberada) respondida com 3 de 3 corretas. Offline ativado antes de "Concluir aula": o `POST /api/complete` falhou com `net::ERR_INTERNET_DISCONNECTED`. A tela mostrou a mesma mensagem de sem conexão e "Revisar e tentar novamente", sem tela de conclusão. Topo em 50 XP; com a rede de volta, `/api/me` continuava só com a primeira aula (50 XP). |
| 3b | Rede normal, "Revisar e tentar novamente", as 3 questões respondidas de novo e "Concluir aula": "Aula concluída — Seu progresso foi salvo." Topo em **100 XP** (+50), 2 de 6 aulas, "A pauta e a clave de sol" liberada. |
| 4 | Após recarregar: 100 XP, 2 aulas, 1 dia; histórico com uma entrada por aula ("As sete notas musicais" e "Ritmo, pulso e compasso", 100% · 50 XP cada); perfil "Offline DevTools"/Bateria. Nenhum registro duplicado. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado, com a correção do DEF-02 confirmada no modo Offline real.
**Observação:** o modo Offline bloqueia a requisição antes de ela chegar ao servidor, então não reproduz o cenário "resposta perdida". Esse cenário foi refeito com perda real na rede, na subseção seguinte.
**Evidências:** `CT-18-devtools-offline-passo1-perfil.png`, `CT-18-devtools-offline-passo3-conclusao.png`, `CT-18-devtools-offline-passo4-apos-recarregar.png`.

### Resposta perdida na rede, com proxy (01/12/2026)

Para o passo 3 ("inclusive se a resposta tiver se perdido após a gravação no servidor"), o app foi aberto por um proxy local ([docs/ferramentas/proxy-perda.mjs](ferramentas/proxy-perda.mjs)): `127.0.0.1:5174 → 127.0.0.1:5173`. Armado pelo terminal (`GET /__proxy/arm?path=/api/complete`), o proxy deixa o próximo `POST` chegar ao servidor, espera a resposta inteira e **derruba a conexão com o navegador** sem entregá-la. O código da página não foi alterado. Navegador embutido, conta `ct18@` (100 XP, duas aulas), respostas por teclado real (Tab, Espaço e Enter) e cliques reais.

| Passo | Resultado observado |
| --- | --- |
| 3b | "A pauta e a clave de sol" respondida com 3 de 3 corretas e proxy armado antes de "Concluir aula". Log do proxy: servidor respondeu **200** e gravou `clef 100% / 50 XP` às 03:00:12.884Z; a conexão com o navegador foi destruída. Na tela: "Sem conexão com o servidor. Verifique sua internet e tente novamente." + "Revisar e tentar novamente", sem tela de conclusão; topo continuou em 100 XP (sem confirmação falsa). |
| 3c | "Revisar e tentar novamente" (clique real), aula refeita pelo teclado e concluída com o proxy desarmado: "Uma nota mais perto!", topo **150 XP**. No servidor, `clef` aparece **uma vez**, com 50 XP e a data da primeira gravação (03:00:12.884Z) preservada. |

**Status:** Aprovado | **Resultado/defeito:** Conforme o esperado; a perda de resposta foi real na rede e não duplicou XP.
**Evidências:** `CT-18-proxy-resposta-perdida.jpg`, `CT-18-proxy-log.json`.

## Reexecução com interações reais (CT-07, CT-08 e CT-12)

Na primeira execução, os fluxos repetitivos desses casos foram acionados por script na página. Em 01/12/2026 foram refeitos em contas novas (`ct07.real@`, `ct08.real@`) **só com interações reais**: cliques do mouse (abrir aula, laboratório, "Praticar o que aprendi", abas, "Continuar aprendendo") e teclado (Tab/Shift+Tab até a alternativa, Espaço para escolher, Enter para verificar, avançar e concluir; teclas A–K no laboratório). Nenhum evento foi disparado por script; o JavaScript da página foi usado só para ler o estado. As contas foram criadas pela API, como preparação.

**CT-07 + CT-12** (mesma conta nova, que atende às pré-condições dos dois casos):

| Após | Trilha | Topo | Conquistas (XP / aulas / dias) | Medalhas | Laboratório usado |
| --- | --- | --- | --- | --- | --- |
| 0 aulas | só "As sete notas musicais" habilitada; módulos 2–5 bloqueados | 0 XP | 0 / 0 / 0, convite para começar | nenhuma | — |
| Notas | 17%, Ritmo liberada | 50 XP | 50 / 1 aula / 1 dia | Primeira nota | clique em Mi + tecla A |
| Ritmo | 33%, módulo 2 liberado | 100 XP | — | — | metrônomo iniciado e parado (3 cliques em 2 s) |
| Pauta | 50% | 150 XP | 150 / 3 aulas / 1 dia | Primeira nota, Em harmonia | pauta SVG presente |
| Escala | 67% | 200 XP | — | — | teclas A–K (8 notas) |
| Tríade | 83%, todos os módulos liberados | 250 XP | — | — | Dó maior e Dó menor |
| Intervalos | 100%, 5 módulos "Concluído" | 300 XP | 300 / 6 aulas / 1 dia, 6 entradas de 50 XP | as três | Ouvir exemplo |

Após recarregar: 300 XP e 100%. "Continuar aprendendo" (clique real) abriu "As sete notas musicais" em "APRENDA E EXPERIMENTE"; Esc fechou.
**Status CT-07 e CT-12:** Aprovado. **Evidência:** `CT-07-CT-12-reais-6-aulas.jpg`.

**CT-08** (conta nova `ct08.real@`):

| Tentativa | Respostas | Servidor depois | Topo | Ritmo liberada |
| --- | --- | --- | --- | --- |
| Pré-condição | Q3 errada (67%) | `notes 67% / 34 XP` | 34 XP | sim |
| Passo 1 | 3 de 3 (100%) | `notes 100% / 50 XP` (+16) | 50 XP | sim |
| Passo 2a | 3 de 3 (100%) | `notes 100% / 50 XP` | 50 XP | sim |
| Passo 2b | Q2 errada ("Cinco", feedback "Vamos aprender com essa."), 67% | `notes 100% / 50 XP` | 50 XP | sim |
| Passo 2b repetido, com o feedback de cada questão lido | idem | idem | 50 XP | sim |

Histórico com uma única entrada ("100% de acerto · 50 XP"), conquistas com 50 XP / 1 aula / 1 dia.
**Status CT-08:** Aprovado. **Evidência:** `CT-08-reais-historico.jpg`.

## Afinação e timbre medidos

Medição feita no navegador embutido, a 48 kHz, por instrumentação da Web Audio na página (sem alterar o código do app).

**Notas isoladas na saída real.** Teclas A–K e Z pressionadas no teclado físico, com 2 s entre elas. Um analisador ligado à saída final (depois do compressor) registrou a frequência fundamental pelo método YIN. Todas as notas saíram na nota e na oitava certas: Dó3 (Z) 131,8 Hz; Dó4 263,9; Ré4 296,3; Mi4 334,5; Fá4 354,5; Sol4 393,6; Lá4 441,6; Si4 501,6; Dó5 531,6. As amostras tocam com `playbackRate` 1, ou seja, sem reamostragem: a altura que sai é a da amostra.

**Precisão das amostras.** O YIN marcou de 6 a 27 cents acima no piano. Por isso o medidor foi validado com tons sintéticos (erro ≤ 0,1 cent), e a afinação foi medida de novo pelo pico da fundamental no espectro de cada amostra:

| Instrumento | Notas | Desvio da fundamental |
| --- | --- | --- |
| Piano | Dó3, Dó4–Dó5 e os 5 sustenidos | −2,5 a +1,5 cent |
| Guitarra (solo) | Mi4, Sol4, Lá4, Dó5 | −3,5 a −0,5 cent |

O desvio do YIN no piano vem dos harmônicos levemente esticados das cordas de piano (inarmonicidade). Na guitarra, o YIN deu de −0,7 a +0,4 cent. Todas as amostras estão dentro de ±3,5 cents, abaixo de ~5 cents, o limite que costuma ser considerado perceptível.

**Bateria.** Os três pads são timbres bem distintos, pelo centróide espectral da amostra: Bumbo ~1,1 kHz, Caixa ~2,2 kHz e Chimbal ~10,3 kHz. Na saída real, Bumbo e Caixa mediram 1,2 kHz e 2,0 kHz. O **Chimbal ficou abaixo do limiar de volume do medidor**. A amostra tem pico de −33,9 dBFS, contra −17,1 dBFS da Caixa e −20,8 dBFS do Bumbo: cerca de 17 dB mais baixa que a Caixa, com o mesmo ganho no app. Ver DEF-05, corrigido depois.

**O que continua dependendo de escuta humana:** se o timbre agrada e o equilíbrio percebido entre os instrumentos.

## Correções e reteste

Correções feitas em 01/12/2026, ainda sem commit, em [src/App.jsx](../src/App.jsx) e [src/style.css](../src/style.css).

| ID | Correção | Reteste no navegador |
| --- | --- | --- |
| DEF-01 | O perfil salvo não grava mais um aviso global. A confirmação fica só no formulário ("Alterações salvas."), e um aviso antigo é limpo ao salvar. | Perfil salvo com clique real: "Alterações salvas." no formulário, nenhum `role="alert"` no perfil nem na trilha. Evidência: `DEF-01-corrigido-sem-aviso-na-trilha.jpg`. |
| DEF-02 | `request()` converte falha de rede em "Sem conexão com o servidor. Verifique sua internet e tente novamente." e resposta que não seja JSON em "Não foi possível concluir. Tente novamente." Erros enviados pelo servidor continuam iguais. | Perfil e conclusão de aula sem rede mostraram a nova mensagem; "Revisar e tentar novamente" continua disponível. Evidência: `DEF-02-corrigido-mensagem-sem-conexao.jpg`. |
| DEF-03 | Novo `useDialog` nos modais de aula e de cadastro. O foco vai para o diálogo ao abrir (no cadastro, continua no primeiro campo). Tab e Shift+Tab ficam presos no modal, Esc fecha e o foco volta ao botão que abriu. Quando o botão focado some (por exemplo "Praticar o que aprendi"), o foco volta para o diálogo. | Teclado real em 1440×900: Enter abriu a aula com o foco no diálogo. Depois de 9 Tabs e 9 Shift+Tabs, o foco continuou no modal. Espaço escolheu uma alternativa. Esc fechou sem salvar e devolveu o foco a "Ritmo, pulso e compasso". Evidência: `DEF-03-corrigido-foco-no-modal.jpg`. |
| DEF-04 | Função `plural()` nas conquistas e no treino auditivo; rótulo do topo "dia de prática" / "dias de prática". | Conta com 1 aula: "1 aula", "1 dia", topo "dia de prática"; treino auditivo: "0 acertos" e depois "1 acerto". |
| DEF-05 | Em [src/audio.js](../src/audio.js), `drumKit` define um ganho por pad: Bumbo e Caixa ×1, Chimbal ×5,5 (+14,8 dB). `voice()` aceita esse nível extra. O alvo foi deixar o chimbal ~6 dB abaixo da caixa, equilíbrio comum numa bateria. Um primeiro ajuste de ×3,5, calculado pela amostra, deixou 10 dB de diferença na saída; por isso o valor foi corrigido pela medição. | Cliques reais nos pads, nível medido na saída final (RMS máximo nos primeiros 300 ms, duas batidas por pad). Antes, a diferença para a caixa era de ~21 dB (estimativa: o chimbal ficava abaixo do limiar do medidor). Agora: Caixa −29,3 dBFS, Chimbal −35,5 dBFS, ou seja, **6,2 dB abaixo**, igual nas duas batidas. Pico do chimbal em −25 dBFS, longe de saturar. |

**Testes automatizados.** Novo arquivo `tests/feedback-dialogs.test.jsx`, com 7 testes para DEF-01 a DEF-04, e um teste novo para DEF-05 em `tests/audio-playback.test.mjs`, que confere o ganho de cada pad e que um pad inexistente não toca. Em `tests/ui.test.jsx`, quatro expectativas foram atualizadas: as que simulavam queda de rede com mensagens próprias ("Sem conexão", "Falha de rede", "Falha ao sair") agora esperam a mensagem padrão em português, e "1 acertos" passou a "1 acerto".

Resultado no Node 22.23 do host: **94 aprovados e 1 ignorado** (Postgres opcional). Cobertura: 97,41% de instruções, 94,6% de ramificações, 96,31% de funções e 100% de linhas. `npm run build` concluiu.

Nesse Node, `tests/ui-integration.test.jsx` só carrega com uma configuração temporária, fora do repositório, que aponta `node:sqlite` para o módulo nativo. Isso é limitação do ambiente: o projeto exige Node 24. Sem essa configuração, esse arquivo falha ao carregar, tanto antes quanto depois das correções. A suíte não foi executada em Node 24.

## CT-01 a CT-04 (conferência anterior)

Executados na mesma sessão com cliques reais. Todos passaram: navegação de visitante e indicadores zerados; validação de cadastro (campos vazios, senha de 7 caracteres, e-mail repetido mesmo com maiúsculas); "E-mail ou senha incorretos." com senha errada de 8 ou mais caracteres; sessão mantida ao recarregar; logout e isolamento entre as contas A e B.

Problemas apenas nas evidências do documento original: as legendas de CT-03 não correspondem às imagens, e em CT-04 a conta B (Daniel) já tinha 1 aula, embora a pré-condição peça uma conta sem aulas.

## Limites desta execução

- Navegadores: Chromium embutido na execução principal e Chrome 157 na reexecução de rede do CT-18. Firefox (instalado no host, versão 161), Safari e dispositivos físicos não foram testados. Safari não roda no Linux.
- Som: afinação e diferença de timbre foram medidas (ver [Afinação e timbre medidos](#afinação-e-timbre-medidos)). A qualidade percebida do timbre e o equilíbrio de volume ainda exigem escuta humana.
- CT-18: rede caída verificada com o Offline real do DevTools; resposta perdida verificada com perda real na rede, por proxy. **Superado.**
- Cliques por script: CT-07, CT-08 e CT-12 foram refeitos só com mouse e teclado reais. Nos demais casos, os passos de entrada já tinham sido feitos com interações reais na primeira execução. **Superado.**
- As datas de conclusão da conta `ct07@` foram alteradas diretamente no banco local para testar a regra de dias. O jeito totalmente real é concluir aulas em dias diferentes.
- A suíte automatizada não foi executada em Node 24, a versão exigida pelo projeto.
