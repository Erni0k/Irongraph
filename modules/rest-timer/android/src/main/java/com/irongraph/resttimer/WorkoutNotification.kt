package com.irongraph.resttimer

import android.annotation.SuppressLint
import android.app.Notification
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

internal const val WORKOUT_NOTIFICATION_ID = 1

private const val CHANNEL_ID = "workout_timer"

/** Behind the small icon, where the default is blue. The `borderStrong` of the theme of the app. */
private val ICON_BACKGROUND = Color.rgb(0x44, 0x44, 0x4B)

/**
 * The running workout: the set to do now with a button that ticks it off, or during a rest the
 * next set with the countdown and its buttons. The system draws the ticking clock, so nothing
 * has to run to keep it right.
 */
internal fun workoutNotification(context: Context, timer: WorkoutTimer): Notification {
  createChannel(context, timer.labels.channel)
  val rest = timer.runningRest
  val builder = NotificationCompat.Builder(context, CHANNEL_ID)
    .setSmallIcon(R.drawable.workout_notification)
    .setColor(ICON_BACKGROUND)
    .setLargeIcon(timer.picture?.let(::roundPicture))
    .setContentTitle(timer.title)
    .setContentText(if (rest != null) timer.restText else timer.text)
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
    builder
      .addRestAction(context, timer.labels.shorten, RestTimerReceiver.ACTION_SHORTEN)
      .addRestAction(context, timer.labels.extend, RestTimerReceiver.ACTION_EXTEND)
      .addRestAction(context, timer.labels.skip, RestTimerReceiver.ACTION_SKIP)
  } else if (timer.setId != null) {
    // Only the app can log a set. Once it is gone the button opens it, which a receiver may not.
    val complete =
      if (RestTimer.canCompleteSets) {
        RestTimerReceiver.completeSetIntent(context, timer.setId)
      } else {
        openWorkoutIntent(context, timer)
      }
    builder.addAction(0, timer.labels.complete, complete)
  }
  return builder.build()
}

private fun NotificationCompat.Builder.addRestAction(
  context: Context,
  label: String,
  action: String
) = addAction(0, label, RestTimerReceiver.pendingIntent(context, action))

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
