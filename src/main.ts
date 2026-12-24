import './styles/fonts';
import './styles/global.css';

import { abrirPortada } from './core/gate';

void abrirPortada(() => import('./app'));
