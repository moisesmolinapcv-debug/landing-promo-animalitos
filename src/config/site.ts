export type ThemeMode = 'christmas' | 'evergreen';

/**
 * Controls seasonal visual theming across the landing page.
 * Switch to 'evergreen' after the holiday campaign ends.
 */
export const THEME_MODE: ThemeMode = 'christmas';

export const TAQUILLA_URL = 'https://m.parley.la/animalitos.php';
export const PROMOS_URL = 'https://promo.parley.la/';
export const PARLEY_HOME_URL = 'https://parley.la/';
export const REGISTER_URL = 'https://m.parley.la/ingresar-sella-parley.php';

export const SITE_META = {
  brandName: 'Parley',
  title: 'Animalitos con Bono en Parley | Juega 30 Sorteos Activos',
  description:
    'Usa tu saldo de bono en los 30 sorteos de Animalitos activos en Parley: Lotto Activo, La Granjita, Guácharo Activo, Selva Plus y más. Resultados actualizados y bonos activos.',
  locale: 'es_VE',
} as const;
