"use client"

import { useLayoutEffect, useRef, useState } from "react"
import type React from "react"
import { useInView } from "motion/react"
import { annotate } from "rough-notation"
import { type RoughAnnotation } from "rough-notation/lib/model"

type AnnotationAction =
  | "highlight"
  | "underline"
  | "box"
  | "circle"
  | "strike-through"
  | "crossed-off"
  | "bracket"

interface HighlighterProps {
  children: React.ReactNode
  as?: "span" | "div"
  className?: string
  action?: AnnotationAction
  color?: string
  strokeWidth?: number
  animationDuration?: number
  iterations?: number
  /** Same shapes rough-notation accepts: all sides, [vertical, horizontal], or [top, right, bottom, left]. */
  padding?: number | [number, number] | [number, number, number, number]
  multiline?: boolean
  isView?: boolean
  delay?: number
  activeClassName?: string
}

export function Highlighter({
  children,
  as: Component = "span",
  className,
  action = "highlight",
  color = "#ffd1dc",
  strokeWidth = 1.5,
  animationDuration = 600,
  iterations = 2,
  // The hand-drawn stroke wobbles at its ends; the extra horizontal room keeps
  // it from stopping short of the last letter.
  padding = [2, 8],
  multiline = true,
  isView = false,
  delay = 0,
  activeClassName,
}: HighlighterProps) {
  const [isActive, setIsActive] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const elementRef = useRef<any>(null)

  const isInView = useInView(elementRef, {
    once: true,
    margin: "-10%",
  })

  // If isView is false, always show. If isView is true, wait for inView
  const shouldShow = !isView || isInView

  useLayoutEffect(() => {
    const element = elementRef.current
    let annotation: RoughAnnotation | null = null
    let resizeObserver: ResizeObserver | null = null

    let timeoutId: ReturnType<typeof setTimeout> | null = null

    if (shouldShow && element) {
      const show = () => {
        const annotationConfig = {
          type: action,
          color,
          strokeWidth,
          animationDuration,
          iterations,
          padding,
          multiline,
        }

        const currentAnnotation = annotate(element, annotationConfig)
        annotation = currentAnnotation
        currentAnnotation.show()
        setIsActive(true)

        resizeObserver = new ResizeObserver(() => {
          currentAnnotation.hide()
          currentAnnotation.show()
        })

        resizeObserver.observe(element)
      }

      if (delay > 0) {
        timeoutId = setTimeout(show, delay)
      } else {
        show()
      }
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId)
      annotation?.remove()
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
    }
  }, [
    shouldShow,
    action,
    color,
    strokeWidth,
    animationDuration,
    iterations,
    padding,
    multiline,
    delay,
  ])

  return (
    <Component ref={elementRef} className={`${className ?? "relative inline-block bg-transparent"}${isActive && activeClassName ? ` ${activeClassName}` : ""}`}>
      {children}
    </Component>
  )
}
