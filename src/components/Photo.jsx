// Lazy-loaded image that keeps its space while loading (no layout jump).
export default function Photo({ image, className = '', ratio, eager = false }) {
  return (
    <img
      className={`photo ${className}`}
      src={image.src}
      alt={image.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={ratio || image.position ? { aspectRatio: ratio, objectPosition: image.position } : undefined}
    />
  )
}
