/**
 * Explicações didáticas por tributo (princípio "traduza antes de mostrar", PRODUCT.md).
 * Fonte conceitual: DOMAIN.md §1-3. Texto de UI, não regra de cálculo.
 */
export const EXPLICACAO_TRIBUTO: Record<string, string> = {
  'PIS/COFINS': 'Contribuições federais do sistema atual. Serão extintas em 2027 e substituídas pela CBS.',
  ICMS: 'Imposto estadual do sistema atual sobre mercadorias. Reduz gradualmente de 2029 a 2032 e acaba em 2033, substituído pelo IBS.',
  ISS: 'Imposto municipal do sistema atual sobre serviços. Reduz gradualmente de 2029 a 2032 e acaba em 2033, substituído pelo IBS.',
  CBS: 'Contribuição sobre Bens e Serviços — o novo tributo federal. Substitui PIS e Cofins a partir de 2027.',
  IBS: 'Imposto sobre Bens e Serviços — o novo tributo de estados e municípios. Substitui ICMS e ISS gradualmente até 2033.',
};

export function explicacaoDoTributo(nome: string): string | undefined {
  return EXPLICACAO_TRIBUTO[nome];
}
