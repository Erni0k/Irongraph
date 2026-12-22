package com.irongraph.resttimer

import org.json.JSONObject

/** Times are UTC ms. A rest that is over, or was skipped, is one that ends in the past. */
internal data class Rest(val startedAt: Long, val endsAt: Long) {
  val isRunning: Boolean
    get() = endsAt > System.currentTimeMillis()
}

/** What the notification shows. The texts come from the app, which owns all UI strings. */
internal data class WorkoutTimer(
  val name: String,
  val startedAt: Long,
  val rest: Rest?,
  val restEndSound: Boolean,
  val extensionSeconds: Long,
  /** Opens the workout screen. */
  val url: String,
  val labels: Labels
) {
  data class Labels(
    val channel: String,
    val inProgress: String,
    val rest: String,
    val restOver: String,
    val extend: String,
    val skip: String
  )

  val runningRest: Rest?
    get() = rest?.takeIf { it.isRunning }

  companion object {
    /** Reads the `WorkoutTimer` type of `modules/rest-timer/index.ts`. */
    fun fromJson(json: JSONObject): WorkoutTimer {
      val labels = json.getJSONObject("labels")
      return WorkoutTimer(
        name = json.getString("name"),
        startedAt = json.getLong("startedAt"),
        rest = json.optJSONObject("rest")?.let { Rest(it.getLong("startedAt"), it.getLong("endsAt")) },
        restEndSound = json.getBoolean("restEndSound"),
        extensionSeconds = json.getLong("extensionSeconds"),
        url = json.getString("url"),
        labels = Labels(
          channel = labels.getString("channel"),
          inProgress = labels.getString("inProgress"),
          rest = labels.getString("rest"),
          restOver = labels.getString("restOver"),
          extend = labels.getString("extend"),
          skip = labels.getString("skip")
        )
      )
    }
  }
}
