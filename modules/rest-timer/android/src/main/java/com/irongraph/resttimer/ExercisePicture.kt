package com.irongraph.resttimer

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.net.Uri
import androidx.core.graphics.createBitmap

/** How much of the circle the picture fills; at 0.7 none of it would be cut off. */
private const val PICTURE_SCALE = 0.85f

/**
 * The picture on a white circle, as the animations it comes from are drawn on white. Of an
 * animation this is the first frame. Null if the file is gone or unreadable.
 */
internal fun roundPicture(uri: String): Bitmap? {
  val picture = BitmapFactory.decodeFile(Uri.parse(uri).path) ?: return null
  val size = maxOf(picture.width, picture.height).toFloat()
  val circle = Path().apply { addCircle(size / 2, size / 2, size / 2, Path.Direction.CW) }
  val width = picture.width * PICTURE_SCALE
  val height = picture.height * PICTURE_SCALE
  val left = (size - width) / 2
  val top = (size - height) / 2

  val round = createBitmap(size.toInt(), size.toInt())
  Canvas(round).apply {
    drawPath(circle, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE })
    clipPath(circle)
    drawBitmap(
      picture,
      null,
      RectF(left, top, left + width, top + height),
      Paint(Paint.FILTER_BITMAP_FLAG)
    )
  }
  return round
}
