// Generado por build-motor.js a partir de src/lib/escudo/scam.ts. No editar a mano.
"use strict";
/**
 * Motor de detección de estafas de Murallo.
 * Funciona 100 % en el dispositivo: el mensaje nunca se envía a ningún servidor.
 * Reglas pensadas para las estafas más comunes en España (SMS, WhatsApp, email y llamadas).
 * Es orientativo: da una puntuación de riesgo y las señales que la explican.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXAMPLES = exports.MAX_LEN = void 0;
exports.analyze = analyze;
const strip = (s) => s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
// Marcas que los estafadores suplantan a menudo en España.
const BRANDS = [
    'correos', 'dhl', 'seur', 'gls', 'ups', 'mrw', 'amazon', 'bbva', 'santander', 'caixabank', 'la caixa', 'sabadell', 'ing', 'unicaja',
    'bankinter', 'openbank', 'kutxabank', 'abanca', 'ibercaja', 'bizum', 'paypal', 'hacienda', 'agencia tributaria', 'aeat', 'dgt', 'seguridad social',
    'endesa', 'iberdrola', 'naturgy', 'movistar', 'vodafone', 'orange', 'netflix', 'apple', 'microsoft', 'google', 'whatsapp', 'policia', 'guardia civil',
];
// Dominios oficiales reales de esas marcas (si el enlace es uno de estos, baja el riesgo).
const OFFICIAL = [
    'correos.es', 'dhl.com', 'seur.com', 'amazon.es', 'amazon.com', 'bbva.es', 'bancosantander.es', 'caixabank.es', 'bancsabadell.com', 'ing.es',
    'unicajabanco.es', 'bankinter.com', 'openbank.es', 'paypal.com', 'agenciatributaria.gob.es', 'agenciatributaria.es', 'dgt.es', 'seg-social.es',
    'endesa.com', 'iberdrola.es', 'naturgy.es', 'movistar.es', 'vodafone.es', 'orange.es', 'netflix.com', 'apple.com', 'microsoft.com', 'google.com',
    'whatsapp.com', 'policia.es', 'guardiacivil.es', 'gob.es',
];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 'cutt.ly', 't.co', 'is.gd', 'rb.gy', 'shorturl.at', 'tiny.cc', 'ow.ly', 'rebrand.ly', 'goo.su', 'u.to', 's.id'];
const RISKY_TLDS = ['.top', '.xyz', '.icu', '.click', '.live', '.shop', '.info', '.online', '.site', '.buzz', '.cfd', '.sbs', '.rest', '.lol', '.vip', '.cyou', '.mom', '.monster'];
const RULES = [
    { id: 'urgencia', re: /\b(urgente|inmediatamente|ultimo aviso|hoy mismo|en 24 ?h|24 horas|48 horas|antes de que|caduca|expira|bloquead[ao]|suspendid[ao])\b/, label: 'Te mete prisa', weight: 18, tip: 'Las estafas usan la prisa para que no pienses. Un banco o empresa real te da tiempo.' },
    { id: 'datos', re: /\b(envi[ae]\w*|enviar|facilit\w*|indiqu\w*|indica\w*|dinos|digame|comparte|comparta|compartir|responde|responda|introduc\w*|confirm\w*|necesitamos|pide|pedir|dame|dime|verifique|verifica)\b[^.!?\n]{0,60}\b(pin|clave|contrasena|codigo|cvv|tarjeta|datos bancarios|credenciales|firma electronica)\b/, label: 'Pide claves o datos de tu tarjeta', weight: 50, tip: 'Nadie legítimo te pide claves, PIN o códigos por mensaje. Nunca.' },
    { id: 'pago', re: /\b(pague|pagar|abone|abona|abonar|tasa|aduana|gastos de envio|1[,.]\d\d ?€|\d+[,.]\d\d ?(eur|€)|transferencia|ingreso|bizum)\b/, label: 'Pide un pago o un Bizum', weight: 16, tip: 'Comprueba siempre el cobro desde la web o la app oficial, nunca desde el enlace del mensaje.' },
    { id: 'paquete', re: /\b(paquete|envio|entrega|pedido|repartidor|direccion incorrecta|no hemos podido entregar|retenido)\b/, label: 'Habla de un paquete que no esperabas', weight: 12, tip: 'Si no esperas nada, ignóralo. Si lo esperas, búscalo con el número de seguimiento en la web oficial.' },
    { id: 'saludo-familiar', re: /\bhola (mama|papa|abuela|abuelo)\b/, label: 'Empieza como un familiar («hola mamá»)', weight: 12, tip: 'Si además te pide dinero o dice tener número nuevo, llama al número de siempre.' },
    { id: 'familiar', re: /\b((mama|papa|abuela|abuelo),? soy yo|soy tu (hijo|hija|nieto|nieta)|nuevo numero|numero nuevo|(cambiado|nuevo) (de )?(numero|telefono)|se me ha (roto|caido) el movil|me han robado el movil|movil (roto|nuevo)|este es mi nuevo)\b/, label: 'Se hace pasar por un familiar con número nuevo', weight: 34, tip: 'Llama al número de siempre de tu familiar antes de hacer nada. Es la estafa del «hijo en apuros».' },
    { id: 'premio', re: /\b(has ganado|ganador|premio|sorteo|regalo|gratis|cupon|reembolso|devolucion|te corresponde)\b/, label: 'Promete un premio o una devolución', weight: 16, tip: 'Si no has participado en nada, no has ganado nada.' },
    { id: 'inversion', re: /\b(cripto|bitcoin|invierte|inversion|rentabilidad|broker|trading)\b/, label: 'Te ofrece invertir', weight: 18, tip: 'Desconfía de quien te contacta para invertir.' },
    { id: 'garantizado', re: /\b(ganancias garantizadas|rentabilidad garantizada|doblar tu dinero|sin riesgo|dinero facil)\b/, label: 'Promete ganancias garantizadas', weight: 30, tip: 'Las ganancias garantizadas no existen. Desconfía de quien te contacta para invertir.' },
    { id: 'remoto', re: /\b(anydesk|teamviewer|rustdesk|acceso remoto|controlar tu (ordenador|movil))\b/, label: 'Pide acceso remoto a tu equipo', weight: 36, tip: 'Con acceso remoto pueden vaciar tu cuenta. Nunca lo des a quien te contacta.' },
    { id: 'tecnico', re: /\b(virus|soporte tecnico|(ordenador|equipo|movil) (esta|ha sido) (infectado|hackeado)|instale|instala)\b/, label: 'Dice que tu equipo tiene un problema', weight: 20, tip: 'Microsoft, tu banco o tu operador nunca te llaman para pedirte acceso a tu equipo.' },
    { id: 'cuenta', re: /\b(verifica|verifique|verificar|confirma|confirme|confirmar|actualiza|actualice|actualizar|reactiva|reactive|desbloquea|desbloquee|desbloquear|accede|acceda|inicia sesion|haz clic|pulsa aqui|pulse aqui|pincha|pinche|acceso no autorizado|actividad sospechosa)\b/, label: 'Te pide pulsar o «verificar» tu cuenta', weight: 14, tip: 'No pulses. Entra tú directamente en la app oficial para comprobarlo.' },
    { id: 'amenaza', re: /\b(multa|sancion|denuncia|embargo|deuda|policia|juzgado|orden judicial|deteni)\w*/, label: 'Te amenaza con una multa o problema legal', weight: 18, tip: 'Las multas y avisos oficiales llegan por cauces oficiales (carpeta ciudadana, DEH), no por SMS con enlaces.' },
    { id: 'llame', re: /\b(llame|llama|contacte|contacta) (al|a este|a nuestro)\b|\b(900|901|902|80\d)\s?\d{3}/, label: 'Te pide llamar a un número', weight: 10, tip: 'Si te preocupa, llama tú al número que aparece en la web oficial o en tu tarjeta, no al del mensaje.' },
    // Estafas a negocios (tiendas, clínicas, oficinas)
    { id: 'iban', re: /\b(nuevo (iban|numero de cuenta|cuenta bancaria)|(cambiado|cambio|actualizado) (de |el |nuestro |nuestra )?(iban|numero de cuenta|cuenta bancaria|datos bancarios)|a partir de ahora (ingrese|transfiera|pague))/, label: 'Pide pagar a una cuenta bancaria nueva', weight: 50, tip: 'Antes de cambiar el IBAN de un proveedor, llámale al número de siempre. Es el fraude más caro para empresas.' },
    { id: 'factura', re: /\b(factura (pendiente|impagada|vencida|adjunta)|pago pendiente de (la|su) factura|abone la factura|recibo devuelto)\b/, label: 'Factura pendiente que no reconoces', weight: 18, tip: 'Comprueba la factura en tu contabilidad o con el proveedor por el canal de siempre.' },
    { id: 'jefe', re: /\b(estoy en una reunion|no puedo hablar ahora|necesito que hagas una transferencia|operacion confidencial|no se lo digas a nadie|compra(me)? (unas )?tarjetas regalo|tarjetas (de )?regalo)\b/, label: 'Se hace pasar por el jefe con prisa y secreto', weight: 36, tip: 'Es el «fraude del CEO». Confirma siempre en persona o por teléfono antes de pagar nada.' },
    { id: 'inspeccion', re: /\b(inspeccion|inspector|proteccion de datos|aepd|rgpd|lopd|sancion por (no )?cumplir|adecuacion (a la )?(lopd|rgpd))\b/, label: 'Falsa inspección o multa de protección de datos', weight: 16, tip: 'La AEPD no avisa por SMS ni cobra por teléfono. Desconfía de quien te «adapta» a la ley con prisa.' },
    { id: 'tpv', re: /\b(tpv|datafono|terminal de pago|actualizacion del terminal)\b/, label: 'Habla de tu datáfono o TPV', weight: 12, tip: 'Tu banco no manda técnicos sin cita. Llama al número que aparece en el propio datáfono.' },
    { id: 'whatsapp', re: /\b(escribeme (por|al) whatsapp|agrega(me)? (a|en) whatsapp|habla(me)? por telegram)\b/, label: 'Quiere sacarte a otro chat', weight: 10, tip: 'Mover la conversación a otra app es típico para evitar filtros.' },
];
const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"')]{1,300}|[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){0,6}\.(?:es|com|net|org|info|top|xyz|icu|click|live|shop|online|site|buzz|cfd|sbs|rest|lol|vip|ly|gy|at|cc|gd|co|me|io|app)(?:\/[^\s<>"')]{0,300})?)/gi;
function hostOf(raw) {
    try {
        return new URL(raw.startsWith('http') ? raw : `https://${raw}`).hostname.replace(/^www\./, '').toLowerCase();
    }
    catch {
        return '';
    }
}
const isOfficial = (h) => OFFICIAL.some((d) => h === d || h.endsWith(`.${d}`));
exports.MAX_LEN = 5000;
function analyze(full) {
    const input = full.slice(0, exports.MAX_LEN);
    const text = strip(input);
    const signals = [];
    const add = (s) => !signals.some((x) => x.id === s.id) && signals.push(s);
    for (const r of RULES)
        if (r.re.test(text))
            add({ id: r.id, label: r.label, weight: r.weight, tip: r.tip });
    const links = [...new Set((input.match(URL_RE) ?? []).map((l) => l.replace(/[.,;:!?]+$/, '')))];
    const brand = BRANDS.find((b) => new RegExp(`\\b${b}\\b`).test(text)) ?? null;
    const bn = brand ? (brand.length <= 4 ? brand.toUpperCase() : brand[0].toUpperCase() + brand.slice(1)) : '';
    for (const l of links) {
        const h = hostOf(l);
        if (!h)
            continue;
        if (SHORTENERS.some((s) => h === s))
            add({ id: 'acortado', label: `Enlace acortado (${h}) que oculta el destino`, weight: 20, tip: 'Los enlaces acortados esconden adónde te llevan.' });
        if (RISKY_TLDS.some((t) => h.endsWith(t)))
            add({ id: 'tld', label: `Dominio poco fiable (${h})`, weight: 18, tip: 'Esas terminaciones son muy baratas y las usan mucho los estafadores.' });
        if (/\d{1,3}(\.\d{1,3}){3}/.test(h))
            add({ id: 'ip', label: 'Enlace a una dirección IP en vez de una web', weight: 22, tip: 'Las webs reales usan nombres, no números.' });
        if (brand && !isOfficial(h) && h.replace(/-/g, '').includes(brand.replace(/\s/g, '')))
            add({ id: 'imitacion', label: `La web imita a ${bn} pero no es la oficial (${h})`, weight: 32, tip: `La web oficial de ${bn} no es esa. Escribe tú la dirección o usa su app.` });
        else if (brand && !isOfficial(h))
            add({ id: 'marca-enlace', label: `Dice ser ${bn} pero el enlace va a ${h}`, weight: 24, tip: `Si fuera ${bn}, el enlace sería de su web oficial.` });
        if (/[a-z]-[a-z]+-[a-z]+\./.test(h) || (h.match(/-/g) ?? []).length >= 2)
            add({ id: 'guiones', label: 'Dirección rara con muchos guiones', weight: 8, tip: 'Las webs falsas suelen juntar palabras con guiones para parecer oficiales.' });
    }
    if (links.length && !signals.some((s) => ['acortado', 'tld', 'ip', 'imitacion', 'marca-enlace'].includes(s.id)) && links.every((l) => isOfficial(hostOf(l))))
        add({ id: 'oficial', label: 'El enlace es de una web oficial', weight: -15, tip: 'Buena señal, pero aun así entra tú desde la app oficial.' });
    if (brand && links.length === 0 && signals.length === 0)
        add({ id: 'sin-riesgo', label: `Menciona a ${bn} sin pedirte nada`, weight: -5, tip: '' });
    const raw = signals.reduce((s, x) => s + x.weight, 0);
    // Combinaciones típicas suben el riesgo.
    const has = (id) => signals.some((s) => s.id === id);
    let bonus = 0;
    if (has('paquete') && has('pago'))
        bonus += 10;
    if (has('familiar') && has('pago'))
        bonus += 15;
    if (has('saludo-familiar') && has('pago'))
        bonus += 10;
    if (has('urgencia') && (has('cuenta') || has('datos')))
        bonus += 8;
    if (brand && has('cuenta') && (has('llame') || links.length > 0))
        bonus += 14;
    if (has('datos') && /no lo (compartas|facilites|des)|nunca te (lo )?pediremos/.test(text))
        bonus -= 30;
    const score = Math.max(0, Math.min(100, Math.round(raw + bonus)));
    const kind = score < 22 ? null : has('iban')
        ? 'Fraude del cambio de cuenta bancaria'
        : has('jefe')
            ? 'Fraude del CEO (falso jefe)'
            : has('familiar')
                ? 'Estafa del «hijo en apuros»'
                : has('paquete') && (has('pago') || links.length)
                    ? 'Falso aviso de paquete'
                    : has('tecnico') || has('remoto')
                        ? 'Falso soporte técnico'
                        : has('inversion') || has('garantizado')
                            ? 'Falsa inversión'
                            : brand && (has('datos') || (has('cuenta') && (links.length > 0 || has('urgencia') || has('llame'))))
                                ? `Suplantación de ${bn}`
                                : has('premio')
                                    ? 'Falso premio o devolución'
                                    : has('amenaza')
                                        ? 'Falsa multa o aviso legal'
                                        : null;
    const level = score >= 50 ? 'peligro' : score >= 22 ? 'dudoso' : 'seguro';
    const title = level === 'peligro'
        ? 'Muy probablemente es una estafa'
        : level === 'dudoso'
            ? 'Ten cuidado: hay señales sospechosas'
            : !input.trim()
                ? ''
                : signals.some((s) => s.weight > 0)
                    ? 'Sin señales claras, pero ten cuidado'
                    : 'No vemos señales de estafa';
    const advice = level === 'seguro'
        ? ['Aun así, no compartas claves ni códigos por mensaje.', 'Si dudas, contacta tú por el canal oficial.']
        : [
            'No pulses ningún enlace ni respondas.',
            has('familiar') ? 'Llama al número de siempre de tu familiar.' : 'Si te preocupa, entra tú en la app o web oficial escribiendo la dirección.',
            'Bloquea el número y bórralo.',
            ...(has('datos') || has('pago') ? ['Si ya diste datos o pagaste, llama ya a tu banco para bloquear la tarjeta.'] : []),
            'Puedes reenviar los SMS fraudulentos al 017 (INCIBE) para pedir ayuda gratuita.',
        ];
    return { score, level, title, kind, signals: signals.filter((s) => s.weight > 0 || s.id === 'oficial').sort((a, b) => b.weight - a.weight), advice, links };
}
/** Ejemplos reales de estafas habituales en España (texto inventado con el patrón típico). */
exports.EXAMPLES = [
    { label: 'Cambio de IBAN', text: 'Buenos días, les informamos de que hemos cambiado de cuenta bancaria. A partir de ahora ingrese las facturas en ES12 3456 7890 1234 5678 9012. Saludos, Distribuciones García' },
    { label: 'Falso jefe', text: 'Soy Marta (gerencia). Estoy en una reunión y no puedo hablar ahora. Necesito que hagas una transferencia urgente de 4.800 € a un proveedor. Operación confidencial.' },
    { label: 'SMS de «Correos»', text: 'Correos: Su paquete esta retenido por falta de pago de 1,79€ en tasas de aduana. Pague hoy mismo: https://correos-envio-es.top/pago' },
    { label: 'Aviso del banco', text: 'BBVA: Hemos detectado un acceso no autorizado. Su cuenta sera bloqueada en 24h. Verifique su identidad aqui: bit.ly/bbva-seguridad' },
    { label: 'Mensaje normal', text: 'Hola, le adjunto la factura de noviembre como siempre. Cualquier duda me dice. Un saludo' },
];
