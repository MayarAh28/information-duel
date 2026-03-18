import { useState, useCallback, useRef, useEffect } from 'react'

interface UseTimerOptions {
  initialTime: number
  onExpire?: () => void
  enabled?: boolean
}

interface UseTimerReturn {
  timeLeft: number
  isRunning: boolean
  start: () => void
  pause: () => void
  reset: () => void
  stop: () => void
}

export function useTimer({ initialTime, onExpire, enabled = true }: UseTimerOptions): UseTimerReturn {
  const [timeLeft, setTimeLeft] = useState(initialTime)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<number | null>(null)
  const onExpireRef = useRef(onExpire)

  // Update onExpire ref
  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  const prevEnabledRef = useRef(false)

  // Auto-start when enabled changes from false to true
  useEffect(() => {
    if (enabled && !prevEnabledRef.current) {
      setIsRunning(true)
    }
    prevEnabledRef.current = enabled
  }, [enabled])

  // Clear interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const start = useCallback(() => {
    if (enabled && timeLeft > 0) {
      setIsRunning(true)
    }
  }, [enabled, timeLeft])

  const pause = useCallback(() => {
    setIsRunning(false)
  }, [])

  const reset = useCallback(() => {
    setTimeLeft(initialTime)
    setIsRunning(false)
  }, [initialTime])

  const stop = useCallback(() => {
    setTimeLeft(0)
    setIsRunning(false)
  }, [])

  // Timer tick effect
  useEffect(() => {
    if (!enabled || !isRunning || timeLeft <= 0) {
      return
    }

    intervalRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsRunning(false)
          if (onExpireRef.current) {
            // Call onExpire outside of effect
            window.setTimeout(() => onExpireRef.current?.(), 0)
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [enabled, isRunning, timeLeft])

  return {
    timeLeft,
    isRunning,
    start,
    pause,
    reset,
    stop
  }
}
