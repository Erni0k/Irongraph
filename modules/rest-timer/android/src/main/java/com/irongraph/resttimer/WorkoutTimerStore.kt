package com.irongraph.resttimer

import android.content.Context
import androidx.core.content.edit
import org.json.JSONException
import org.json.JSONObject

private const val KEY_TIMER = "timer"

/**
 * The timer on disk, as the JSON the app sent. An alarm or a notification button may arrive in a
 * new process where the app's JavaScript is not running, so nothing can be kept in memory only.
 */
internal class WorkoutTimerStore(context: Context) {
  private val preferences = context.getSharedPreferences("rest_timer", Context.MODE_PRIVATE)

  /** Anything unreadable, such as a timer left by another version, counts as no timer. */
  fun read(): WorkoutTimer? =
    try {
      readJson()?.let(WorkoutTimer::fromJson)
    } catch (_: JSONException) {
      null
    }

  fun write(json: String) = preferences.edit(commit = true) { putString(KEY_TIMER, json) }

  fun writeRestEnd(endsAt: Long) {
    val json = readJson() ?: return
    json.getJSONObject("rest").put("endsAt", endsAt)
    write(json.toString())
  }

  fun clear() = preferences.edit(commit = true) { remove(KEY_TIMER) }

  private fun readJson(): JSONObject? = preferences.getString(KEY_TIMER, null)?.let(::JSONObject)
}
