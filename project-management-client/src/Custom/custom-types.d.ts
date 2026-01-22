import type { BaseEditor } from 'slate'
import type { ReactEditor } from 'slate-react'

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

export type HeadingOneElement = {
  type: 'heading-one'
  children: CustomText[]
}

export type HeadingTwoElement = {
  type: 'heading-two'
  children: CustomText[]
}

export type BlockQuoteElement = {
  type: 'block-quote'
  children: CustomText[]
}

export type ListItemElement = {
  type: 'list-item'
  children: CustomText[]
}

export type NumberedListElement = {
  type: 'numbered-list'
  children: ListItemElement[]
}

export type BulletedListElement = {
  type: 'bulleted-list'
  children: ListItemElement[]
}

export type CustomElement =
  | ParagraphElement
  | HeadingOneElement
  | HeadingTwoElement
  | BlockQuoteElement
  | NumberedListElement
  | BulletedListElement
  | ListItemElement

/* -------- Slate augmentation -------- */
declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor
    Element: CustomElement
    Text: CustomText
  }
}
