package com.irongraph.resttimer

import org.json.JSONObject

/** Times are UTC ms. A rest that is over, or was skipped, is one that ends in the past. */
internal data class Rest(val startedAt: Long, val endsAt: Long) {
  val isRunning: Boolean
    get() = endsAt > System.currentTimeMillis()
}

/** What the notification shows. The texts come from the app, which owns all UI strings. */
internal data class WorkoutTimer(
  val title: String,
  val text: String,
  val restText: String,
  val picture: String?,
  val setId: String?,
  val startedAt: Long,
  val rest: Rest?,
  val restEndSound: Boolean,
  val restStepSeconds: Long,
  /** Opens the workout screen. */
  val url: String,
  val labels: Labels
) {
  data class Labels(
    val channel: String,
    val complete: String,
    val shorten: String,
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
        title = json.getString("title"),
        text = json.getString("text"),
        restText = json.getString("restText"),
        picture = json.stringOrNull("picture"),
        setId = json.stringOrNull("setId"),
        startedAt = json.getLong("startedAt"),
        rest = json.optJSONObject("rest")?.let { Rest(it.getLong("startedAt"), it.getLong("endsAt")) },
        restEndSound = json.getBoolean("restEndSound"),
        restStepSeconds = json.getLong("restStepSeconds"),
        url = json.getString("url"),
        labels = Labels(
          channel = labels.getString("channel"),
          complete = labels.getString("complete"),
          shorten = labels.getString("shorten"),
          extend = labels.getString("extend"),
          skip = labels.getString("skip")
        )
      )
    }
  }
}

private fun JSONObject.stringOrNull(name: String) = if (isNull(name)) null else getString(name)
