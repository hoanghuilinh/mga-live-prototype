// Avatar một người, dùng chung mọi nơi (参加者, menu bình luận, sheet khách) để cùng một người luôn cùng một hình (v3.03).
// Có ảnh (public/assets/ph-av-*.webp) thì dùng ảnh; không có thì chữ cái đầu, màu chữ chính để đạt tương phản 4,5:1.

const PHOTOS = new Set(['aoi', 'hana', 'haru', 'kai', 'kei', 'mei', 'mga_fan_07', 'mika', 'momo', 'nao', 'ren', 'ringo', 'sho', 'sora', 'taku', 'yuki'])

/** name: tên gốc (khoá ảnh); label: tên hiển thị (lấy chữ cái đầu khi không có ảnh). */
export function PersonAvatar({ name, label }: { name: string; label?: string }) {
  const key = name.toLowerCase()
  if (PHOTOS.has(key))
    return (
      <span
        aria-hidden
        className="ph-fill size-8 shrink-0 rounded-full bg-muted"
        style={{ backgroundImage: `url(/assets/ph-av-${key}.webp)` }}
        data-testid="avatar"
      />
    )
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-sm text-foreground" data-testid="avatar-initial">
      {(label ?? name).slice(0, 1).toUpperCase()}
    </span>
  )
}
