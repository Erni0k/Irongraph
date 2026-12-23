package com.irongraph.resttimer

import android.content.Context
import androidx.core.app.NotificationManagerCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val REST_END_CHANGE = "onRestEndChange"
private const val SET_COMPLETE = "onSetComplete"

class RestTimerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val listener = object : AppListener {
    override fun onRestEndChange(rest: Rest) = sendEvent(REST_END_CHANGE, rest.toMap())

    override fun onSetComplete(setId: String) = sendEvent(SET_COMPLETE, mapOf("setId" to setId))
  }

  override fun definition() = ModuleDefinition {
    Name("RestTimer")

    Events(REST_END_CHANGE, SET_COMPLETE)

    OnStartObserving { RestTimer.appListener = listener }

    OnStopObserving { stopListening() }

    OnDestroy { stopListening() }

    Function("show") { json: String ->
      RestTimer.show(context, json)
    }

    Function("clear") {
      RestTimer.clear(context)
    }

    Function("getRest") {
      WorkoutTimerStore(context).read()?.rest?.toMap()
    }

    Function("areNotificationsEnabled") {
      NotificationManagerCompat.from(context).areNotificationsEnabled()
    }
  }

  private fun stopListening() {
    // After a reload the next instance may be listening already.
    if (RestTimer.appListener === listener) {
      RestTimer.appListener = null
    }
  }
}

private fun Rest.toMap() = mapOf("startedAt" to startedAt, "endsAt" to endsAt)
