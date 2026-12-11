export interface TermItem {
  id: string;
  number: string;
  title: string;
  body: string;
}

export const BONUS_TERMS: ReadonlyArray<TermItem> = [
  {
    id: 'elegibilidad-sorteos',
    number: '01',
    title: 'Uso libre del balance de bonos en los 30 sorteos de Animalitos',
    body: 'Puedes usar libremente la totalidad del balance de bonos disponible en tu cuenta Parley directamente en la taquilla de Animalitos, en los 30 sorteos habilitados listados en esta página (clásicos, modalidades Plus y tripletas).',
  },
  {
    id: 'sin-bono-adicional',
    number: '02',
    title: 'Uso del saldo disponible, sin bonificación adicional por sorteo',
    body: 'Jugar en la taquilla de Animalitos habilita el uso libre del balance de bonos que ya tienes acreditado en tu cuenta, sin otorgar un bono extra ni una bonificación adicional por participar o sellar jugadas en los sorteos.',
  },
  {
    id: 'seleccion-billetera',
    number: '03',
    title: 'Aplicación del balance de bonos en taquilla',
    body: 'Al momento de sellar tu jugada en la taquilla, el sistema te permite utilizar tu balance de bonos disponible conforme a las condiciones del bono vigente en tu cuenta. Solo las cuentas verificadas y activas pueden utilizar su saldo de bonos.',
  },
  {
    id: 'vigencia-bonos',
    number: '04',
    title: 'Vigencia del balance de bonos y promociones',
    body: 'Cada bono acreditado en tu cuenta posee un plazo de vigencia específico indicado al momento de su asignación (por ejemplo, bonos de bienvenida, Lunes de Abonos o campañas de temporada). El balance de bonos no utilizado antes del vencimiento expira automáticamente.',
  },
  {
    id: 'requisitos-rollover',
    number: '05',
    title: 'Requisitos de apuesta (rollover)',
    body: 'Las ganancias generadas a partir de jugadas realizadas con tu balance de bonos pueden estar sujetas a un requisito mínimo de rotación (rollover) antes de habilitarse para retiro. Consulta el detalle exacto de cada campaña en la sección de términos oficiales de promo.parley.la.',
  },
  {
    id: 'calculo-ganancias-netas',
    number: '06',
    title: 'Acreditación de ganancias netas',
    body: 'Cuando aciertas una jugada realizada con tu balance de bonos, las ganancias netas resultantes se acreditan según las reglas de la promoción que originó dicho bono y el tope máximo de conversión establecido.',
  },
  {
    id: 'resultados-oficiales',
    number: '07',
    title: 'Validación de resultados y horarios de cierre',
    body: 'Los resultados mostrados en esta página tienen carácter informativo. La liquidación oficial de cada ticket se realiza estrictamente con base en el resultado publicado por la lotería u operador oficial del sorteo correspondiente y el horario de cierre en taquilla.',
  },
  {
    id: 'una-cuenta-por-usuario',
    number: '08',
    title: 'Política de uso justo y cuenta única',
    body: 'Las promociones y bonos son personales e intransferibles (una sola cuenta por usuario, documento de identidad, dispositivo o método de pago). Parley se reserva el derecho de anular bonos ante indicios de abuso promocional o duplicidad de cuentas.',
  },
  {
    id: 'notificaciones-cambios',
    number: '09',
    title: 'Notificaciones y actualización de condiciones',
    body: 'Parley podrá actualizar la lista de sorteos habilitados, montos máximos o vigencia de las campañas promocionales, notificándolo a través de sus canales oficiales y en promo.parley.la.',
  },
  {
    id: 'juego-responsable',
    number: '10',
    title: 'Juego responsable y mayoría de edad (+18)',
    body: 'La participación en sorteos de Animalitos y promociones de Parley está reservada exclusivamente para mayores de 18 años. Juega con moderación y establece límites responsables para tu entretenimiento.',
  },
];

export const NAVIDAD_ANIMALITOS_TERMS_URL =
  'https://parley.la/terminos-y-condiciones--la-gran-navidad-de-animalitos';

export const NAVIDAD_ANIMALITOS_TERMS: ReadonlyArray<TermItem> = [
  {
    id: 'navidad-vigencia',
    number: '01',
    title: 'Vigencia: del 14 al 31 de diciembre de 2026 (excepto 25 de dic)',
    body: 'La Gran Navidad de Animalitos aplica únicamente en jornadas operativas de Animalitos en Parley.com.ve entre el 14 y el 31 de diciembre de 2026. El 25 de diciembre no se realizarán sorteos promocionales por suspensión de la actividad.',
  },
  {
    id: 'navidad-saldo-real',
    number: '02',
    title: 'Participación automática con Saldo Real (1 ticket = 1 participación)',
    body: 'No requiere código promocional. Cada ticket válido de Animalitos jugado exclusivamente con saldo real genera 1 participación para el sorteo diario de esa jornada (no acumulable para días posteriores). Los tickets jugados total o parcialmente con saldo de bono no generan participaciones.',
  },
  {
    id: 'navidad-premios-diarios',
    number: '03',
    title: '100 REF diarios repartidos en 10 ganadores de 10 REF cada uno',
    body: 'En cada jornada operativa se seleccionan aleatoriamente 10 ganadores diferentes, acreditando 10 REF en saldo de bono a cada uno (máximo 1 premio diario por usuario; ganar un día no impide volver a participar en jornadas siguientes). Los ganadores se anuncian al día siguiente (el 31 de dic se anuncia el 1 de enero de 2027).',
  },
  {
    id: 'navidad-rollover',
    number: '04',
    title: 'Condiciones del Saldo de Bono (Rollover x2) y verificación',
    body: 'Los premios se acreditan en el Saldo de Bono (personal, intransferible y no retirable de inmediato) sujetos a un rollover x2 y a las condiciones generales del saldo promocional. Solo cuentas activas, mayores de edad (+18) y debidamente verificadas pueden recibir premios.',
  },
];

