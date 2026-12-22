package com.irongraph.resttimer

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.Ringtone
import android.media.RingtoneManager
import android.os.IBinder
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat

private const val ACTION_PLAY_SOUND = "com.irongraph.resttimer.PLAY_SOUND"

/** Holds the notification for as long as there is a stored timer (see `RestTimer`). */
class WorkoutTimerService : Service() {
  /** Kept in a field because a ringtone stops when it is garbage collected. */
  private var restEndSound: Ringtone? = null

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val timer = WorkoutTimerStore(this).read()
    if (timer == null) {
      stopSelf()
      return START_NOT_STICKY
    }
    try {
      ServiceCompat.startForeground(
        this,
        WORKOUT_NOTIFICATION_ID,
        workoutNotification(this, timer),
        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
      )
    } catch (_: IllegalStateException) {
      // The system restarted the service while the app was in the background, where Android 12+
      // forbids going to the foreground.
      postWorkoutNotification(this, timer)
      stopSelf()
      return START_NOT_STICKY
    }
    if (intent?.action == ACTION_PLAY_SOUND && timer.restEndSound) {
      playRestEndSound()
    }
    return START_STICKY
  }

  private fun playRestEndSound() {
    val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
    restEndSound = RingtoneManager.getRingtone(this, uri)?.apply {
      audioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
      play()
    }
  }

  companion object {
    /** Shows the stored timer, starting the service if it is not running. */
    fun update(context: Context) = start(context, action = null)

    /** Updates the notification and plays the sound, if the user wants one. */
    fun signalRestEnd(context: Context) = start(context, ACTION_PLAY_SOUND)

    private fun start(context: Context, action: String?) {
      val intent = Intent(context, WorkoutTimerService::class.java).setAction(action)
      try {
        // Not `startForegroundService`: it crashes the app if the workout ends before the
        // service got to run.
        context.startService(intent)
      } catch (_: IllegalStateException) {
        // Not allowed from the background. The alarm still vibrates, but without the sound.
        WorkoutTimerStore(context).read()?.let { postWorkoutNotification(context, it) }
      }
    }

    fun stop(context: Context) {
      context.stopService(Intent(context, WorkoutTimerService::class.java))
      NotificationManagerCompat.from(context).cancel(WORKOUT_NOTIFICATION_ID)
    }
  }
}
