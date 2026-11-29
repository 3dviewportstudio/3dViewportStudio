package es.murallo.app

import android.app.Notification
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri

/**
 * Tarea automática mensual: recuerda hacer el simulacro de estafas (practicar es lo que más protege)
 * y resume cuántos mensajes revisó Murallo. No usa internet: el enlace lo abre el navegador si lo pulsas.
 */
class ReminderJob : JobService() {

    override fun onStartJob(params: JobParameters): Boolean {
        if (!Store.consented(this)) return false
        GuardService.ensureChannel(this)
        val open = PendingIntent.getActivity(
            this, 1, Intent(Intent.ACTION_VIEW, Uri.parse(QUIZ_URL)),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        val alerts = Store.alerts(this).count { System.currentTimeMillis() - it.at < PERIOD_MS }
        val body = "Este mes Murallo ha revisado ${Store.checked(this)} mensajes y ha visto $alerts sospechosos. " +
            "Haz el simulacro de 2 minutos para seguir en forma (también con tu familia o tu equipo)."
        val n = Notification.Builder(this, GuardService.CHANNEL)
            .setSmallIcon(R.drawable.ic_murallo)
            .setContentTitle("Tu simulacro mensual de estafas")
            .setContentText("¿Sabrías reconocer la próxima?")
            .setStyle(Notification.BigTextStyle().bigText(body))
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        getSystemService(NotificationManager::class.java).notify(NOTIF_ID, n)
        return false
    }

    override fun onStopJob(params: JobParameters) = false

    companion object {
        private const val JOB_ID = 4201
        private const val NOTIF_ID = 4201
        private const val PERIOD_MS = 30L * 24 * 3600 * 1000
        const val QUIZ_URL = "https://murallo.netlify.app/escudo#simulacro"

        /** Programa el recordatorio una sola vez. Tras reiniciar, el vigilante lo vuelve a programar al conectarse (sin permiso extra). */
        fun schedule(ctx: Context) {
            val js = ctx.getSystemService(JobScheduler::class.java)
            if (js.getPendingJob(JOB_ID) != null) return
            js.schedule(
                JobInfo.Builder(JOB_ID, ComponentName(ctx, ReminderJob::class.java))
                    .setPeriodic(PERIOD_MS, 24L * 3600 * 1000)
                    .build(),
            )
        }

        fun cancel(ctx: Context) = ctx.getSystemService(JobScheduler::class.java).cancel(JOB_ID)
    }
}
