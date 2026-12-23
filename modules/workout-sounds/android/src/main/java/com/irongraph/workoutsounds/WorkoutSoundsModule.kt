package com.irongraph.workoutsounds

import android.media.AudioAttributes
import android.media.SoundPool
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** The `WorkoutSound` type of `modules/workout-sounds/index.ts`. */
private val SOUNDS = mapOf("setDone" to R.raw.set_done, "workoutDone" to R.raw.workout_done)

/** Enough for the last set's click to ring out under the workout's chords. */
private const val MAX_OVERLAPPING = 2

/**
 * Short sounds, decoded ahead so that they start with the tap. A `SoundPool` never asks for audio
 * focus, so music goes on underneath.
 */
class WorkoutSoundsModule : Module() {
  private val pool = SoundPool.Builder()
    .setMaxStreams(MAX_OVERLAPPING)
    .setAudioAttributes(
      AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
    )
    .build()
  private var soundIds = emptyMap<String, Int>()

  override fun definition() = ModuleDefinition {
    Name("WorkoutSounds")

    OnCreate {
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      soundIds = SOUNDS.mapValues { (_, resource) -> pool.load(context, resource, 1) }
    }

    OnDestroy { pool.release() }

    Function("play") { sound: String ->
      pool.play(soundIds.getValue(sound), 1f, 1f, 0, 0, 1f)
    }
  }
}
