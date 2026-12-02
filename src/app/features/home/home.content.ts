/** Textos fixos da Home (titulo, subtitulo e banner vem da API). */
export const DEFAULT_PHOTO = '/images/cyclist.png';

export const DEFAULT_HERO = {
  title: 'Sua bike ajustada ao seu corpo.',
  subtitle:
    'Conforto para ir além. Precisão para evoluir. Um bikefit que respeita a sua individualidade e transforma a sua experiência sobre a bike.',
};

export const HOME_CONTENT = {
  pillars: [
    'SEU CORPO É O PONTO DE PARTIDA',
    'CIÊNCIA EM CADA AJUSTE',
    'CONFORTO E PERFORMANCE',
    'DO PRIMEIRO PEDAL AO PÓDIO',
  ],
  benefits: [
    { title: 'Mais conforto', description: 'Pedale por mais tempo, sem desconfortos desnecessários.' },
    { title: 'Menos lesões', description: 'Reduza sobrecargas e respeite os limites do seu corpo.' },
    { title: 'Mais potência', description: 'Transfira sua força para o pedal com precisão.' },
    { title: 'Mais eficiência', description: 'Menos energia desperdiçada. Mais prazer em cada quilômetro.' },
  ],
  steps: [
    { title: 'Anamnese', description: 'Sua história, objetivos e limitações são o nosso ponto de partida.' },
    { title: 'Análise biomecânica', description: 'Avaliamos mobilidade, postura e movimento sobre a bicicleta.' },
    { title: 'Ajuste personalizado', description: 'Selim, guidão e tacos: cada ponto de contato no lugar certo.' },
    { title: 'Acompanhamento', description: 'A evolução continua. Retorno e orientações após o atendimento.' },
  ],
  audience: ['Ciclistas de estrada', 'Triatletas', 'Quem está começando', 'Quem pedala com dores'],
} as const;
