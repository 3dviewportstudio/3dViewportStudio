package es.murallo.app

import java.text.Normalizer

/**
 * Motor de detección de estafas de Murallo (misma lógica que la web, src/lib/escudo/scam.ts).
 * Funciona 100 % en el móvil: el mensaje nunca sale del dispositivo. Es orientativo.
 */
object ScamEngine {

    enum class Level { SEGURO, DUDOSO, PELIGRO }

    data class Signal(val id: String, val label: String, val weight: Int, val tip: String)

    data class Verdict(
        val score: Int,
        val level: Level,
        val title: String,
        val kind: String?,
        val signals: List<Signal>,
        val advice: List<String>,
    )

    const val MAX_LEN = 5000

    private val BRANDS = listOf(
        "correos", "dhl", "seur", "gls", "ups", "mrw", "amazon", "bbva", "santander", "caixabank", "la caixa", "sabadell", "ing", "unicaja",
        "bankinter", "openbank", "kutxabank", "abanca", "ibercaja", "bizum", "paypal", "hacienda", "agencia tributaria", "aeat", "dgt", "seguridad social",
        "endesa", "iberdrola", "naturgy", "movistar", "vodafone", "orange", "netflix", "apple", "microsoft", "google", "whatsapp", "policia", "guardia civil",
    )
    private val OFFICIAL = listOf(
        "correos.es", "dhl.com", "seur.com", "amazon.es", "amazon.com", "bbva.es", "bancosantander.es", "caixabank.es", "bancsabadell.com", "ing.es",
        "unicajabanco.es", "bankinter.com", "openbank.es", "paypal.com", "agenciatributaria.gob.es", "agenciatributaria.es", "dgt.es", "seg-social.es",
        "endesa.com", "iberdrola.es", "naturgy.es", "movistar.es", "vodafone.es", "orange.es", "netflix.com", "apple.com", "microsoft.com", "google.com",
        "whatsapp.com", "policia.es", "guardiacivil.es", "gob.es",
    )
    private val SHORTENERS = listOf("bit.ly", "tinyurl.com", "cutt.ly", "t.co", "is.gd", "rb.gy", "shorturl.at", "tiny.cc", "ow.ly", "rebrand.ly", "goo.su", "u.to", "s.id")
    private val RISKY_TLDS = listOf(".top", ".xyz", ".icu", ".click", ".live", ".shop", ".info", ".online", ".site", ".buzz", ".cfd", ".sbs", ".rest", ".lol", ".vip", ".cyou", ".mom", ".monster")

    private class Rule(val id: String, val re: Regex, val label: String, val weight: Int, val tip: String)

    private val RULES = listOf(
        Rule("urgencia", Regex("""\b(urgente|inmediatamente|ultimo aviso|hoy mismo|en 24 ?h|24 horas|48 horas|antes de que|caduca|expira|bloquead[ao]|suspendid[ao])\b"""), "Te mete prisa", 18, "Las estafas usan la prisa para que no pienses."),
        Rule("datos", Regex("""\b(envi[ae]\w*|enviar|facilit\w*|indiqu\w*|indica\w*|dinos|digame|comparte|comparta|compartir|responde|responda|introduc\w*|confirm\w*|necesitamos|pide|pedir|dame|dime|verifique|verifica)\b[^.!?\n]{0,60}\b(pin|clave|contrasena|codigo|cvv|tarjeta|datos bancarios|credenciales|firma electronica)\b"""), "Pide claves o datos de tu tarjeta", 50, "Nadie legítimo te pide claves, PIN o códigos por mensaje."),
        Rule("pago", Regex("""\b(pague|pagar|abone|abona|abonar|tasa|aduana|gastos de envio|\d+[,.]\d\d ?(eur|€)|transferencia|ingreso|bizum)"""), "Pide un pago o un Bizum", 16, "Comprueba el cobro desde la app oficial, nunca desde el enlace."),
        Rule("paquete", Regex("""\b(paquete|envio|entrega|pedido|repartidor|direccion incorrecta|no hemos podido entregar|retenido)\b"""), "Habla de un paquete que no esperabas", 12, "Búscalo con el número de seguimiento en la web oficial."),
        Rule("saludo-familiar", Regex("""\bhola (mama|papa|abuela|abuelo)\b"""), "Empieza como un familiar («hola mamá»)", 12, "Si además te pide dinero o dice tener número nuevo, llama al número de siempre."),
        Rule("familiar", Regex("""\b((mama|papa|abuela|abuelo),? soy yo|soy tu (hijo|hija|nieto|nieta)|nuevo numero|numero nuevo|(cambiado|nuevo) (de )?(numero|telefono)|se me ha (roto|caido) el movil|me han robado el movil|movil (roto|nuevo)|este es mi nuevo)\b"""), "Se hace pasar por un familiar con número nuevo", 34, "Llama al número de siempre de tu familiar antes de hacer nada."),
        Rule("premio", Regex("""\b(has ganado|ganador|premio|sorteo|regalo|gratis|cupon|reembolso|devolucion|te corresponde)\b"""), "Promete un premio o una devolución", 16, "Si no has participado en nada, no has ganado nada."),
        Rule("inversion", Regex("""\b(cripto|bitcoin|invierte|inversion|rentabilidad|broker|trading)\b"""), "Te ofrece invertir", 18, "Desconfía de quien te contacta para invertir."),
        Rule("garantizado", Regex("""\b(ganancias garantizadas|rentabilidad garantizada|doblar tu dinero|sin riesgo|dinero facil)\b"""), "Promete ganancias garantizadas", 30, "Las ganancias garantizadas no existen."),
        Rule("remoto", Regex("""\b(anydesk|teamviewer|rustdesk|acceso remoto|controlar tu (ordenador|movil))\b"""), "Pide acceso remoto a tu equipo", 36, "Nunca des acceso remoto a quien te contacta."),
        Rule("tecnico", Regex("""\b(virus|soporte tecnico|(ordenador|equipo|movil) (esta|ha sido) (infectado|hackeado)|instale|instala)\b"""), "Dice que tu equipo tiene un problema", 20, "Tu banco u operador no te llaman por virus."),
        Rule("cuenta", Regex("""\b(verifica|verifique|verificar|confirma|confirme|confirmar|actualiza|actualice|actualizar|reactiva|reactive|desbloquea|desbloquee|desbloquear|accede|acceda|inicia sesion|haz clic|pulsa aqui|pulse aqui|pincha|pinche|acceso no autorizado|actividad sospechosa)\b"""), "Te pide pulsar o «verificar» tu cuenta", 14, "No pulses. Entra tú en la app oficial."),
        Rule("amenaza", Regex("""\b(multa|sancion|denuncia|embargo|deuda|policia|juzgado|orden judicial|deteni)\w*"""), "Te amenaza con una multa o problema legal", 18, "Los avisos oficiales llegan por cauces oficiales."),
        Rule("llame", Regex("""\b(llame|llama|contacte|contacta) (al|a este|a nuestro)\b|\b(900|901|902|80\d)\s?\d{3}"""), "Te pide llamar a un número", 10, "Llama tú al número de la web oficial."),
        // Estafas a negocios (tiendas, clínicas, oficinas)
        Rule("iban", Regex("""\b(nuevo (iban|numero de cuenta|cuenta bancaria)|(cambiado|cambio|actualizado) (de |el |nuestro |nuestra )?(iban|numero de cuenta|cuenta bancaria|datos bancarios)|a partir de ahora (ingrese|transfiera|pague))"""), "Pide pagar a una cuenta bancaria nueva", 50, "Antes de cambiar el IBAN de un proveedor, llámale al número de siempre."),
        Rule("factura", Regex("""\b(factura (pendiente|impagada|vencida|adjunta)|pago pendiente de (la|su) factura|abone la factura|recibo devuelto)\b"""), "Factura pendiente que no reconoces", 18, "Comprueba la factura con el proveedor por el canal de siempre."),
        Rule("jefe", Regex("""\b(estoy en una reunion|no puedo hablar ahora|necesito que hagas una transferencia|operacion confidencial|no se lo digas a nadie|compra(me)? (unas )?tarjetas regalo|tarjetas (de )?regalo)\b"""), "Se hace pasar por el jefe con prisa y secreto", 36, "Es el «fraude del CEO». Confirma en persona antes de pagar."),
        Rule("inspeccion", Regex("""\b(inspeccion|inspector|proteccion de datos|aepd|rgpd|lopd|sancion por (no )?cumplir|adecuacion (a la )?(lopd|rgpd))\b"""), "Falsa inspección o multa de protección de datos", 16, "La AEPD no avisa por SMS ni cobra por teléfono."),
        Rule("tpv", Regex("""\b(tpv|datafono|terminal de pago|actualizacion del terminal)\b"""), "Habla de tu datáfono o TPV", 12, "Llama al número que aparece en el propio datáfono."),
        Rule("whatsapp", Regex("""\b(escribeme (por|al) whatsapp|agrega(me)? (a|en) whatsapp|habla(me)? por telegram)\b"""), "Quiere sacarte a otro chat", 10, "Mover la conversación a otra app es típico para evitar filtros."),
    )

    private val URL_RE = Regex(
        """\b((?:https?://|www\.)[^\s<>"')]{1,300}|[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){0,6}\.(?:es|com|net|org|info|top|xyz|icu|click|live|shop|online|site|buzz|cfd|sbs|rest|lol|vip|ly|gy|at|cc|gd|co|me|io|app)(?:/[^\s<>"')]{0,300})?)""",
        RegexOption.IGNORE_CASE,
    )

    private fun strip(s: String) = Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{Mn}+"), "")

    private fun hostOf(raw: String): String = try {
        java.net.URI(if (raw.startsWith("http")) raw else "https://$raw").host?.removePrefix("www.")?.lowercase() ?: ""
    } catch (_: Exception) {
        ""
    }

    private fun isOfficial(h: String) = OFFICIAL.any { h == it || h.endsWith(".$it") }

    fun analyze(full: String): Verdict {
        val input = full.take(MAX_LEN)
        val text = strip(input)
        val signals = mutableListOf<Signal>()
        fun add(s: Signal) {
            if (signals.none { it.id == s.id }) signals += s
        }
        fun has(id: String) = signals.any { it.id == id }

        for (r in RULES) if (r.re.containsMatchIn(text)) add(Signal(r.id, r.label, r.weight, r.tip))

        val links = URL_RE.findAll(input).map { it.value.trimEnd('.', ',', ';', ':', '!', '?') }.toSet()
        val brand = BRANDS.firstOrNull { Regex("""\b${Regex.escape(it)}\b""").containsMatchIn(text) }
        val bn = brand?.let { if (it.length <= 4) it.uppercase() else it.replaceFirstChar(Char::uppercase) } ?: ""

        for (l in links) {
            val h = hostOf(l)
            if (h.isEmpty()) continue
            if (SHORTENERS.any { h == it }) add(Signal("acortado", "Enlace acortado ($h) que oculta el destino", 20, "Los enlaces acortados esconden adónde te llevan."))
            if (RISKY_TLDS.any { h.endsWith(it) }) add(Signal("tld", "Dominio poco fiable ($h)", 18, "Esas terminaciones las usan mucho los estafadores."))
            if (Regex("""\d{1,3}(\.\d{1,3}){3}""").containsMatchIn(h)) add(Signal("ip", "Enlace a una dirección IP", 22, "Las webs reales usan nombres, no números."))
            if (brand != null && !isOfficial(h) && h.replace("-", "").contains(brand.replace(" ", ""))) {
                add(Signal("imitacion", "La web imita a $bn pero no es la oficial ($h)", 32, "Escribe tú la dirección o usa su app."))
            } else if (brand != null && !isOfficial(h)) {
                add(Signal("marca-enlace", "Dice ser $bn pero el enlace va a $h", 24, "Si fuera $bn, el enlace sería de su web oficial."))
            }
            if (h.count { it == '-' } >= 2) add(Signal("guiones", "Dirección rara con muchos guiones", 8, "Las webs falsas juntan palabras con guiones."))
        }
        val riskyLink = listOf("acortado", "tld", "ip", "imitacion", "marca-enlace").any { has(it) }
        if (links.isNotEmpty() && !riskyLink && links.all { isOfficial(hostOf(it)) }) {
            add(Signal("oficial", "El enlace es de una web oficial", -15, "Buena señal, pero entra tú desde la app oficial."))
        }

        var bonus = 0
        if (has("paquete") && has("pago")) bonus += 10
        if (has("familiar") && has("pago")) bonus += 15
        if (has("saludo-familiar") && has("pago")) bonus += 10
        if (has("urgencia") && (has("cuenta") || has("datos"))) bonus += 8
        if (brand != null && has("cuenta") && (has("llame") || links.isNotEmpty())) bonus += 14
        if (has("datos") && Regex("""no lo (compartas|facilites|des)|nunca te (lo )?pediremos""").containsMatchIn(text)) bonus -= 30
        val score = (signals.sumOf { it.weight } + bonus).coerceIn(0, 100)

        val kind = when {
            score < 22 -> null
            has("iban") -> "Fraude del cambio de cuenta bancaria"
            has("jefe") -> "Fraude del CEO (falso jefe)"
            has("familiar") -> "Estafa del «hijo en apuros»"
            has("paquete") && (has("pago") || links.isNotEmpty()) -> "Falso aviso de paquete"
            has("tecnico") || has("remoto") -> "Falso soporte técnico"
            has("inversion") || has("garantizado") -> "Falsa inversión"
            brand != null && (has("datos") || (has("cuenta") && (links.isNotEmpty() || has("urgencia") || has("llame")))) -> "Suplantación de $bn"
            has("premio") -> "Falso premio o devolución"
            has("amenaza") -> "Falsa multa o aviso legal"
            else -> null
        }
        val level = when {
            score >= 50 -> Level.PELIGRO
            score >= 22 -> Level.DUDOSO
            else -> Level.SEGURO
        }
        val title = when {
            level == Level.PELIGRO -> "Muy probablemente es una estafa"
            level == Level.DUDOSO -> "Ten cuidado: hay señales sospechosas"
            input.isBlank() -> ""
            signals.any { it.weight > 0 } -> "Sin señales claras, pero ten cuidado"
            else -> "No vemos señales de estafa"
        }
        val advice = if (level == Level.SEGURO) {
            listOf("Aun así, no compartas claves ni códigos por mensaje.", "Si dudas, contacta tú por el canal oficial.")
        } else {
            buildList {
                add("No pulses ningún enlace ni respondas.")
                add(if (has("familiar")) "Llama al número de siempre de tu familiar." else "Entra tú en la app o web oficial escribiendo la dirección.")
                add("Bloquea el número y bórralo.")
                if (has("datos") || has("pago")) add("Si ya diste datos o pagaste, llama ya a tu banco para bloquear la tarjeta.")
                add("Si necesitas ayuda, llama gratis al 017 (INCIBE).")
            }
        }
        return Verdict(score, level, title, kind, signals.filter { it.weight > 0 || it.id == "oficial" }.sortedByDescending { it.weight }, advice)
    }
}
