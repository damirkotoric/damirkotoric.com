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
  padding?: number
  multiline?: boolean
  isView?: boolean
  delay?: number
  /** Delay below the lg breakpoint, where the copy may come in later. Defaults to `delay`. */
  smallScreenDelay?: number
  activeClassName?: string
  /**
   * For a highlight inside running text. The usual widening would cover the
   * full stop of the sentence before it, so this keeps it within the space.
   */
  tight?: boolean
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
  padding = 2,
  multiline = true,
  isView = false,
  delay = 0,
  smallScreenDelay,
  activeClassName,
  tight = false,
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

      const wait =
        smallScreenDelay !== undefined && window.matchMedia("(width < 64rem)").matches
          ? smallScreenDelay
          : delay
      if (wait > 0) {
        timeoutId = setTimeout(show, wait)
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
    smallScreenDelay,
  ])

  // rough-notation draws a highlight across the element's box only (it
  // ignores padding for this type), and its rough strokes can stop short of
  // either end. Widening the box, without moving the text, keeps the first
  // and last letters covered.
  const widen =
    action !== "highlight" ? "" : tight ? " -mx-[0.1em] px-[0.1em]" : " -mx-[0.3em] px-[0.3em]"

  return (
    <Component ref={elementRef} className={`${className ?? "relative inline-block bg-transparent"}${widen}${isActive && activeClassName ? ` ${activeClassName}` : ""}`}>
      {children}
    </Component>
  )
}
