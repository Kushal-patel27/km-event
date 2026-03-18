import React, { useMemo, useState, useEffect } from 'react'

export default function Logo({ className = '', dark = false, size = 'xl' }) {
  const lightSrc = '/assets/logo2.png'
  const darkSrc = '/assets/logo.png'

  const correctSrc = dark ? darkSrc : lightSrc
  const [src, setSrc] = useState(correctSrc)
  const [loadError, setLoadError] = useState(false)

  // Update src when dark prop changes
  useEffect(() => {
    setSrc(correctSrc)
    setLoadError(false)
  }, [correctSrc, dark])

  // Pick size classes
  const imgClass = useMemo(() => {
    switch (size) {
      case 'sm':
        return 'h-7 md:h-8 w-auto max-w-[96px]'
      case 'lg':
        return 'h-9 md:h-10 w-auto max-w-[128px]'
      case 'xl':
        return 'h-10 md:h-12 w-auto max-w-[150px]'
      case '2xl':
        return 'h-12 md:h-14 w-auto max-w-[180px]'
      case '3xl':
        return 'h-14 md:h-16 w-auto max-w-[220px]'
      case '4xl':
        return 'h-12 md:h-14 w-auto max-w-[180px]'
      case '5xl':
        return 'h-16 md:h-20 w-auto max-w-[240px]'
      default:
        return 'h-9 md:h-10 w-auto max-w-[128px]'
    }
  }, [size])

  function handleError() {
    // Fallback to the other variant if one is missing
    if (!loadError) {
      const fallback = src === lightSrc ? darkSrc : lightSrc
      setSrc(fallback)
      setLoadError(true)
    }
  }

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`} aria-label="K&M Events">
      <img
        key={`${correctSrc}-img`}
        src={src}
        alt="K&M Events"
        className={`${imgClass} object-contain block shrink-0`}
        draggable="false"
        loading="eager"
        decoding="async"
        onError={handleError}
      />
      <span className="sr-only">K&M Events</span>
    </div>
  )
}