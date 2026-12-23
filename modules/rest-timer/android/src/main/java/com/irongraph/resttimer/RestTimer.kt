package com.irongraph.resttimer

import android.app.AlarmManager
import android.content.Context
import android.media.AudioAttributes
import android.os.Build
import android.os.Vibrator

private val VIBRATION_PATTERN_MS = longArrayOf(0, 400, 200, 400, 200, 600)

/** What the notification's buttons tell the app. */
internal interface AppListener {
  /** A button moved the end of the rest. */
  fun onRestEndChange(rest: Rest)

  /** A button ticked off the set. */
  fun onSetComplete(setId: String)
}

/**
 * The workout timer outside the app: an alarm for the end of the rest and a notification held by
 * a foreground service. Each covers what the other cannot:
 *
 * - The alarm is what makes the end of the rest punctual. A service does not keep the CPU awake,
 *   so its own timers stall in Doze. `setAlarmClock` wakes the phone and is never throttled,
 *   while `setExactAndAllowWhileIdle` may be held back for minutes in Doze. The system keeps the
 *   alarm even when the app's process is gone.
 * - The service keeps the process, and with it the app's JavaScript, alive for the whole workout,
 *   and Android 17 silences sounds from the background without one. Its type is `specialUse`: no
 *   other type fits a timer, and `shortService` ends after three minutes.
 *
 * Buttons change the rest here first and tell the app afterwards, so they work without it.
 * Ticking off a set is up to the app alone, which knows what is logged and what comes next.
 */
internal object RestTimer {
  /** The app, while its JavaScript is running and listens. */
  @Volatile
  var appListener: AppListener? = null

  /** Whether a set can be ticked off right now, without opening the app. */
  val canCompleteSets: Boolean
    get() = appListener != null

  @Synchronized
  fun show(context: Context, json: String) {
    WorkoutTimerStore(context).write(json)
    refresh(context)
  }

  @Synchronized
  fun clear(context: Context) {
    WorkoutTimerStore(context).clear()
    scheduleRestEnd(context, null)
    WorkoutTimerService.stop(context)
  }

  @Synchronized
  fun completeSet(context: Context, setId: String) {
    val listener = appListener
    if (listener != null) {
      listener.onSetComplete(setId)
    } else {
      // The app is gone since the button was made. Now it becomes one that opens the app.
      refresh(context)
    }
  }

  fun shortenRest(context: Context) =
    moveRestEnd(context) { timer, rest -> rest.endsAt - timer.restStepSeconds * 1000 }

  fun extendRest(context: Context) =
    moveRestEnd(context) { timer, rest -> rest.endsAt + timer.restStepSeconds * 1000 }

  fun skipRest(context: Context) = moveRestEnd(context) { _, _ -> System.currentTimeMillis() }

  @Synchronized
  fun onRestEndAlarm(context: Context) {
    val rest = WorkoutTimerStore(context).read()?.rest
    // The rest may have been moved or cancelled while the alarm was on its way.
    if (rest != null && !rest.isRunning) {
      vibrate(context)
      WorkoutTimerService.signalRestEnd(context)
    }
  }

  @Synchronized
  private fun moveRestEnd(context: Context, endOf: (WorkoutTimer, Rest) -> Long) {
    val store = WorkoutTimerStore(context)
    val timer = store.read() ?: return
    val rest = timer.runningRest ?: return
    val moved = rest.copy(endsAt = endOf(timer, rest))
    store.writeRestEnd(moved.endsAt)
    refresh(context)
    appListener?.onRestEndChange(moved)
  }

  private fun refresh(context: Context) {
    scheduleRestEnd(context, WorkoutTimerStore(context).read())
    WorkoutTimerService.update(context)
  }

  private fun scheduleRestEnd(context: Context, timer: WorkoutTimer?) {
    val alarms = context.getSystemService(AlarmManager::class.java)
    val operation = RestTimerReceiver.pendingIntent(context, RestTimerReceiver.ACTION_REST_END)
    val rest = timer?.runningRest
    if (rest == null) {
      alarms.cancel(operation)
    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarms.canScheduleExactAlarms()) {
      // Only on Android 12, where the user can revoke exact alarms.
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, rest.endsAt, operation)
    } else {
      val info = AlarmManager.AlarmClockInfo(rest.endsAt, openWorkoutIntent(context, timer))
      alarms.setAlarmClock(info, operation)
    }
  }

  /** Called from the alarm's receiver, during which the system keeps the CPU awake. */
  @Suppress("DEPRECATION") // The replacements need Android 8 and 13; this one covers all versions.
  private fun vibrate(context: Context) {
    // Only alarms and the like may vibrate from the background, and they ignore silent mode.
    val attributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()
    context.getSystemService(Vibrator::class.java).vibrate(VIBRATION_PATTERN_MS, -1, attributes)
  }
}
