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
