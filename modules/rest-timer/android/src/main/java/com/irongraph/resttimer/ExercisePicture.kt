package com.irongraph.resttimer

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LightingColorFilter
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.net.Uri
import androidx.core.graphics.createBitmap
import kotlin.math.hypot

/** Softer than white, which would be the brightest thing in a dark notification shade. */
private val BACKGROUND = Color.rgb(0xDC, 0xDC, 0xE0)

/** From this brightness on a pixel belongs to the white that the animations are drawn on. */
private const val WHITE_FROM = 235

/** How much of the circle the figure fills; at 1 none of it would be cut off. */
private const val FIGURE_SCALE = 1.05f

/**
 * The figure of the picture, filling a circle. Of an animation this is the first frame. Null if
 * the file is gone or unreadable.
 */
internal fun roundPicture(uri: String): Bitmap? {
  val picture = BitmapFactory.decodeFile(Uri.parse(uri).path) ?: return null
  val figure = figureBounds(picture)
  val size = maxOf(picture.width, picture.height)
  val scale = size / hypot(figure.width().toFloat(), figure.height().toFloat()) * FIGURE_SCALE
  val center = size / 2f

  val round = createBitmap(size, size)
  val circle = Path().apply { addCircle(center, center, center, Path.Direction.CW) }
  Canvas(round).apply {
    drawPath(circle, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = BACKGROUND })
    clipPath(circle)
    translate(center, center)
    scale(scale, scale)
    translate(-figure.exactCenterX(), -figure.exactCenterY())
    drawBitmap(
      picture,
      figure,
      figure,
      // Turns the white around the figure into the background.
      Paint(Paint.FILTER_BITMAP_FLAG).apply {
        colorFilter = LightingColorFilter(BACKGROUND, 0)
      }
    )
  }
  return round
}

/** The part of the picture that is not white, or all of it when everything is. */
private fun figureBounds(picture: Bitmap): Rect {
  val pixels = IntArray(picture.width * picture.height)
  picture.getPixels(pixels, 0, picture.width, 0, 0, picture.width, picture.height)
  val bounds = Rect()
  pixels.forEachIndexed { index, color ->
    if (minOf(Color.red(color), Color.green(color), Color.blue(color)) < WHITE_FROM) {
      val x = index % picture.width
      val y = index / picture.width
      bounds.union(x, y, x + 1, y + 1)
    }
  }
  return if (bounds.isEmpty) Rect(0, 0, picture.width, picture.height) else bounds
}
