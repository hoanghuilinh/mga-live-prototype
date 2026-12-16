import { Fragment } from 'react'

/** Chuỗi app của v2.29 có <br> để ngắt dòng: tách thành <br/> của React, không dùng innerHTML. */
export function Lines({ text }: { text: string }) {
  const parts = text.split('<br>')
  return parts.map((p, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {p}
    </Fragment>
  ))
}
