import type { SceneModule } from '../types/scene';
import { scene01Inicio } from './scene01Inicio';
import { scene02ElComienzo } from './scene02ElComienzo';
import { scene03LosAnos } from './scene03LosAnos';
import { scene04TeAcuerdas } from './scene04TeAcuerdas';
import { scene05LoQueAmoDeTi } from './scene05LoQueAmoDeTi';
import { scene06Timba } from './scene06Timba';
import { scene06LaCarta } from './scene06LaCarta';
import { scene07NuestroArbol } from './scene07NuestroArbol';

export const SCENES: readonly SceneModule[] = [
  scene01Inicio,
  scene02ElComienzo,
  scene03LosAnos,
  scene04TeAcuerdas,
  scene05LoQueAmoDeTi,
  scene06Timba,
  scene06LaCarta,
  scene07NuestroArbol,
];
