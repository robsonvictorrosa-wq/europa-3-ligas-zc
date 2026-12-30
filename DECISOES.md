# Europa 3 Ligas ZC – decisões (29/11/2026)

Horários de Brasília. Etapa 1 publicada; o mata-mata europeu abaixo é o formato decidido pelo Robson em 23/11/2026.

## Formato esportivo (Robson, 23/11)

- **3 ligas nacionais**: Premier League, La Liga e Serie A com **20 clubes** e **38 rodadas** cada (Monza e Lecce entram em 02/12/2026; Frosinone permanece). Sem rebaixamento. As três ligas jogam no mesmo ritmo.
- **Copa nacional** de cada país (só os clubes da liga), agora as três no formato de 20:
  - Preliminar 13º×20º, 14º×19º, 15º×18º, 16º×17º; oitavas com o top 12 e os 4 vencedores (inclusive a Coppa Italia).
  - Na 1ª temporada o “melhor/pior” segue a média dos 16 maiores overs após os reforços (desempate pelos 11). Da 2ª em diante, a tabela da liga anterior.
  - **Todas as fases em ida e volta**, inclusive a final. A ida é na casa do pior. Empate no agregado vai para os pênaltis (sem gol fora).
- **Champions League e Europa League**, **30 times** cada (top 10 de cada liga):
  - Fase de liga: **8 jogos** por clube (4 em casa, 4 fora), sem repetir adversário, em **8 jornadas** (15 jogos por jornada, sem folga). Total 120 jogos. Emparelhamento pela 1-fatoração do K_30 (fatores 0–7), com mando equilibrado.
  - **Os 8 primeiros vão direto às oitavas.** Os do **9º ao 24º jogam a repescagem** (ida e volta): 9º×24º, …, 16º×17º, ida na casa do pior. Os 6 últimos (**25º–30º**) são eliminados. Depois oitavas, quartas e semi em ida e volta e **final em jogo único**.
  - **1ª temporada**: corte pela **média dos 16 maiores overs após os reforços** (desempate pela média dos 11). Depois da devolução dos 12 jogadores de sorteio (02/12/2026), o Torino sobe para a Champions e o Rayo Vallecano cai para a Europa League (entra o Osasuna). Lista em `config/europa.json` (`season1_europe`).
  - **Da 2ª temporada em diante**: top 10 de cada liga na Champions, o restante na Europa League. O campeão da Champions e o da copa nacional de cada país têm vaga garantida. Se estiver fora do corte, toma a vaga do último classificado da liga dele (e do anterior, se forem dois), sem tirar quem já tiver vaga garantida. Sempre 30/30.


## Verba inicial

Aprovada em 29/11/2026, depois dos reforços do sorteio (substitui a escala linear pela média do elenco completo):

- O **over do time** é a **média dos 16 jogadores de maior over** do elenco após as transferências iniciais. O desempate (ranking) é pela média dos 11 maiores.
- Os 60 clubes entram em **faixas fixas** no ranking (1 = maior over):
  - 1º–5º: **€ 0**
  - 6º–9º: **€ 100 mi**
  - 10º–13º: **€ 200 mi**
  - 14º–17º: **€ 300 mi**
  - 18º–21º: **€ 400 mi**
  - 22º–31º: **€ 500 mi**
  - 32º–35º: **€ 600 mi**
  - 36º–39º: **€ 700 mi**
  - 40º–43º: **€ 800 mi**
  - 44º–48º: **€ 900 mi**
  - 49º–60º: **€ 1 bi**
- Total dos 60 clubes: **€ 33.900 mi**.
- Exemplos: Real Madrid, Barcelona, Arsenal, Manchester City e Liverpool com € 0; Atlético, Inter, Man Utd e Chelsea com € 100 mi; os últimos da faixa 49–60 (entre eles Getafe, Coventry, Frosinone, Málaga, Venezia, Elche, Parma, Monza e Lecce) com € 1 bi no config. Na sala, times sem técnico ficam com verba 0.

Lista completa (média dos 16, posição e verba) em `config/europa.json`.

Premiação por posição **em cada liga nacional** (provisória, no molde do ZC 50): 1º € 100 mi, 2º 50, 3º 30, 4º–8º 20, 9º–10º 10, 11º–20º 0. Por jogo, em qualquer competição: vitória € 3 mi, empate € 2 mi, derrota € 0 (02/12/2026). No mata-mata vale o placar dos 90/120 minutos, não os pênaltis. Times sem técnico também recebem. Títulos de copa e europeias ainda **sem prêmio extra** nesta etapa.

## Clubes e base

Os **60 clubes ativos** vêm da base FC27 de 15/10/2026. Em 29/11/2026 voltaram **Hull City**, **Coventry City**, **R. Racing Club** e **Málaga CF**. Em 02/12/2026 entram o **US Lecce** e o **AC Monza**; o **Frosinone** permanece. Na tela, **Inter**, **Milan** e **Atalanta** no lugar de Lombardia FC, Milano FC e Bergamo Calcio. Escudos oficiais dos 60 estão no site.

Qualificação da 1ª temporada: média dos 16 maiores overs após os reforços (desempate pelos 11). Depois da devolução dos 12 (02/12/2026) o corte da La Liga passa a incluir Osasuna (sai o Rayo Vallecano) e o da Serie A inclui o Torino (Fiorentina segue na Europa League). A lista está em `config/europa.json` (`season1_europe`).

As transferências iniciais (sorteio + substituto do Barcola + 3 reforços para Hull e 3 para Coventry, com os ajustes de 29/11/2026) estão em `config/europa.json` (`initial_transfers`). Karim Benzema não existe no FC27; no lugar dele o Valencia recebeu Mason Greenwood (83, MD, Fenerbahçe), além do Leroy Sané. No Ipswich, Sadio Mané e Yassine Bounou voltaram aos clubes de origem (Al Nassr e Al Hilal) e entraram Aleksandar Pavlović (83, VOL, Bayern) e Giorgian De Arrascaeta (83, MEI, sem clube). Não havia no FC27 nenhum PE de overall 85 fora dos clubes da liga e da lista do sorteio: o Málaga recebeu Leandro Trossard (PE, 82, Beşiktaş). Também não restou nenhum jogador 85+ fora das 3 ligas e do sorteio para Hull e Coventry; entraram os 6 de maior over disponíveis, com posições variadas.


Não há acesso/rebaixamento com as segundas divisões nesta etapa.

## Calendário (65 jornadas, 2 por dia)

Sem data de início fixa: o admin escolhe o dia 0 no painel (`Começar nova temporada`, `Resetar` ou `Definir calendário`). O padrão gerado:

- Dia 0: leilão de pré-temporada 12:00–20:00; mercado 21:40 até o dia 4 às 23:59.
- Jornada 1 no dia 5, às 12:00. Duas jornadas por dia (12:00 e 19:00).
- Sequência: 8 blocos de (liga, liga, europeia) até a 16ª das 3 ligas e as 8 jornadas da fase de liga europeia; preliminar das copas em volta da 17ª; rodadas 18 e 19 das três ligas; **janela do meio depois da jornada 29**.
- Depois da janela: mata-mata europeu (até a semi) e as fases das copas (final inclusive, ida e volta) ficam misturados com as rodadas 20–38 das três ligas, sempre com pelo menos uma rodada de liga entre as fases. Só a final europeia (jogo único) vem depois da rodada 38 (02/12/2026, pedido do Robson).
- Na temporada 1 a jornada 1 permanece em **05/12/2026 às 12:00** (Brasília). A janela do meio e a última jornada (09/01/2027) caem nas mesmas datas de antes, porque saiu 1 jornada antes do meio e o meio passou da 30ª para a 29ª.
- Sem leilão nem mercado depois da última jornada (09/01/2027). A virada de temporada fica a cargo do administrador, no painel (pedido do Robson em 02/12/2026).

Agenda automática começa **pausada**.

Os três leilões (pré, meio, fim) não têm lista fixa: o admin monta os lotes na busca FC27. Sem lotes, o leilão é pulado e o mercado abre. Continua valendo: lances visíveis, no máximo 1 por clube, os 5 maiores overs (entre os 60) não dão lance no de pré.

## Transferências e contas

Transferências entre qualquer uma das 3 ligas (os 60 clubes ativos estão no mesmo mercado; times sem técnico não negociam). Proposta no mercado limitada a **4× o valor de mercado** do jogador (o leilão não tem teto). Jogadores de fora das 3 ligas só entram se o admin os colocar no leilão. Contas: apelido + PIN. Admins padrão: Robshow e Duque (`admins.js`), mais `ADMIN_APELIDOS`. Clubes são atribuídos na Central da liga.

## O que ficou de fora / pendências

- Prêmio em dinheiro para campeões de copa e das europeias.
- Acesso/rebaixamento e 2ª divisão.
- Ajuste fino da UI (seletor de competição nas abas Campeonato/Tabela ainda é básico).
- Listas fixas de leilão da 1ª temporada: não há; o admin escolhe na busca.

- **30/11/2026:** 33 lendas (idade 33, sem evolução) no leilão de pré-temporada, das 12:00 às 19:30, mercado às 20:00 (horário de Brasília). Cada clube leva no máximo 1; lance não pode ser retirado; timer de 60 s ativo; sem teto de lance.
- **14/12/2026:** 2º lote de 33 lendas (idade 33, potencial = over, sem evolução, ids 98000034–98000066, clube Lendas) no **leilão do meio da fase de liga** (janela do meio da agenda; hoje 20/12 das 12:00 às 20:00, Brasília). Lance mínimo = 50% do valor de mercado (regra das lendas), cada clube leva no máximo 1, lance não pode ser retirado, prorrogação de 60 s. Homônimos do FC27 (Hugo Lloris, Alex Sandro, Paulinho, Diego Costa) ficam como estão; a lenda é um jogador separado, como Marcelo, Kyle Walker e Kaká.
- **14/12/2026 (calendário):** a partir da jornada 19 passam a ser **3 jornadas por dia (12:00, 16:00 e 19:00)**, começando em 14/12 às 12:00; as jornadas 1–18 continuam 2 por dia (campo `legacy` da agenda, só para as datas já jogadas). Janela do meio de **2 dias sem jogos (18 e 19/12)** depois da jornada 30 (repescagem europeia, ida, 17/12 às 19:00): mercado abre 17/12 às 21:00, leilão do meio (com as 33 lendas do 2º lote) 18/12 das 12:00 às 20:00, mercado fecha 19/12 às 20:00, jornada 31 em 20/12 às 12:00. Final europeia em 31/12 às 16:00 (liga rodada 38 às 12:00). A janela do fim (10–11/01) saiu da agenda, pois a temporada acaba antes e não há leilão nem mercado automático depois da última jornada.

- Se alguém assumir um time que está hoje sem técnico, devolver a verba da faixa (ou não) fica como **decisão em aberto**.

## 02/12/2026: 60 clubes, times sem técnico e 30+30

Aprovado pelo Robson (“Pode, faz tudo assim depois das 12”), depois do leilão surpresa.

- **Monza** e **Lecce** entram na Serie A (20 clubes, total 60). Coppa Italia no formato de 20, ida e volta. Premiação da liga até o 20º.
- **Times sem técnico**: verba 0, sem IA negociando, sem lances e sem propostas (enviadas ou recebidas), fora da meta de 6 contratações e da punição, simulação normal (sem WO). A proposta pendente de € 1 bi do Coventry pelo Mbappé (e qualquer outra desses times) é cancelada. O mercado dos demais permanece aberto.
- **12 jogadores de sorteio** ainda nesses times voltam aos clubes de origem, no `config/import.js` (`initial_transfers`) e no estado da sala, sempre no clube masculino de origem:
  - Brandt (Rayo) → Ajax; Openda (Fulham) → OL; Reijnders (Hull) → Al Qadsiah; Iñigo Martínez (Hull) → Al Nassr; Watkins (Hull) → Al Hilal; Kane (Elche) → Bayern; Hakimi (Elche) → PSG; Diogo Costa (Elche) → Porto; Sommer (Coventry) → Club Brugge; Kvaratskhelia (Parma) → PSG; Upamecano (Parma) → Bayern; Laimer (Parma) → Bayern.
  - Kanté (Getafe) e Bowen (Udinese) **ficam onde estão** (foram vendidos pelo Coventry ainda com o Pedro de técnico, em 30/11/2026).
- A verba da faixa no config foi recalculada com os 60 e com a devolução dos 12. Na sala, só os times sem técnico (incluindo Monza e Lecce) têm o saldo zerado; os times com técnico **mantêm o saldo já movimentado** do mercado.
- O calendário completo (38 rodadas das 3 ligas, fase de liga da Champions e da Europa League com 8 jogos, e a preliminar das 3 copas em ida e volta) é gerado na sala sem fechar o mercado e sem antecipar jogos. A rodada 1 permanece em 05/12/2026 às 12:00 (Brasília).
- Na fase de liga da Champions e da Europa League, nenhum jogo é entre clubes do mesmo país: cada time enfrenta 4 de cada um dos outros 2 países, com 4 jogos em casa e 4 fora (2 e 2 contra cada país).
- O calendário de cada clube mostra as datas-base de todas as fases de mata-mata da copa nacional dele e da sua competição europeia (playoff, oitavas, quartas, semi e final), mesmo antes de o confronto existir. Quem está eliminado ou não joga aquela fase vê a data como “fora” ou “—”.

- **Mistura do calendário (02/12/2026):** mudaram só as datas das jornadas 30–65; os confrontos gerados continuam os mesmos. Rodada 1 em 05/12 12:00 e janela do meio em 19/12 seguem iguais; a última rodada da liga é 09/01/2027 12:00 e a final da Champions e da Europa League é 09/01/2027 19:00 (a temporada continua terminando em 09/01).
- **02/12/2026:** tirados o leilão e o mercado que apareciam em 10 e 11/01, depois da última jornada. A janela do meio (19–22/12) e o mercado atual até 04/12 23:59 não mudam.
- **02/12/2026:** premiação por jogo passa a ser vitória € 3 mi e empate € 2 mi (antes € 1 mi / € 0,3 mi), em todas as competições. Derrota não paga. Vale também para times sem técnico.

- **04/12/2026:** punição de 3 pontos na liga nacional para Atlético de Madrid (Breno), Real Betis (Trevo), Racing (Mota) e Venezia (Gurd). Não vale para copas, Champions e Europa League. Times sem técnico continuam sem punição.

- **04/12/2026:** Emerson Sheik (id 96200009, PE/PD/ME/MD, over 85, potencial de referência 89 do Barcola, nascido em 06/04/1978, 48 anos e por isso não evolui) entra no Málaga CF no lugar do Leandro Trossard (id 207421). O Trossard vai para Sem Clube, sem ser apagado e sem movimento de verba do Málaga. O Barcola permanece no Alavés e não é alterado.

- **04/12/2026:** Waldemar Anton (id 229476) vai do RCD Espanyol para o Torino FC por € 510 mi; Antoine Griezmann (id 194765) vai do RCD Espanyol para o Ipswich Town por € 220 mi. O Espanyol está sem técnico; a verba dele não foi creditada. Só o Torino e o Ipswich foram debitados.

- **04/12/2026:** o RCD Espanyol (id 292) passa a ser tratado como os outros times sem técnico: verba 0, sem negociar, sem punição da meta de 6, escalação automática e jogando normalmente. Continua recebendo a premiação por jogo (vitória € 3 mi, empate € 2 mi).

- **04/12/2026:** Lamine Yamal (id 277643, FC Barcelona) passa a ter também a posição ATA, além de PD e MD. Over 90 e potencial 95 se mantêm.

- **05/12/2026:** o Trossard, que o Málaga tinha comprado do Leeds por € 140 mi, tinha sido mandado de volta a Sem clube por um erro no seed da subida. Ele volta ao Málaga, sem novo custo, com o Emerson Sheik no elenco, e entra no XI no lugar do Gerard Moreno (PE). O seed não relibera mais quem já voltou por transferência de mercado.

## 05/12/2026 – Evolução por jogo e Over por setor (Robson)
- **Bug da evolução:** o gancho pós-rodada recebia `comp.id=null` e não achava nenhum jogo; a rodada 1 não evoluiu ninguém. Agora `evolution.js` processa **todo jogo disputado ainda sem evolução** da sala (`matches.evo_done`), em qualquer competição (liga, copa, Champions, Europa League), e marca o jogo como feito: idempotente, nunca conta duas vezes.
- Média de nota da evolução = temporada inteira somando todas as competições. 33+ anos e lendas não evoluem; regras de faixa/idade/potencial iguais às de antes.
- No boot (25 s) `EVO.catchUp` aplica jogos pendentes uma vez (rodada 1), sobe a versão da sala e registra no feed. Antes dele, guarda o over por setor dos jogos já disputados (`details.ovr_sector`) com o over de antes da evolução.
- **Over por setor** = média do over ATUAL dos 11 titulares por vaga (Goleiro, Defesa, Meio, Ataque) + geral. Antes a tela mostrava a "força do motor" (atributos), que não é over. Agora: Escalação (`zc.js`, atualiza sozinha pela versão da sala), jogo agendado (elenco atual) e jogo jogado (`details.ovr_sector`, over do dia do jogo). A força do motor continua, só como linha menor.
- Aba Evolução soma jogos/nota de todas as competições (antes só a primeira).

## 05/12/2026 – Só o Over por setor na tela (Robson)
- Depois do recarregar, o Over por setor ficou certo. A pedido ("deixa só o primeiro"), a linha "Força por setor / força no motor" sai de todas as telas (jogo agendado, jogo jogado, Escalação). O motor de simulação não muda; só some da interface.
- O app recarrega sozinho quando entra uma versão nova do service worker (`pwa.js` + `skipWaiting`/`clients.claim` já existentes), para o iPhone não ficar na tela antiga. Cache e3-v37.

## 06/12/2026 – Remove a aba Campeonato (Robson)
- A aba e o quadro do Menu saíram: jogos ficam em Jogos, classificação em Tabela, simular na Central da liga, pré-temporada no Mercado e copas no Chaveamento.
- Links antigos `#/campeonato` (e `#/campeonato/pl` etc.) abrem `#/jogos`, guardando a competição se vier na URL. Funções auxiliares (calBox, preBox, compTabs, stepsOf, curComp, zSim) continuam, porque outras telas usam. Cache e3-v38.

## 06/12/2026 – Ordem das abas e Premiações em Clubes e verbas (Robson)
- Abas nesta ordem: Menu, Escalação, Evolução, Tabela, Jogos, Calendário, Chaveamento, Estatísticas, Mercado, Leilão, Clubes e verbas, Central da liga (só admin).
- A aba Premiações saiu. O conteúdo inteiro (prêmios por jogo e por posição, tabela e “já pagos”) aparece na tela Clubes e verbas, numa seção “Premiações” no topo, antes das verbas. Links `#/premiacoes` abrem `#/clubes/premiacoes` e rolam até essa seção. O Menu segue a mesma ordem, sem o quadro Premiações e com um quadro de Chaveamento no lugar. Cache e3-v39.

## 06/12/2026 – Novas premiações por jogo e bônus nas copas (Robson)
- Vitória: liga € 3 mi (igual), Champions € 5 mi, Europa League € 4 mi, copas nacionais (FA Cup, Copa del Rey, Coppa Italia) € 3,5 mi. Empate € 2 mi em todas; derrota € 0. Mata-mata continua pelo placar de 90/120 min.
- Copas nacionais: +€ 4 mi cada vez que o clube se classifica (vence o confronto e avança). Só copas nacionais. **O título da final não paga bônus** (não é classificação para outra fase). Pago uma vez por clube e confronto (`club_ledger.ukey` = `cup_adv:<comp>:<fase>:<confronto>:<clube>` + `matches.adv_done`), no caixa, com texto “Prêmio classificação · FA Cup · Oitavas” (a fase alcançada). Times sem técnico também recebem.
- **Sem retroativo:** `matches.prize_ver` = 1 congela os jogos já pagos na regra antiga (€ 3 mi / € 2 mi em qualquer competição); o `settleRoom` continua corrigindo placar/anulação, mas os jogos antigos usam sempre os valores antigos, então não há estorno nem ajuste. Jogos novos ficam com `prize_ver` = 2. Migração única `premios-0612-v2` (lib_migrations) congela o que já estava pago e marca confrontos já jogados sem bônus. Antes do deploy: 90 jogos jogados (60 liga, 15 Champions, 15 Europa League), nenhum de copa.
- Tela: seção Premiações em Clubes e verbas mostra os valores por competição e o bônus. Cache e3-v40.

## 06/12/2026 – Filtro de Estatísticas em select e Todas as competições (Robson)
- Na aba Estatísticas o filtro de competição passou a ser um select (igual a “Todas as fases” / “Todos os clubes”), com a opção **Todas as competições**, que junta artilharia, assistências, notas e o total de jogos de todas as competições da temporada. O filtro de fase some nesse modo; o de clube continua. Tabela e Jogos seguem com a barra de setas. A escolha fica em `sessionStorage`. Cache e3-v41.

## 06/12/2026 – Ajuste da jornada 1 da Champions e da Europa League (Robson)
- Os 15 jogos da jornada 1 da Champions e os 15 da Europa League (12:00 de 06/12) passam para a regra nova: vitória € 5 mi / € 4 mi, empate € 2 mi. A diferença é paga no caixa e no histórico (“Ajuste prêmio Champions League (regra nova) vs X”). Empate não muda. Times sem técnico também recebem.
- Migração única `premios-0612-europa-j1`: troca `prize_ver` para 2 nesses 30 jogos e o `settleRoom` paga só o delta (+€ 26 mi na Champions, +€ 14 mi na Europa League, **+€ 40 mi** no total). As 60 partidas de liga ficam na regra antiga. Reboot não paga de novo.

## 06/12/2026 – Jogos e Calendário na mesma tela (Robson)
- A aba Calendário saiu da barra e do Menu. O calendário completo (mês, clube, jogos, leilão/mercado) aparece embaixo dos confrontos na tela Jogos. Links `#/calendario` e `#/calendario/AAAA-MM` abrem `#/jogos` e rolam até essa seção. O filtro de competição em Jogos passou a ser um select, como na Estatísticas (sem a opção Todas). A Tabela continua com as setas. Cache e3-v42.

## 06/12/2026 – Uma lista na Estatísticas, com tipo e goleiros (Robson)
- A aba Estatísticas mostra só um ranking por vez. Um select escolhe: Artilharia, Garçons, Nota média, G/A (Gols e assistências), Jogos sem sofrer gols e Gols sofridos. Competição (incluindo Todas), fase e clube continuam valendo em todos os tipos. A escolha do tipo fica em `sessionStorage`.
- G/A soma gols e assistências, mostra as três colunas e desempata por gols. Nota média mantém o mínimo de jogos de antes. As duas de goleiro só entram quem jogou de GOL: clean sheets do maior para o menor; gols sofridos do menor para o maior, mostrando os jogos e desempate por quem jogou mais. Cache e3-v43.

## 06/12/2026 – Correção das Estatísticas: gols sofridos, gol contra e jogos por clube (bug do Duque)
- **Causa**: o simulador (`sim.js`) não contava o gol do minuto 90 nos gols sofridos de quem jogou até o fim (`pstats.ga`), e a tela confiava nesse campo. O Lunin (CA Osasuna) sofreu 2 gols, mas um foi aos 90' (La Liga R1, 3×1 no Valencia) e apareceu como 1. Eram 4 casos no banco: Sels (jogo 13), Lunin (397) e Sergio Herrera (398 e 1538).
- Gols sofridos e jogos sem sofrer gols do goleiro agora saem direto dos eventos do jogo, só enquanto ele estava em campo (inclui gol contra a favor do rival e gol aos 90'). Isso corrige também os jogos já disputados. O cartão do goleiro dentro do jogo (`season.js`) usa a mesma conta.
- **Gol contra não é gol do jogador**: antes o zagueiro que fez o gol contra ganhava um gol na Artilharia e no G/A (12 casos no banco). Agora só vale para o placar.
- O cabeçalho “X jogos disputados” respeita o filtro de clube (antes mostrava 90 mesmo com um clube escolhido).
- Simulador: o gol aos 90' passa a valer para quem fica até o fim (vale para os próximos jogos; as notas e a evolução dos jogos já simulados não foram refeitas).
- Novo `scripts/audit-stats.js` (somente leitura): confere todas as estatísticas de todos os clubes contra os dados brutos (`DATABASE_URL=… node scripts/audit-stats.js`). Cache e3-v44.
- **16/12/2026 (janela do meio e calendário):** mercado do meio abre **17/12 às 19:05** (5 min depois da jornada 30, 19:00, para o jogo rodar antes) e fecha **18/12 às 19:00**; leilão das lendas **18/12 das 10:00 às 12:00** (lotes do meio passam a ter closes_at, então vale a prorrogação de +60 s). Os jogos voltam **19/12 às 12:00**; todo o calendário seguinte anda 1 dia para trás, mesma ordem: final da copa nacional (ida) 28/12 19:00 e volta 29/12 16:00, rodada 38 das ligas 30/12 12:00, final europeia 30/12 16:00.
- **16/12/2026 (prêmio do 1º turno):** prêmio por posição **a mais** ao fim do 1º turno, pela classificação de cada liga após a rodada 19, mesma tabela do fim da liga; clubes sem técnico também recebem. Pago uma vez por liga (lib_migrations `premio-1turno-<temporada>-<liga>`), com lançamento "Prêmio 1º turno – Xº lugar" no histórico do caixa. O prêmio do fim da liga continua.
- **16/12/2026 (fonte):** o "º/ª" da Bangers era desenhado igual a "o/a" (parecia 0). A fonte `bangers-latin-v3.woff2` desenha º e ª menores e sobrescritos.
- **18/12/2026 (mercado durante o leilão):** o mercado segue a janela (aberto/fechado) mesmo com o leilão aberto; saiu a trava "Mercado fechado até o fim do leilão". Só os jogadores que estão no leilão continuam bloqueados no mercado. Bots do mercado também voltam a agir nas jornadas com leilão aberto. Cache e3-v57.
- **18/12/2026 (Ronaldinho):** o Ronaldinho (lenda do 2º lote, id 98000056) também joga de ME: posições MEI, PE, ATA + ME (config/lendas.json). As posições vêm do game.db, refeito no build do Render a partir do código; o Neon não guarda posições.
- **18/12/2026 (leilão manual, Ochoa e mercado até 23:59):** as 10 lendas que sobraram do 2º lote foram para os clubes do leilão manual feito no grupo (Kolarov → Levante 200M, Réver → Cagliari 77M, Dédé → Celta 50M, Paulinho → Sevilla 250M, Alex Sandro → Bologna 500M, Lamela → Milan 250M, Navas → Como 375M, Lucas Romero → Sunderland 224M, Mata → Nott'm Forest 399M, Walcott → Atalanta 260M), com lotes marcados `sold` e registro `leilão` em transfers. Entraram 3 jogadores criados: Maicon Bolt (96200010, 82, lenda, Leeds, 250M), Ribamar (96200011, 83, lenda, Manchester City 684, 500M) e Duque (96200012, 67, 24 anos, Osasuna, 197M), todos com potencial = over, já no clube vencedor. Débitos lançados em club_ledger como "Leilão manual – <nome>". Guillermo Ochoa (98000003) foi do Leeds para o Getafe por 100M. Mercado do meio prorrogado: fecha **18/12 às 23:59** (antes 19:00); jogos seguem voltando 19/12 às 12:00.
- **18/12/2026 (leilão manual, Valdivia Poko Pika):** entrou como jogador criado 96200013 (84/84, 33 anos, lenda, MEI/PD/PE) no Real Madrid (224) por €380 mi, no mesmo formato de Maicon Bolt, Ribamar e Duque (room_players, transfers "leilão manual", débito "Leilão manual – Valdivia Poko Pika" em club_ledger).
- **20/12/2026 (calendário mais claro, Robson: "o calendario ta meio confuso, deixa mais claro os jogos da champions e afins"):** no calendário da tela Jogos cada jogo do dia virou um mini-card próprio (fundo destacado, borda sutil, barra lateral colorida e selo da competição): Liga em cinza-dourado, Copa em verde esmeralda, Champions (UCL) em azul, Europa League (UEL) em âmbar, e leilão/mercado em dourado listrado. Cada card mostra o horário de Brasília (12h, 16h, 19h). No mata-mata o card mostra a fase e Ida / Volta (final europeia: "Final · jogo único"); sem adversário definido aparece "A definir" (ou "Eliminado" / "Não joga"). Quando o confronto já existe, mostra escudo + sigla + Casa/Fora e o placar; tocar no card abre aquele jogo. A legenda de cores foi para o topo. No celular (até 700px) a grade mensal vira uma agenda por dia, com os jogos lado a lado em cards maiores. Os mata-matas a partir das oitavas ainda não foram sorteados no banco, então seguem como "A definir" até o sorteio. O texto da tabela de jogos do lobby passou de "2 rodadas por dia (12:00 e 19:00)" para "3 rodadas por dia (12:00, 16:00 e 19:00)". Cache e3-v58.
- **20/12/2026 (mata-mata antecipado, Robson: "ajusta"):** os confrontos da próxima fase do mata-mata (Champions, Europa League e copas nacionais) passam a ser gravados como jogos ainda não disputados assim que a fase anterior termina, em vez de só na hora de simular a fase seguinte. A geração roda ao fim de cada jornada, na checagem automática da agenda (a cada 20 s, o que também cobre o boot) e é idempotente: se a fase já existe, não faz nada. Não simula jogos, não mexe em prêmios, caixa, classificação, `current_round` nem no formato (ida e volta; final europeia em jogo único). Em `ensureKo`, os `return` que abortavam a função inteira quando uma competição ainda não estava pronta viraram `continue`, para não deixar as outras copas/competições sem confrontos. A repescagem europeia só é gerada depois que toda a fase de liga foi jogada (antes, a checagem era só "24+ times na tabela", verdadeira desde a 1ª jornada). Com isso, as oitavas da Champions, da Europa League e das 3 copas (80 jogos) aparecem no calendário e no chaveamento com os times reais. Novo teste `test/ko-antecipado.test.js`. Sem mudança de tela, cache segue e3-v58.
- **23/12/2026 (redefinir PIN pelo admin, Robson: "POR FAVOR"):** nova rota `POST /api/rooms/:code/zc/admin/pin` (`user_id`, `pin`), só admin (`adminOnly`, 403 para os demais). Grava apenas `users.pass_hash` com o `hash` (scrypt) já existente. O PIN é tratado como texto, mínimo 4 caracteres (zeros à esquerda contam); PIN enviado como número é recusado. Um admin não pode redefinir o PIN de outro admin (`is_admin` ou lista de `admins.js`), só o próprio. As sessões antigas da conta são apagadas e removidas do cache `AUTHC` (60 s); se o admin redefine o próprio PIN, a sessão atual dele continua. O PIN não vai para log, resposta nem histórico. Na Central da liga, seção nova "Redefinir PIN" logo abaixo de "Técnicos e clubes", com escolha do técnico (apelido — clube, ou sem clube), campo do PIN novo, confirmação e aviso com o apelido exato. Novo teste `test/redefinir-pin.test.js`. Cache e3-v59.

- **30/12/2026 (Supercopas e Recopa):** jornadas 66 e 67. Supercopa da Inglaterra, Supercopa da Espanha e Supercopa da Itália: campeão da liga x campeão da copa nacional; se for o mesmo clube, enfrenta o vice da liga. Recopa Europeia: campeão da Champions x campeão da Europa League. Jogo único em campo neutro, pênaltis em caso de empate. Prêmio só o normal por jogo (vitória € 3 mi, empate € 2 mi), sem prêmio extra de título. Em 2026: Supercopas em 30/12 às 19:00 e Recopa em 31/12 às 12:00 (Brasília). A temporada termina na jornada 67.
