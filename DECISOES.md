# Europa 3 Ligas ZC – decisões (29/11/2026)

Horários de Brasília. Etapa 1 publicada; o mata-mata europeu abaixo é o formato decidido pelo Robson em 23/11/2026.

## Formato esportivo (Robson, 23/11)

- **3 ligas nacionais**: Premier League e La Liga com **20 clubes** e **38 rodadas**; Serie A com **18 clubes** e **34 rodadas** (Frosinone permanece; Monza e Lecce ficam fora). Sem rebaixamento. Depois da 17ª e da 34ª rodada da Serie A, há **um dia sem jogos do Italiano**, no qual a Premier e a La Liga jogam as rodadas extras (18–19 no 1º turno e 37–38 no returno), às 12:00 e 19:00, horário de Brasília.
- **Copa nacional** de cada país (só os clubes da liga):
  - Premier e La Liga (20 times): preliminar 13º×20º, 14º×19º, 15º×18º, 16º×17º; oitavas com o top 12 e os 4 vencedores.
  - Serie A (18 times): preliminar 15º×18º e 16º×17º; oitavas com o top 14 e os 2 vencedores.
  - Na 1ª temporada o “melhor/pior” segue a média dos 16 maiores overs após os reforços (desempate pelos 11). Da 2ª em diante, a tabela da liga anterior.
  - **Todas as fases em ida e volta**, inclusive a final. A ida é na casa do pior. Empate no agregado vai para os pênaltis (sem gol fora).
- **Champions League e Europa League**, **29 times** cada (10 da Premier, 10 da La Liga e 9 da Serie A):
  - Fase de liga: **8 jogos** por clube (4 em casa, 4 fora), sem repetir adversário, em **9 jornadas** (8 de 13 jogos e 1 de 12; cada time folga 1 vez). Total 116 jogos. Emparelhamento circulante determinístico C_29(1,2,3,4).
  - **Os 8 primeiros vão direto às oitavas.** Os do **9º ao 24º jogam a repescagem** (ida e volta): 9º×24º, …, 16º×17º, ida na casa do pior. Os 5 últimos (**25º–29º**) são eliminados. Depois oitavas, quartas e semi em ida e volta e **final em jogo único**.
  - **1ª temporada**: corte pela **média dos 16 maiores overs após os reforços** (desempate pela média dos 11).
  - **Da 2ª temporada em diante**: top 10 da Premier e da La Liga e top 9 da Serie A na Champions, o restante na Europa League. O campeão da Champions e o da copa nacional de cada país têm vaga garantida. Se estiver fora do corte, toma a vaga do último classificado da liga dele (e do anterior, se forem dois), sem tirar quem já tiver vaga garantida. Sempre 29/29.


## Verba inicial

Aprovada em 29/11/2026, depois dos reforços do sorteio (substitui a escala linear pela média do elenco completo):

- O **over do time** é a **média dos 16 jogadores de maior over** do elenco após as transferências iniciais. O desempate (ranking) é pela média dos 11 maiores.
- Os 58 clubes entram em **faixas fixas** no ranking (1 = maior over):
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
  - 49º–58º: **€ 1 bi**
- Total dos 58 clubes: **€ 31.900 mi**.
- Exemplos: Real Madrid, Barcelona, Arsenal, Manchester City e Liverpool com € 0; Atlético, Inter, Man Utd e Chelsea com € 100 mi; os 10 últimos (entre eles Racing, Coventry, Frosinone, Málaga e Venezia) com € 1 bi.

Lista completa (média dos 16, posição e verba) em `config/europa.json`.

Premiação por posição **em cada liga nacional** (provisória, no molde do ZC 50): 1º € 100 mi, 2º 50, 3º 30, 4º–8º 20, 9º–10º 10, 11º–18º 0. Por jogo, em qualquer competição: vitória € 1 mi, empate € 0,3 mi. Títulos de copa e europeias ainda **sem prêmio extra** nesta etapa.

## Clubes e base

Os **58 clubes ativos** vêm da base FC27 de 15/10/2026. Em 29/11/2026 voltaram **Hull City**, **Coventry City**, **R. Racing Club** e **Málaga CF**. A Serie A segue com 18: o **Frosinone** permanece e saíram o **US Lecce** e o **AC Monza**. Os jogadores desses 2 clubes continuam no FC27 para o leilão. Na tela, **Inter**, **Milan** e **Atalanta** no lugar de Lombardia FC, Milano FC e Bergamo Calcio. Escudos oficiais dos 54 (e dos 6 que saíram) estão no site.

Qualificação da 1ª temporada: média dos 16 maiores overs após os reforços (desempate pelos 11). Em relação à média do elenco completo, o corte mudou: na Premier entram Aston Villa e Bournemouth (saem Crystal Palace e Everton); na La Liga entram Rayo Vallecano e D. Alavés (saem Osasuna e Sevilla); na Serie A entram Lazio e Udinese (saem Fiorentina e Torino). A lista está em `config/europa.json` (`season1_europe`).

As transferências iniciais (sorteio + substituto do Barcola + 3 reforços para Hull e 3 para Coventry, com os ajustes de 29/11/2026) estão em `config/europa.json` (`initial_transfers`). Karim Benzema não existe no FC27; no lugar dele o Valencia recebeu Mason Greenwood (83, MD, Fenerbahçe), além do Leroy Sané. No Ipswich, Sadio Mané e Yassine Bounou voltaram aos clubes de origem (Al Nassr e Al Hilal) e entraram Aleksandar Pavlović (83, VOL, Bayern) e Giorgian De Arrascaeta (83, MEI, sem clube). Não havia no FC27 nenhum PE de overall 85 fora dos 58 e da lista do sorteio: o Málaga recebeu Leandro Trossard (PE, 82, Beşiktaş). Também não restou nenhum jogador 85+ fora das 3 ligas e do sorteio para Hull e Coventry; entraram os 6 de maior over disponíveis, com posições variadas.


Não há acesso/rebaixamento com as segundas divisões nesta etapa.

## Calendário (66 jornadas, 2 por dia)

Sem data de início fixa: o admin escolhe o dia 0 no painel (`Começar nova temporada`, `Resetar` ou `Definir calendário`). O padrão gerado:

- Dia 0: leilão de pré-temporada 12:00–20:00; mercado 21:40 até o dia 4 às 23:59.
- Jornada 1 no dia 5, às 12:00. Duas jornadas por dia (12:00 e 19:00).
- Sequência: 8 blocos de (liga, liga, europeia) até a 16ª das 3 ligas e as 8 primeiras jornadas europeias; preliminar das copas em volta da 17ª (aí a Serie A completa o 1º turno); 9ª jornada europeia; **um dia só com Premier e La Liga (rodadas 18 e 19)**; **janela do meio depois da jornada 30**.
- Depois da janela: mata-mata europeu e das copas intercalado com as ligas (Premier/La Liga 20–36 e Serie A 18–34). Quando a Serie A chega à 34ª, **um dia só com Premier e La Liga (rodadas 37 e 38)**. Em seguida a final europeia (jogo único) e a final das copas (ida e volta).
- **Janela do fim** no dia seguinte à última jornada (leilão 12:00–21:00, mercado até o outro dia 21:00).

Agenda automática começa **pausada**.

Os três leilões (pré, meio, fim) não têm lista fixa: o admin monta os lotes na busca FC27. Sem lotes, o leilão é pulado e o mercado abre. Continua valendo: lances visíveis, no máximo 1 por clube, os 5 maiores overs (entre os 58) não dão lance no de pré.

## Transferências e contas

Transferências entre qualquer uma das 3 ligas (os 58 clubes ativos estão no mesmo mercado). Proposta no mercado limitada a **4× o valor de mercado** do jogador (o leilão não tem teto). Jogadores de fora das 3 ligas só entram se o admin os colocar no leilão. Contas: apelido + PIN. Admins padrão: Robshow e Duque (`admins.js`), mais `ADMIN_APELIDOS`. Clubes são atribuídos na Central da liga.

## O que ficou de fora / pendências

- Prêmio em dinheiro para campeões de copa e das europeias.
- Acesso/rebaixamento e 2ª divisão.
- Ajuste fino da UI (seletor de competição nas abas Campeonato/Tabela ainda é básico).
- Listas fixas de leilão da 1ª temporada: não há; o admin escolhe na busca.

- **30/11/2026:** 33 lendas (idade 33, sem evolução) no leilão de pré-temporada, das 12:00 às 19:30, mercado às 20:00 (horário de Brasília). Cada clube leva no máximo 1; lance não pode ser retirado; timer de 60 s ativo; sem teto de lance.
