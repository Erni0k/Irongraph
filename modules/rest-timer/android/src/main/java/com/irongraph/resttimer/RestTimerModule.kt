package com.irongraph.resttimer

import android.content.Context
import androidx.core.app.NotificationManagerCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val REST_END_CHANGE = "onRestEndChange"

class RestTimerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val sendRestEndChange = { rest: Rest -> sendEvent(REST_END_CHANGE, rest.toMap()) }

  override fun definition() = ModuleDefinition {
    Name("RestTimer")

    Events(REST_END_CHANGE)

    OnCreate {
      RestTimer.onRestEndChange = sendRestEndChange
    }

    OnDestroy {
      // After a reload the next instance may have registered already.
      if (RestTimer.onRestEndChange === sendRestEndChange) {
        RestTimer.onRestEndChange = null
      }
    }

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
}

private fun Rest.toMap() = mapOf("startedAt" to startedAt, "endsAt" to endsAt)
