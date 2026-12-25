import { GalleryImage } from '../../components/atoms/gallery/gallery.component';

/** Paisajes de ejemplo dibujados aquí mismo, para no depender de fotos externas. */
export const SAMPLE_PHOTOS: readonly GalleryImage[] = [
  ['Amanecer en la costa', '#ffd9a0', '#f08a5d', '#6a2c70'],
  ['Montañas con niebla', '#dfe9f3', '#8fb0c9', '#2b4c66'],
  ['Bosque al mediodía', '#e6f4d7', '#7fb069', '#1f4d36'],
  ['Desierto al atardecer', '#ffe3c2', '#e39a5c', '#8a3f2b'],
  ['Noche junto al lago', '#3c3f73', '#22264f', '#0d1026'],
  ['Campo de lavanda', '#efe3ff', '#a78bdb', '#4b3a7c'],
].map(([caption, sky, hill, front]) => ({
  alt: caption,
  caption,
  src: `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900"><rect width="1200" height="900" fill="${sky}"/><circle cx="820" cy="300" r="90" fill="#fff" opacity=".65"/><path d="M0 560 300 330 560 560 820 380 1200 600V900H0Z" fill="${hill}"/><path d="M0 700Q300 600 620 700T1200 680V900H0Z" fill="${front}"/></svg>`,
  )}`,
}));
