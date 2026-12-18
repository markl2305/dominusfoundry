const textures = ['ring', 'memory', 'control']

export default function Thumbnail({ index }: { index: number }) {
  return <div className="thumbnail" aria-hidden="true">
    <img src={`/copper/${textures[index % textures.length]}.webp`} alt="" loading="lazy" decoding="async" />
  </div>
}
