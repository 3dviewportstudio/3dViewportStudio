package es.murallo.app

import android.Manifest
import android.app.Activity
import android.content.ClipboardManager
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import java.text.DateFormat
import java.util.Date

/** Pantalla única de Murallo, construida en código (sin dependencias externas). */
class MainActivity : Activity() {

    private val ink = Color.parseColor("#0B1220")
    private val muted = Color.parseColor("#5B6475")
    private val green = Color.parseColor("#0E7C66")
    private val danger = Color.parseColor("#C8203C")
    private val warn = Color.parseColor("#9A6B00")
    private var shared: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        GuardService.ensureChannel(this)
        shared = sharedText(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        shared = sharedText(intent)
        render()
    }

    override fun onResume() {
        super.onResume()
        render()
    }

    // Al volver a Murallo, si has copiado un mensaje nuevo, se analiza solo (Android solo deja leerlo con la app delante).
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (!hasFocus || !Store.consented(this) || shared != null) return
        val clip = getSystemService(ClipboardManager::class.java)
        if (clip?.primaryClipDescription?.hasMimeType("text/*") != true) return
        val t = clip.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString()?.trim() ?: return
        if (t.length < 12 || !Store.markSeen(this, "clip:${t.hashCode()}")) return
        shared = t
        render()
        shared = null
    }

    private fun sharedText(i: Intent?): String? =
        if (i?.action == Intent.ACTION_SEND && i.type == "text/plain") i.getStringExtra(Intent.EXTRA_TEXT) else null

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun render() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(28), dp(20), dp(40))
        }
        root.addView(header())
        if (!Store.consented(this)) consentScreen(root) else mainScreen(root)
        setContentView(ScrollView(this).apply { setBackgroundColor(Color.parseColor("#F6F7F9")); addView(root) })
    }

    // ---------- Piezas de interfaz ----------

    private fun header() = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        addView(text("Murallo", 30, ink, bold = true))
        addView(text("Tu detector de estafas. Todo se analiza en tu móvil.", 15, muted).apply { setPadding(0, dp(4), 0, dp(16)) })
    }

    private fun text(s: String, size: Int, color: Int, bold: Boolean = false) = TextView(this).apply {
        text = s
        textSize = size.toFloat()
        setTextColor(color)
        if (bold) typeface = Typeface.DEFAULT_BOLD
        setLineSpacing(0f, 1.2f)
    }

    private fun card(vararg children: View) = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(dp(18), dp(18), dp(18), dp(18))
        background = GradientDrawable().apply { setColor(Color.WHITE); cornerRadius = dp(22).toFloat(); setStroke(dp(1), Color.parseColor("#E3E6EB")) }
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { bottomMargin = dp(14) }
        children.forEach { addView(it) }
    }

    private fun button(label: String, primary: Boolean = true, onClick: () -> Unit) = Button(this).apply {
        text = label
        isAllCaps = false
        textSize = 15f
        setTextColor(if (primary) Color.WHITE else ink)
        background = GradientDrawable().apply {
            setColor(if (primary) ink else Color.WHITE)
            cornerRadius = dp(28).toFloat()
            if (!primary) setStroke(dp(1), Color.parseColor("#C9CED6"))
        }
        minHeight = dp(48)
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(12) }
        setOnClickListener { onClick() }
    }

    // ---------- Consentimiento ----------

    private fun consentScreen(root: LinearLayout) {
        // Pulsar el botón es el consentimiento (acción clara y voluntaria): sin casilla extra.
        val go = button("Aceptar y activar el vigilante") {
            Store.setConsent(this)
            ReminderJob.schedule(this)
            if (!askNotificationPermission()) openListenerSettings()
            render()
        }
        root.addView(
            card(
                text("Antes de empezar", 20, ink, bold = true),
                text(
                    "Murallo solo actúa si tú lo permites:\n\n" +
                        "• Si activas el vigilante, Murallo lee los avisos de tus apps de mensajes y correo para detectar estafas.\n" +
                        "• Todo se analiza dentro de tu móvil. La app no tiene acceso a internet: tus mensajes no salen de aquí.\n" +
                        "• No guardamos el texto de tus mensajes, solo un resumen de las alertas.\n" +
                        "• Puedes retirar el permiso y borrar todo con un botón.",
                    15, muted,
                ).apply { setPadding(0, dp(8), 0, dp(8)) },
                go,
            ),
        )
    }

    // ---------- Pantalla principal ----------

    private fun listenerEnabled(): Boolean {
        val flat = Settings.Secure.getString(contentResolver, "enabled_notification_listeners") ?: return false
        val me = ComponentName(this, GuardService::class.java).flattenToString()
        return flat.split(':').any { it == me }
    }

    private fun mainScreen(root: LinearLayout) {
        // 1) Estado del vigilante automático
        val active = listenerEnabled() && Store.guardOn(this)
        val status = card(
            text(if (active) "Vigilante activo" else "Vigilante apagado", 20, if (active) green else warn, bold = true),
            text(
                if (active) "Murallo revisa solo los avisos de tus apps de mensajes y correo y te avisa si algo parece una estafa. Llevamos ${Store.checked(this)} mensajes revisados."
                else "Para que Murallo te avise solo, dale permiso para leer los avisos. Android te lo pedirá en la pantalla siguiente.",
                15, muted,
            ).apply { setPadding(0, dp(6), 0, 0) },
        )
        if (!listenerEnabled()) {
            status.addView(button("Activar el vigilante") { startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) })
            // Android bloquea este permiso a las apps instaladas fuera de Google Play ("ajustes restringidos").
            if (Build.VERSION.SDK_INT >= 33) {
                status.addView(
                    text(
                        "¿Android dice «Se ha denegado el acceso»? Es normal en apps instaladas fuera de Google Play, no es un fallo de Murallo. Para desbloquearlo:\n\n" +
                            "1. Pulsa el botón de abajo.\n" +
                            "2. Toca los tres puntos ⋮ arriba a la derecha.\n" +
                            "3. Elige «Permitir ajustes restringidos» y pon tu PIN.\n" +
                            "4. Vuelve aquí y pulsa «Activar el vigilante».",
                        14, muted,
                    ).apply { setPadding(0, dp(14), 0, 0) },
                )
                status.addView(
                    button("Abrir los ajustes de Murallo", primary = false) {
                        startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
                    },
                )
            }
        }
        status.addView(
            Switch(this).apply {
                text = "Vigilar mensajes y correo"
                isChecked = Store.guardOn(this@MainActivity)
                setTextColor(ink)
                setPadding(0, dp(14), 0, 0)
                setOnCheckedChangeListener { _, on -> Store.setGuardOn(this@MainActivity, on); render() }
            },
        )
        status.addView(
            Switch(this).apply {
                text = "Vigilar también el resto de apps"
                isChecked = Store.watchAll(this@MainActivity)
                setTextColor(ink)
                setPadding(0, dp(8), 0, 0)
                setOnCheckedChangeListener { _, on -> Store.setWatchAll(this@MainActivity, on) }
            },
        )
        root.addView(status)

        // 2) Comprobar a mano (o lo compartido desde otra app)
        val input = EditText(this).apply {
            hint = "Pega aquí un mensaje sospechoso"
            setText(shared ?: "")
            minLines = 3
            gravity = Gravity.TOP
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE
            filters = arrayOf(android.text.InputFilter.LengthFilter(ScamEngine.MAX_LEN))
        }
        val result = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val check = card(text("¿Es una estafa?", 20, ink, bold = true), input, button("Analizar") { showVerdict(result, input.text.toString()) }, result)
        root.addView(check)
        if (!shared.isNullOrBlank()) showVerdict(result, shared!!)

        // 3) Historial de alertas
        val alerts = Store.alerts(this)
        val hist = card(text("Últimas alertas", 20, ink, bold = true))
        if (alerts.isEmpty()) hist.addView(text("Ninguna por ahora. Cuando Murallo detecte algo, aparecerá aquí.", 15, muted).apply { setPadding(0, dp(6), 0, 0) })
        val fmt = DateFormat.getDateTimeInstance(DateFormat.SHORT, DateFormat.SHORT)
        alerts.take(15).forEach { a ->
            hist.addView(text("${fmt.format(Date(a.at))} · ${a.app} · riesgo ${a.score}", 13, muted).apply { setPadding(0, dp(12), 0, 0) })
            hist.addView(text(a.kind, 16, if (a.score >= 50) danger else warn, bold = true))
            hist.addView(text(a.reasons.joinToString(" · "), 14, ink))
        }
        root.addView(hist)

        // 4) Privacidad
        root.addView(
            button("Retirar consentimiento y borrar mis datos", primary = false) {
                Store.wipe(this)
                ReminderJob.cancel(this)
                startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
                render()
            },
        )
        root.addView(text("Para apagar del todo el vigilante, desactiva Murallo en la pantalla de acceso a notificaciones.", 13, muted).apply { setPadding(0, dp(8), 0, 0) })
    }

    private fun showVerdict(box: LinearLayout, msg: String) {
        box.removeAllViews()
        if (msg.isBlank()) return
        val v = ScamEngine.analyze(msg)
        val color = when (v.level) {
            ScamEngine.Level.PELIGRO -> danger
            ScamEngine.Level.DUDOSO -> warn
            ScamEngine.Level.SEGURO -> green
        }
        box.addView(text("Riesgo ${v.score}/100", 14, muted).apply { setPadding(0, dp(16), 0, 0) })
        box.addView(text(v.title, 18, color, bold = true))
        v.kind?.let { box.addView(text(it, 14, muted)) }
        v.signals.take(6).forEach { box.addView(text("• ${it.label}. ${it.tip}", 14, ink).apply { setPadding(0, dp(6), 0, 0) }) }
        box.addView(text("Qué hacer", 15, ink, bold = true).apply { setPadding(0, dp(12), 0, 0) })
        v.advice.forEachIndexed { i, a -> box.addView(text("${i + 1}. $a", 14, ink)) }
        box.addView(text("Analizado en tu móvil. Es una orientación, no una garantía.", 12, muted).apply { setPadding(0, dp(10), 0, 0) })
    }

    /** Pide permiso para enseñar avisos (Android 13+). Devuelve true si ha tenido que preguntar. */
    private fun askNotificationPermission(): Boolean {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
            return true
        }
        return false
    }

    // Tras el permiso de avisos, lleva directo a la pantalla de "Acceso a notificaciones" (sin otro botón).
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == 1) openListenerSettings()
    }

    private fun openListenerSettings() {
        if (!listenerEnabled()) startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
    }
}
