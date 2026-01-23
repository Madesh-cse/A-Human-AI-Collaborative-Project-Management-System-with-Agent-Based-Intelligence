import React, { useCallback, useMemo } from 'react'
import { createEditor, Editor } from 'slate'
import type { Descendant } from 'slate'
import { Slate, Editable, withReact } from 'slate-react'
import type { RenderLeafProps } from 'slate-react'
import { withHistory } from 'slate-history'
import isHotkey from 'is-hotkey'
import type { CustomText } from './Slate'

/* -------- Mark Type -------- */
type Mark = Exclude<keyof CustomText, 'text'>

/* -------- Hotkeys -------- */
const HOTKEYS: Record<string, Mark> = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+e': 'code',
}

/* -------- Initial Value -------- */
const initialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: '' }],
  },
]

type SlateEditorProps = {
  onSend: (value: Descendant[]) => void
}

const SlateEditor: React.FC<SlateEditorProps> = ({ onSend }) => {
  const editor = useMemo(
    () => withHistory(withReact(createEditor())),
    []
  )

  const renderLeaf = useCallback(
    (props: RenderLeafProps) => <Leaf {...props} />,
    []
  )

  return (
    <Slate
      editor={editor}
      initialValue={initialValue}
    >
      <Editable
        className="slack-editor"
        placeholder="Message #general"
        spellCheck
        renderLeaf={renderLeaf}
        onKeyDown={(event) => {
          /* ---- Send message ---- */
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            onSend(editor.children as Descendant[])
            Editor.deleteFragment(editor)
            return
          }

          /* ---- Formatting hotkeys ---- */
          for (const hotkey in HOTKEYS) {
            if (isHotkey(hotkey, event)) {
              event.preventDefault()
              toggleMark(editor, HOTKEYS[hotkey])
            }
          }
        }}
      />
    </Slate>
  )
}

export default SlateEditor

/* ================= Helper Functions ================= */

const toggleMark = (editor: Editor, format: Mark) => {
  const marks = Editor.marks(editor)
  const isActive = marks ? marks[format] === true : false

  if (isActive) {
    Editor.removeMark(editor, format)
  } else {
    Editor.addMark(editor, format, true)
  }
}

/* ================= Leaf Renderer ================= */

const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>
  }

  if (leaf.italic) {
    children = <em>{children}</em>
  }

  if (leaf.code) {
    children = (
      <code
        style={{
          backgroundColor: '#1d1c1d',
          padding: '2px 4px',
          borderRadius: 4,
          fontSize: '90%',
        }}
      >
        {children}
      </code>
    )
  }

  return <span {...attributes}>{children}</span>
}
