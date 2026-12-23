package com.irongraph.resttimer

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.Uri

/** Receives the end-of-rest alarm and the notification's buttons. */
class RestTimerReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      ACTION_REST_END -> RestTimer.onRestEndAlarm(context)
      ACTION_COMPLETE_SET ->
        intent.data?.schemeSpecificPart?.let { setId -> RestTimer.completeSet(context, setId) }
      ACTION_SHORTEN -> RestTimer.shortenRest(context)
      ACTION_EXTEND -> RestTimer.extendRest(context)
      ACTION_SKIP -> RestTimer.skipRest(context)
    }
  }

  companion object {
    const val ACTION_REST_END = "com.irongraph.resttimer.REST_END"
    private const val ACTION_COMPLETE_SET = "com.irongraph.resttimer.COMPLETE_SET"
    const val ACTION_SHORTEN = "com.irongraph.resttimer.SHORTEN"
    const val ACTION_EXTEND = "com.irongraph.resttimer.EXTEND"
    const val ACTION_SKIP = "com.irongraph.resttimer.SKIP"

    /** The set is part of the intent's identity, so a late tap never ticks off the next one. */
    fun completeSetIntent(context: Context, setId: String): PendingIntent =
      pendingIntent(context, ACTION_COMPLETE_SET, Uri.fromParts("set", setId, null))

    fun pendingIntent(context: Context, action: String, data: Uri? = null): PendingIntent {
      val intent = Intent(context, RestTimerReceiver::class.java)
        .setAction(action)
        .setData(data)
        .addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
      return PendingIntent.getBroadcast(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
    }
  }
}
