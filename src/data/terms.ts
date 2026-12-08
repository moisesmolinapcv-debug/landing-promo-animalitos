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
    title: 'Sorteos de Animalitos habilitados para saldo de bono',
    body: 'El saldo de bono activo en tu cuenta Parley puede utilizarse directamente en la taquilla de Animalitos en los 30 sorteos participantes listados en esta página, incluyendo clásicos, modalidades Plus y tripletas.',
  },
  {
    id: 'seleccion-billetera',
    number: '02',
    title: 'Uso del saldo promocional en taquilla',
    body: 'Al momento de sellar tu jugada en la taquilla, el sistema aplica el saldo de bono disponible conforme a las condiciones de la promoción activa en tu cuenta. Solo las cuentas verificadas y activas pueden redimir bonos.',
  },
  {
    id: 'vigencia-bonos',
    number: '03',
    title: 'Vigencia de bonos semanales y promociones activas',
    body: 'Cada bono cuenta con un plazo de vigencia específico indicado al momento de su acreditación (por ejemplo, bonos de bienvenida, Lunes de Abonos o campañas navideñas). El saldo promocional no utilizado antes del vencimiento expira automáticamente.',
  },
  {
    id: 'requisitos-rollover',
    number: '04',
    title: 'Requisitos de apuesta (rollover)',
    body: 'Las ganancias generadas a partir de saldo de bono pueden estar sujetas a un requisito mínimo de rotación (rollover) antes de habilitarse para retiro. Consulta el detalle exacto de cada campaña en la sección de términos oficiales de promo.parley.la.',
  },
  {
    id: 'calculo-ganancias-netas',
    number: '05',
    title: 'Acreditación de ganancias netas',
    body: 'Cuando aciertas una jugada realizada con saldo promocional, las ganancias netas resultantes se acreditan según las reglas de la promoción vigente y el tope máximo de conversión establecido para dicho bono.',
  },
  {
    id: 'resultados-oficiales',
    number: '06',
    title: 'Validación de resultados y horarios de cierre',
    body: 'Los resultados mostrados en esta página tienen carácter informativo. La liquidación oficial de cada ticket se realiza estrictamente con base en el resultado publicado por la lotería u operador oficial del sorteo correspondiente y el horario de cierre en taquilla.',
  },
  {
    id: 'una-cuenta-por-usuario',
    number: '07',
    title: 'Política de uso justo y cuenta única',
    body: 'Las promociones y bonos son personales e intransferibles (una sola cuenta por usuario, documento de identidad, dispositivo o método de pago). Parley se reserva el derecho de anular bonos ante indicios de abuso promocional o duplicidad de cuentas.',
  },
  {
    id: 'notificaciones-cambios',
    number: '08',
    title: 'Notificaciones y actualización de condiciones',
    body: 'Parley podrá actualizar la lista de sorteos elegibles, montos máximos o vigencia de las campañas promocionales, notificándolo a través de sus canales oficiales y en promo.parley.la.',
  },
  {
    id: 'juego-responsable',
    number: '09',
    title: 'Juego responsable y mayoría de edad (+18)',
    body: 'La participación en sorteos de Animalitos y promociones de Parley está reservada exclusivamente para mayores de 18 años. Juega con moderación y establece límites responsables para tu entretenimiento.',
  },
];
