import React, { useRef, useState } from "react";
import {
  Editor,
  EditorState,
  RichUtils,
  getDefaultKeyBinding,
  KeyBindingUtil,
  Modifier,
} from "draft-js";
import "draft-js/dist/Draft.css";

import { FiBold, FiItalic, FiUnderline, FiCode, FiList } from "react-icons/fi";
import { BsEmojiSmile } from "react-icons/bs";
import { TfiListOl } from "react-icons/tfi";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import { getSocket } from "../Socket/Socket";

const { hasCommandModifier } = KeyBindingUtil;

function myKeyBindingFn(e: React.KeyboardEvent): string | null {
  if (e.key === "b" && hasCommandModifier(e)) return "bold";
  if (e.key === "i" && hasCommandModifier(e)) return "italic";
  if (e.key === "u" && hasCommandModifier(e)) return "underline";
  if (e.key === "j" && hasCommandModifier(e)) return "code";
  return getDefaultKeyBinding(e);
}

export default function ChatInput({
  conversationId,workspaceId
}: {
  conversationId: string;
  workspaceId: string
}) {
  const editorRef = useRef<Editor | null>(null);
  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [showEmoji, setShowEmoji] = useState(false);

  const focusEditor = () => {
    // Small timeout ensures the DOM is ready to accept focus
    setTimeout(() => editorRef.current?.focus(), 0);
  };

  const handleKeyCommand = (command: string) => {
    const newState = RichUtils.handleKeyCommand(editorState, command);
    if (newState) {
      setEditorState(newState);
      return "handled";
    }
    return "not-handled";
  };

  const toggleInlineStyle = (style: string) => {
    setEditorState(RichUtils.toggleInlineStyle(editorState, style));
  };

  const toggleBlockType = (blockType: string) => {
    setEditorState(RichUtils.toggleBlockType(editorState, blockType));
  };

  const addEmoji = (emoji: any) => {
    const contentState = editorState.getCurrentContent();
    const selection = editorState.getSelection();

    const newContent = Modifier.insertText(
      contentState,
      selection,
      emoji.native
    );

    const newEditorState = EditorState.push(
      editorState,
      newContent,
      "insert-characters"
    );

    setEditorState(newEditorState);
    setShowEmoji(false);
    focusEditor();
  };

  const sendMessage = () => {
    const contentState = editorState.getCurrentContent();
    const text = contentState.getPlainText().trim();

    if (!text) return;

    const socket = getSocket();
    if (!socket) return;

    socket.emit("send-message", {
      conversationId,
      text,
      workspaceId
    });

    // THIS IS THE FIX:
    // We create a brand new state. Since Draft.js is a controlled component,
    // setting it to createEmpty() resets the underlying ContentState.
    setEditorState(EditorState.createEmpty());
    
    focusEditor();
  };

  const currentStyle = editorState.getCurrentInlineStyle();
  const selection = editorState.getSelection();
  const blockType = editorState
    .getCurrentContent()
    .getBlockForKey(selection.getStartKey())
    .getType();

  return (
    <div className="chat-container">
      <div className="toolbar">
        <button
          className={`tool-btn ${currentStyle.has("BOLD") ? "active" : ""}`}
          onMouseDown={(e) => { e.preventDefault(); toggleInlineStyle("BOLD"); }}
        >
          <FiBold />
        </button>

        <button
          className={`tool-btn ${currentStyle.has("ITALIC") ? "active" : ""}`}
          onMouseDown={(e) => { e.preventDefault(); toggleInlineStyle("ITALIC"); }}
        >
          <FiItalic />
        </button>

        <button
          className={`tool-btn ${currentStyle.has("UNDERLINE") ? "active" : ""}`}
          onMouseDown={(e) => { e.preventDefault(); toggleInlineStyle("UNDERLINE"); }}
        >
          <FiUnderline />
        </button>

        <button
          className={`tool-btn ${currentStyle.has("CODE") ? "active" : ""}`}
          onMouseDown={(e) => { e.preventDefault(); toggleInlineStyle("CODE"); }}
        >
          <FiCode />
        </button>

        <button
          className={`tool-btn ${blockType === "unordered-list-item" ? "active" : ""}`}
          onMouseDown={(e) => { e.preventDefault(); toggleBlockType("unordered-list-item"); }}
        >
          <FiList />
        </button>

        <button
          className={`tool-btn ${blockType === "ordered-list-item" ? "active" : ""}`}
          onMouseDown={(e) => { e.preventDefault(); toggleBlockType("ordered-list-item"); }}
        >
          <TfiListOl />
        </button>

        <button
          className="tool-btn emoji-btn"
          onMouseDown={(e) => { e.preventDefault(); setShowEmoji((p) => !p); }}
        >
          <BsEmojiSmile />
        </button>
      </div>

      <div className="editor-box" onClick={focusEditor}>
        <Editor
          ref={editorRef}
          editorState={editorState}
          onChange={setEditorState}
          handleKeyCommand={handleKeyCommand}
          keyBindingFn={myKeyBindingFn}
          placeholder="Type a message..."
        />
        <button className="send-btn" onClick={(e) => {
          e.stopPropagation(); // Prevents focusEditor from triggering twice
          sendMessage();
        }}>  ➤</button>
      </div>

      {showEmoji && (
        <div className="emoji-picker">
          <Picker data={data} onEmojiSelect={addEmoji} />
        </div>
      )}
    </div>
  );
}