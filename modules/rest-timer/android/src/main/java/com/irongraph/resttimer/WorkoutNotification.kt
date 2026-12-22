package com.irongraph.resttimer

import android.annotation.SuppressLint
import android.app.Notification
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

internal const val WORKOUT_NOTIFICATION_ID = 1

private const val CHANNEL_ID = "workout_timer"

/**
 * The running workout: its name with the time since its start, or the countdown and its buttons
 * during a rest. The system draws the ticking clock, so nothing has to run to keep it right.
 */
internal fun workoutNotification(context: Context, timer: WorkoutTimer): Notification {
  createChannel(context, timer.labels.channel)
  val rest = timer.runningRest
  val status = when {
    rest != null -> timer.labels.rest
    timer.rest != null -> timer.labels.restOver
    else -> timer.labels.inProgress
  }
  val builder = NotificationCompat.Builder(context, CHANNEL_ID)
    .setSmallIcon(R.drawable.rest_timer_notification)
    .setContentTitle(timer.name)
    .setContentText(status)
    .setContentIntent(openWorkoutIntent(context, timer))
    .setWhen(rest?.endsAt ?: timer.startedAt)
    .setUsesChronometer(true)
    .setChronometerCountDown(rest != null)
    .setOngoing(true)
    .setRequestPromotedOngoing(true)
    .setCategory(NotificationCompat.CATEGORY_WORKOUT)
    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
    .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
  if (rest != null) {
    val extend = RestTimerReceiver.pendingIntent(context, RestTimerReceiver.ACTION_EXTEND)
    val skip = RestTimerReceiver.pendingIntent(context, RestTimerReceiver.ACTION_SKIP)
    builder.addAction(0, timer.labels.extend, extend).addAction(0, timer.labels.skip, skip)
  }
  return builder.build()
}

/** Posts the notification without the service. Does nothing while notifications are off. */
@SuppressLint("MissingPermission")
internal fun postWorkoutNotification(context: Context, timer: WorkoutTimer) =
  NotificationManagerCompat.from(context)
    .notify(WORKOUT_NOTIFICATION_ID, workoutNotification(context, timer))

internal fun openWorkoutIntent(context: Context, timer: WorkoutTimer): PendingIntent {
  val intent = Intent(Intent.ACTION_VIEW, Uri.parse(timer.url)).setPackage(context.packageName)
  return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE)
}

/** Default importance keeps it visible on the lock screen; `RestTimer` does the signalling. */
private fun createChannel(context: Context, name: String) {
  val channel =
    NotificationChannelCompat.Builder(CHANNEL_ID, NotificationManagerCompat.IMPORTANCE_DEFAULT)
      .setName(name)
      .setSound(null, null)
      .setVibrationEnabled(false)
      .setShowBadge(false)
      .build()
  NotificationManagerCompat.from(context).createNotificationChannel(channel)
}
