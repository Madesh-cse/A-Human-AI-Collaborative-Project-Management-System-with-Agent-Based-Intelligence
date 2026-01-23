// src/slate.d.ts
import type { BaseEditor } from 'slate'
import type { ReactEditor } from 'slate-react'
import type { HistoryEditor } from 'slate-history'

/* -------- Text -------- */
export type CustomText = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  code?: boolean
}

/* -------- Elements -------- */
export type ParagraphElement = {
  type: 'paragraph'
  children: CustomText[]
}

export type CustomElement = ParagraphElement

/* -------- Slate augmentation -------- */
declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor & HistoryEditor
    Element: CustomElement
    Text: CustomText
  }
}
