/**
 * Conteudo institucional fixo. ATENCAO: valores ilustrativos vindos do prototipo;
 * substituir pelos dados reais antes de publicar.
 */
/** Foto padrao (public/images/cyclist.png), usada quando nao ha banner enviado. */
export const DEFAULT_PHOTO = '/images/cyclist.png';

export const SITE_CONTENT = {
  contact: {
    email: 'contato@matheusyure.com',
    phone: '(11) 99999-2024',
    phoneHref: 'tel:+5511999992024',
    instagramUrl: 'https://instagram.com/',
    address: ['Rua dos Ciclistas, 120 — Vila Mariana', 'São Paulo, SP · Atendimento agendado'],
  },
  stats: [
    { value: '8+', label: 'anos de experiência' },
    { value: '1.200+', label: 'bikes ajustadas' },
  ],
} as const;
