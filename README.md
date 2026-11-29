# Europa 3 Ligas ZC

Modo carreira multiplayer com 3 ligas nacionais (Premier League, La Liga e Serie A), copa nacional de cada país, Champions League e Europa League. Contas por apelido + PIN, leilões, mercado (incluindo transferências entre ligas) e painel de temporada.

Cópia adaptada do Libertadores ZC 50. Elencos do FC27 limpo (`data/fc27.json.gz`, extraído do fctoolshub em 15/10/2026, 21.700 jogadores). Os nomes Inter, Milan e Atalanta substituem os nomes licenciados da EA na exibição. Decisões do Robson em `DECISOES.md`.

- **58 clubes** (`config/europa.json`): Premier League e La Liga com 20, Serie A com 18 (Frosinone fica; Monza e Lecce fora). Há transferências iniciais do sorteio (29/11/2026) gravadas no config; os jogadores saem do clube de origem.
- **Ligas**: turno e returno. Premier e La Liga com 38 rodadas, Serie A com 34, sem rebaixamento. Depois da 17ª e da 34ª da Serie A, um dia só com jogos das outras duas ligas.
- **Copas nacionais**: 20 times na Premier e na La Liga (preliminar 13×20 … 16×17, oitavas com top 12 + 4 vencedores); 18 na Serie A (preliminar 15×18 e 16×17). Todas as fases em ida e volta.
- **Champions e Europa League**: 29 times cada (10+10+9), fase de liga com 8 jogos em 9 jornadas (folgas porque 29 é ímpar); top 8 direto nas oitavas, 9º–24º na repescagem, 25º–29º eliminados, final em jogo único. Na 1ª temporada a vaga é pela média dos 16 maiores overs após os reforços (desempate pelos 11); da 2ª em diante, pelo top 10/10/9 da tabela, com vaga de campeões.
- **Verba inicial**: média dos 16 maiores overs após os reforços (desempate pelos 11). Faixas fixas no ranking dos 58: 1–5 €0, 6–9 €100 mi, 10–13 €200 mi, 14–17 €300 mi, 18–21 €400 mi, 22–31 €500 mi, 32–35 €600 mi, 36–39 €700 mi, 40–43 €800 mi, 44–48 €900 mi, 49–58 €1 bi (total €31.900 mi).
- **Agenda**: sem data de início fixa; o admin escolhe no painel. 66 jornadas, 2 por dia (12:00 e 19:00, horário de Brasília). Agenda automática começa pausada.
- Stack: Node 20 + Express, SQLite somente leitura e Postgres. Deploy previsto no `render.yaml` (ainda não publicado na etapa 1). Sem keep-awake.

Local: `./start-local.sh` (Node 20 em `~/.local/node-v20.18.3`, Postgres local na porta 55432, app em http://localhost:3040). Testes: `npm test`.
