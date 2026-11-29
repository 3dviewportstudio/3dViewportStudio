package es.murallo.app

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Vigilante automático. Android le entrega los avisos que llegan al móvil (solo si el usuario
 * activa "Acceso a notificaciones" para Murallo). Analiza el texto en el propio móvil y, si
 * parece una estafa, muestra un aviso. No guarda los mensajes ni los envía a ningún sitio:
 * la app ni siquiera tiene permiso de internet.
 */
class GuardService : NotificationListenerService() {

    // Si Android desconecta al vigilante (falta de memoria, actualización), pide volver a conectarlo solo.
    override fun onListenerDisconnected() {
        requestRebind(ComponentName(this, GuardService::class.java))
    }

    override fun onListenerConnected() {
        if (Store.consented(this)) ReminderJob.schedule(this)
    }

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        if (!Store.consented(this) || !Store.guardOn(this)) return
        if (sbn.packageName == packageName || sbn.isOngoing) return
        if (sbn.packageName !in WATCHED && !Store.watchAll(this)) return

        val extras = sbn.notification.extras
        val text = listOfNotNull(
            extras.getCharSequence(Notification.EXTRA_TITLE),
            extras.getCharSequence(Notification.EXTRA_BIG_TEXT) ?: extras.getCharSequence(Notification.EXTRA_TEXT),
        ).joinToString(" ").trim()
        if (text.length < 12) return

        // Evita analizar dos veces el mismo aviso (las apps a veces lo actualizan).
        val key = "${sbn.packageName}:${text.hashCode()}"
        if (!Store.markSeen(this, key)) return

        val v = ScamEngine.analyze(text)
        Store.countChecked(this)
        if (v.level == ScamEngine.Level.SEGURO) return

        val app = appLabel(sbn.packageName)
        Store.addAlert(this, Store.Alert(System.currentTimeMillis(), app, v.score, v.kind ?: v.title, v.signals.take(3).map { it.label }))
        notifyUser(app, v)
    }

    private fun appLabel(pkg: String): String = try {
        packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0)).toString()
    } catch (_: Exception) {
        pkg
    }

    private fun notifyUser(app: String, v: ScamEngine.Verdict) {
        val nm = getSystemService(NotificationManager::class.java)
        ensureChannel(this)
        val open = PendingIntent.getActivity(
            this, 0, Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val danger = v.level == ScamEngine.Level.PELIGRO
        val title = if (danger) "Posible estafa en $app" else "Mensaje sospechoso en $app"
        val body = (listOfNotNull(v.kind) + v.signals.take(2).map { it.label }).joinToString(" · ") +
            "\nNo pulses enlaces ni respondas. Ábrelo en Murallo para ver qué hacer."
        val n = Notification.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_alert)
            .setContentTitle(title)
            .setContentText(v.kind ?: v.title)
            .setStyle(Notification.BigTextStyle().bigText(body))
            .setColor(if (danger) 0xFFE0344F.toInt() else 0xFFE0A100.toInt())
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        nm.notify((System.currentTimeMillis() % Int.MAX_VALUE).toInt(), n)
    }

    companion object {
        const val CHANNEL = "alertas"

        /** Apps de mensajería y correo más usadas en España. */
        val WATCHED = setOf(
            "com.google.android.apps.messaging", "com.samsung.android.messaging", "com.android.mms", "com.android.messaging",
            "com.whatsapp", "com.whatsapp.w4b", "org.telegram.messenger", "com.facebook.orca", "com.instagram.android",
            "com.google.android.gm", "com.microsoft.office.outlook", "com.yahoo.mobile.client.android.mail", "com.samsung.android.email.provider",
            "com.android.email", "ch.protonmail.android", "org.thoughtcrime.securesms",
        )

        fun ensureChannel(ctx: Context) {
            val nm = ctx.getSystemService(NotificationManager::class.java)
            if (nm.getNotificationChannel(CHANNEL) == null) {
                nm.createNotificationChannel(
                    NotificationChannel(CHANNEL, "Alertas de estafa", NotificationManager.IMPORTANCE_HIGH).apply {
                        description = "Avisos cuando un mensaje parece una estafa"
                    },
                )
            }
        }
    }
}
