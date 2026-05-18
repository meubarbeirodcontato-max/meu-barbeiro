'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'

type AppRoute = '/' | '/agenda' | '/novo'
type SwipeSide = 'left' | 'right'

const SWIPE_THRESHOLD = 70
const SWIPE_VELOCITY_THRESHOLD = 500
const HORIZONTAL_INTENT_RATIO = 1.15
const ROUTES = ['/agenda', '/', '/novo'] as const

function isAppRoute(pathname: string): pathname is AppRoute {
  return ROUTES.includes(pathname as AppRoute)
}

function getNextRoute(currentRoute: AppRoute, swipeSide: SwipeSide) {
  const currentIndex = ROUTES.indexOf(currentRoute)
  const nextIndex = swipeSide === 'left' ? currentIndex + 1 : currentIndex - 1

  return ROUTES[nextIndex] ?? null
}

function getRouteDirection(fromRoute: AppRoute, toRoute: AppRoute) {
  const fromIndex = ROUTES.indexOf(fromRoute)
  const toIndex = ROUTES.indexOf(toRoute)

  return toIndex > fromIndex ? 1 : -1
}

export function SwipeNavigation({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const currentRoute = isAppRoute(pathname) ? pathname : null
  const previousRouteRef = useRef<AppRoute | null>(currentRoute)
  const [direction, setDirection] = useState(0)
  const isNavigatingRef = useRef(false)
  const unlockTimerRef = useRef<number | null>(null)
  const previousRoute = previousRouteRef.current
  const routeDirection =
    currentRoute && previousRoute && currentRoute !== previousRoute
      ? getRouteDirection(previousRoute, currentRoute)
      : direction

  useEffect(() => {
    if (unlockTimerRef.current) {
      window.clearTimeout(unlockTimerRef.current)
      unlockTimerRef.current = null
    }

    isNavigatingRef.current = false
    previousRouteRef.current = currentRoute
  }, [currentRoute])

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current)
      }
    }
  }, [])

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!currentRoute || isNavigatingRef.current) {
      return
    }

    const target = event.target
    const startedFromIgnoredElement =
      target instanceof Element &&
      Boolean(target.closest('a, button, input, textarea, select, [data-swipe-ignore="true"]'))

    if (startedFromIgnoredElement) {
      return
    }

    const horizontalDistance = Math.abs(info.offset.x)
    const verticalDistance = Math.abs(info.offset.y)
    const horizontalVelocity = Math.abs(info.velocity.x)
    const verticalVelocity = Math.abs(info.velocity.y)

    const swipedByDistance =
      horizontalDistance >= SWIPE_THRESHOLD &&
      horizontalDistance > verticalDistance * HORIZONTAL_INTENT_RATIO
    const swipedByVelocity =
      horizontalVelocity >= SWIPE_VELOCITY_THRESHOLD &&
      horizontalVelocity > verticalVelocity * HORIZONTAL_INTENT_RATIO

    if (!swipedByDistance && !swipedByVelocity) {
      return
    }

    const swipeSide: SwipeSide =
      (swipedByDistance ? info.offset.x : info.velocity.x) < 0 ? 'left' : 'right'
    const nextRoute = getNextRoute(currentRoute, swipeSide)

    if (!nextRoute) {
      return
    }

    isNavigatingRef.current = true
    setDirection(swipeSide === 'left' ? 1 : -1)
    router.push(nextRoute)
    unlockTimerRef.current = window.setTimeout(() => {
      isNavigatingRef.current = false
      unlockTimerRef.current = null
    }, 700)
  }

  if (!currentRoute) {
    return <>{children}</>
  }

  return (
    <div className="swipe-shell">
      <AnimatePresence initial={false} custom={routeDirection}>
        <motion.div
          key={pathname}
          custom={routeDirection}
          variants={{
            enter: (dir: number) => ({
              x: dir > 0 ? 56 : -56,
              opacity: 0,
            }),
            center: {
              x: 0,
              opacity: 1,
            },
            exit: (dir: number) => ({
              x: dir > 0 ? -56 : 56,
              opacity: 0,
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: 'spring', stiffness: 420, damping: 38, mass: 0.9 },
            opacity: { duration: 0.16 },
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={handleDragEnd}
          className="swipe-page"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
