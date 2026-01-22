import isHotkey from 'is-hotkey'
import { useCallback, useMemo } from 'react'
import { createEditor, Editor } from 'slate'
import type { Descendant } from 'slate'
import { Slate, Editable, withReact } from 'slate-react'
import { withHistory } from 'slate-history'

const HOTKEYS: Record<string, string> = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+`': 'code',
}

const initialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: '' }],
  },
]

interface ChatEditorProps {
  onSend: (value: Descendant[]) => void
}

export default function ChatEditor({ onSend }: ChatEditorProps) {
  const editor = useMemo(() => withHistory(withReact(createEditor())), [])

  const renderLeaf = useCallback(({ attributes, children, leaf }: any) => {
    if (leaf.bold) children = <strong>{children}</strong>
    if (leaf.code) children = <code>{children}</code>
    if (leaf.italic) children = <em>{children}</em>
    return <span {...attributes}>{children}</span>
  }, [])

  return (
    <div className="slack-editor">
      <Slate editor={editor} initialValue={initialValue}>
        <Editable
          placeholder="Message #general"
          renderLeaf={renderLeaf}
          onKeyDown={event => {
            // Formatting shortcuts
            for (const hotkey in HOTKEYS) {
              if (isHotkey(hotkey, event)) {
                event.preventDefault()
                Editor.addMark(editor, HOTKEYS[hotkey], true)
              }
            }

            // Send message
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              onSend(editor.children)
              Editor.deleteFragment(editor)
            }
          }}
        />
      </Slate>
    </div>
  )
}
