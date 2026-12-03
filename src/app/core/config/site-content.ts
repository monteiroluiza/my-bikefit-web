/** Conteudo institucional fixo (dados de contato do Matheus Yure). */
/** Foto padrao do topo (public/cyclist.png), usada quando nao ha banner enviado. */
export const DEFAULT_PHOTO = '/cyclist.png';

/** Fotos fixas das secoes (arquivos em public/images/). Para trocar, substitua o arquivo mantendo o nome. */
export const PHOTOS = {
  service: '/images/servico.jpg',
  about: '/images/sobre.jpg',
} as const;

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
