// O prazo vale até 23:59:59 do dia, horário de Brasília (ver docs/edicoes.md): a API manda
// 16/06 como `2026-06-17T02:59:59.999Z`. Formatar no fuso de Brasília mostra o dia certo
// mesmo num navegador com outro fuso.
const DATA_DE_BRASILIA = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** `2026-06-17T02:59:59.999Z` → `16/06/2026`. */
export function formatarData(iso: string) {
  return DATA_DE_BRASILIA.format(new Date(iso));
}

/** Passou do prazo? (a API confere de novo e responde `409 PRAZO_ENCERRADO`). */
export function prazoEncerrado(dataLimite: string, agora = new Date()) {
  return agora.getTime() > new Date(dataLimite).getTime();
}

// Partículas que não entram nas iniciais ("Maria da Silva" → "MS").
const PARTICULAS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);

/** Iniciais do avatar, como no Figma: as duas primeiras palavras do nome ("João Victor..." → "JV"). */
export function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .filter((palavra) => palavra && !PARTICULAS.has(palavra.toLowerCase()))
    .slice(0, 2)
    .map((palavra) => palavra[0]!.toUpperCase())
    .join('');
}
