package es.murallo.app

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/**
 * Datos locales de Murallo (solo en el móvil, nunca se envían).
 * Se guarda el consentimiento, los ajustes y el historial de alertas, sin el texto de los mensajes.
 */
object Store {
    private const val FILE = "murallo"
    private fun prefs(ctx: Context) = ctx.getSharedPreferences(FILE, Context.MODE_PRIVATE)

    data class Alert(val at: Long, val app: String, val score: Int, val kind: String, val reasons: List<String>)

    fun consented(ctx: Context) = prefs(ctx).getLong("consent_at", 0L) > 0L
    fun setConsent(ctx: Context) = prefs(ctx).edit().putLong("consent_at", System.currentTimeMillis()).apply()

    fun guardOn(ctx: Context) = prefs(ctx).getBoolean("guard_on", true)
    fun setGuardOn(ctx: Context, on: Boolean) = prefs(ctx).edit().putBoolean("guard_on", on).apply()

    fun watchAll(ctx: Context) = prefs(ctx).getBoolean("watch_all", false)
    fun setWatchAll(ctx: Context, on: Boolean) = prefs(ctx).edit().putBoolean("watch_all", on).apply()

    fun checked(ctx: Context) = prefs(ctx).getInt("checked", 0)
    fun countChecked(ctx: Context) = prefs(ctx).edit().putInt("checked", checked(ctx) + 1).apply()

    /** Devuelve false si ese aviso ya se analizó hace poco. Solo guarda una huella, no el texto. */
    fun markSeen(ctx: Context, key: String): Boolean {
        val p = prefs(ctx)
        val seen = p.getString("seen", "")!!.split('|').filter { it.isNotEmpty() }
        val h = key.hashCode().toString()
        if (h in seen) return false
        p.edit().putString("seen", (seen + h).takeLast(200).joinToString("|")).apply()
        return true
    }

    fun alerts(ctx: Context): List<Alert> {
        val arr = JSONArray(prefs(ctx).getString("alerts", "[]"))
        return (0 until arr.length()).map {
            val o = arr.getJSONObject(it)
            val r = o.getJSONArray("reasons")
            Alert(o.getLong("at"), o.getString("app"), o.getInt("score"), o.getString("kind"), (0 until r.length()).map { i -> r.getString(i) })
        }
    }

    fun addAlert(ctx: Context, a: Alert) {
        val list = (listOf(a) + alerts(ctx)).take(50)
        val arr = JSONArray()
        list.forEach {
            arr.put(JSONObject().put("at", it.at).put("app", it.app).put("score", it.score).put("kind", it.kind).put("reasons", JSONArray(it.reasons)))
        }
        prefs(ctx).edit().putString("alerts", arr.toString()).apply()
    }

    /** Retirar el consentimiento: borra todo lo guardado. */
    fun wipe(ctx: Context) = prefs(ctx).edit().clear().apply()
}
