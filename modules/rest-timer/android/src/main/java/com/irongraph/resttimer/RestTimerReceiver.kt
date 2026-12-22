package com.irongraph.resttimer

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Receives the end-of-rest alarm and the notification's buttons. */
class RestTimerReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      ACTION_REST_END -> RestTimer.onRestEndAlarm(context)
      ACTION_EXTEND -> RestTimer.extendRest(context)
      ACTION_SKIP -> RestTimer.skipRest(context)
    }
  }

  companion object {
    const val ACTION_REST_END = "com.irongraph.resttimer.REST_END"
    const val ACTION_EXTEND = "com.irongraph.resttimer.EXTEND"
    const val ACTION_SKIP = "com.irongraph.resttimer.SKIP"

    fun pendingIntent(context: Context, action: String): PendingIntent {
      val intent = Intent(context, RestTimerReceiver::class.java)
        .setAction(action)
        .addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
      return PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
    }
  }
}
