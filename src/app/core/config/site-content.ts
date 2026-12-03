/** Conteudo institucional fixo (dados de contato do Matheus Yure). */
/** Foto padrao (public/images/cyclist.png), usada quando nao ha banner enviado. */
export const DEFAULT_PHOTO = '/images/cyclist.png';

export const SITE_CONTENT = {
  contact: {
    /** Sem e-mail publico por enquanto: o rodape omite o link quando vazio. */
    email: '',
    phone: '(84) 9830-9275',
    phoneHref: 'tel:+558498309275',
    instagramUrl: 'https://instagram.com/_mtyure',
    address: ['Rua São José, 2202 – Espaço 2202', 'Natal, RN · Atendimento agendado'],
    arrivalNote: 'Chegando, aperte o 4º botão da campainha para interfonar para a sala.',
  },
} as const;
