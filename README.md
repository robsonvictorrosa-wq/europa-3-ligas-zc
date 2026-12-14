# Europa 3 Ligas ZC

Modo carreira multiplayer com 3 ligas nacionais (Premier League, La Liga e Serie A), copa nacional de cada país, Champions League e Europa League. Contas por apelido + PIN, leilões, mercado (incluindo transferências entre ligas) e painel de temporada.

Cópia adaptada do Libertadores ZC 50. Elencos do FC27 limpo (`data/fc27.json.gz`, extraído do fctoolshub em 15/10/2026, 21.700 jogadores). Os nomes Inter, Milan e Atalanta substituem os nomes licenciados da EA na exibição. Decisões do Robson em `DECISOES.md`.

- **60 clubes** (`config/europa.json`): Premier League, La Liga e Serie A com 20 cada (Monza e Lecce entram em 02/12/2026). Há transferências iniciais do sorteio (29/11/2026) gravadas no config; em 02/12 os 12 jogadores de sorteio que ainda estavam em times sem técnico voltaram aos clubes de origem (Kanté e Bowen, já vendidos, ficam onde estão).
- **Ligas**: turno e returno, **38 rodadas** nas três, sem rebaixamento.
- **Copas nacionais**: 20 times em cada país (preliminar 13×20 … 16×17, oitavas com top 12 + 4 vencedores). Todas as fases em ida e volta, inclusive a Coppa Italia.
- **Champions e Europa League**: 30 times cada (top 10 de cada liga), fase de liga com 8 jogos em 8 jornadas (15 jogos por jornada, sem folga, só contra times de outro país); top 8 direto nas oitavas, 9º–24º na repescagem, 25º–30º eliminados, final em jogo único. Na 1ª temporada a vaga é pela média dos 16 maiores overs após os reforços (desempate pelos 11); da 2ª em diante, pelo top 10 de cada liga na tabela, com vaga de campeões.
- **Verba inicial**: média dos 16 maiores overs após os reforços (desempate pelos 11). Faixas fixas no ranking dos 60: 1–5 €0, 6–9 €100 mi, 10–13 €200 mi, 14–17 €300 mi, 18–21 €400 mi, 22–31 €500 mi, 32–35 €600 mi, 36–39 €700 mi, 40–43 €800 mi, 44–48 €900 mi, 49–60 €1 bi (total €33.900 mi). Times sem técnico ficam com verba 0 na sala, não negociam (nem a IA), não dão/recebem lance ou proposta, ficam fora da meta de 6 contratações e da punição, e jogam normalmente (sem WO). Se alguém assumir um desses times depois, devolver a verba da faixa fica como decisão em aberto.
- **Agenda**: sem data de início fixa; o admin escolhe no painel. 65 jornadas, 2 por dia (12:00 e 19:00, horário de Brasília) até a jornada 18 e, a partir de 14/12/2026 (jornada 19), 3 por dia (12:00, 16:00 e 19:00). Na temporada 1 a rodada 1 permanece em 05/12/2026 às 12:00. Agenda automática começa pausada.
- Stack: Node 20 + Express, SQLite somente leitura e Postgres. Deploy previsto no `render.yaml` (ainda não publicado na etapa 1). Sem keep-awake.

Local: `./start-local.sh` (Node 20 em `~/.local/node-v20.18.3`, Postgres local na porta 55432, app em http://localhost:3040). Testes: `npm test`.
