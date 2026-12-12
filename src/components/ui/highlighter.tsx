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
  /** Delay below the md breakpoint, where the copy may come in later. Defaults to `delay`. */
  smallScreenDelay?: number
  activeClassName?: string
  /**
   * For a highlight inside running text, where the caller gives the letters
   * their own fill. The stroke's ends wander by up to STROKE_WANDER either
   * way, which is enough to cover the full stop before the highlight or the
   * first letter after it. This starts and ends the stroke inside the text
   * instead, so it can't reach them.
   */
  tight?: boolean
  /**
   * Pixels to take off each end of the stroke. With more iterations the
   * strokes' wandering ends add up to a wider mark, so this keeps it the same
   * size while making the cover steadier.
   */
  trimEnds?: number
}

/** How far rough-notation can move either end of a highlight stroke, in pixels. */
const STROKE_WANDER = 6
/** How far a tight highlight may still stick out past its text, in pixels. */
const TIGHT_OVERHANG = 2

/**
 * Makes rough-notation draw a shorter stroke than the element is wide, by
 * reporting the start of the first line and the end of the last as further
 * in than they are. Returns a function that puts the real measurement back.
 */
function pullInEnds(element: HTMLElement, by: number) {
  const measure = element.getClientRects.bind(element)
  element.getClientRects = () => {
    const rects = Array.from(measure(), (r) => new DOMRect(r.x, r.y, r.width, r.height))
    const first = rects[0]
    const last = rects[rects.length - 1]
    if (first && last) {
      const start = Math.min(by, first.width / 2)
      first.x += start
      first.width -= start
      last.width -= Math.min(by, last.width / 2)
    }
    return Object.assign(rects, { item: (index: number) => rects[index] ?? null })
  }
  return () => {
    element.getClientRects = measure
  }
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
  trimEnds = 0,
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
    let restoreEnds: (() => void) | null = null

    if (shouldShow && element) {
      const trim = tight ? STROKE_WANDER - TIGHT_OVERHANG : trimEnds
      if (trim > 0) restoreEnds = pullInEnds(element, trim)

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
        smallScreenDelay !== undefined && window.matchMedia("(width < 48rem)").matches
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
      restoreEnds?.()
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
    tight,
    trimEnds,
  ])

  // rough-notation draws a highlight across the element's box only (it
  // ignores padding for this type), and its rough strokes can stop short of
  // either end. Widening the box, without moving the text, keeps the first
  // and last letters covered.
  const widen = action !== "highlight" || tight ? "" : " -mx-[0.3em] px-[0.3em]"

  return (
    <Component ref={elementRef} className={`${className ?? "relative inline-block bg-transparent"}${widen}${isActive && activeClassName ? ` ${activeClassName}` : ""}`}>
      {children}
    </Component>
  )
}

/**
 * A highlight inside running text: the stroke stays clear of the neighbouring
 * words, and a solid fill under the letters keeps them readable wherever the
 * rough stroke stops short. Inline, so a phrase that wraps is marked on every
 * line; the padding lets the stroke overhang the fill, so the edge still
 * looks drawn.
 */
export function InlineHighlight(
  props: Omit<HighlighterProps, "action" | "color" | "tight" | "className" | "activeClassName">
) {
  return (
    <Highlighter
      {...props}
      color="var(--highlight)"
      tight
      className="relative bg-clip-content py-[0.12em]"
      activeClassName="bg-highlight text-highlight-foreground transition-colors"
    />
  )
}
