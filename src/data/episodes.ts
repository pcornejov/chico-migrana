export interface Episode {
  /** Número de capítulo dentro de la playlist "Chico Migraña Chile". */
  n: number;
  /** ID del video en YouTube. */
  id: string;
  /** Título mostrado en la card / embed. */
  title: string;
  /** Thumbnail hqdefault de YouTube (i.ytimg.com), sin llamadas a la API. */
  thumb: string;
}

function thumbFor(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

// Fuente: playlist de YouTube "Chico Migraña chile" (cap. 4 + compilación).
// Este listado se ampliará en la Iteración 2 con más metadata (duración,
// temporada, sinopsis, etc).
export const episodes: Episode[] = [
  { n: 1, id: '_kHL96LXSck', title: 'Chico Migraña Cap. 1', thumb: thumbFor('_kHL96LXSck') },
  { n: 2, id: 'ph55CBYspzI', title: 'Chico Migraña Cap. 2', thumb: thumbFor('ph55CBYspzI') },
  { n: 3, id: 'yOsTX6qc_9c', title: 'Chico Migraña Cap. 3', thumb: thumbFor('yOsTX6qc_9c') },
  { n: 4, id: 'UIuf9g6ahy4', title: 'Chico Migraña Cap. 4', thumb: thumbFor('UIuf9g6ahy4') },
  { n: 5, id: 'jk8KEfj5VoE', title: 'Chico Migraña Cap. 5', thumb: thumbFor('jk8KEfj5VoE') },
  { n: 6, id: 'HEOLPU2dLE8', title: 'Chico Migraña Cap. 6', thumb: thumbFor('HEOLPU2dLE8') },
  { n: 7, id: 'T2TILjg9md8', title: 'Chico Migraña Cap. 7', thumb: thumbFor('T2TILjg9md8') },
  { n: 8, id: '5abnKJ61aV4', title: 'Chico Migraña Cap. 8', thumb: thumbFor('5abnKJ61aV4') },
  { n: 9, id: 'HkSVhHyBJOc', title: 'Chico Migraña Cap. 9', thumb: thumbFor('HkSVhHyBJOc') },
  { n: 10, id: '3qVHcHCioCo', title: 'Chico Migraña Cap. 10', thumb: thumbFor('3qVHcHCioCo') },
  { n: 11, id: 'Xm4c0gzVhrs', title: 'Chico Migraña Cap. 11', thumb: thumbFor('Xm4c0gzVhrs') },
];

export default episodes;
