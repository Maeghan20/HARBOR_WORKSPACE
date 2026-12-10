import { useState, useRef } from 'react';
import { Paperclip, Send, X, AtSign, FileText } from 'lucide-react';
import MentionDropdown from './MentionDropdown';
import { formatFileSize } from '../../utils/formatters';

export default function MessageComposer({
  placeholder = 'Write a message...',
  members = [],
  onSend,
  sending = false,
  compact = false,
}) {
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [mentionedIds, setMentionedIds] = useState([]);
  const [mentionQuery, setMentionQuery] = useState(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleTextChange = (e) => {
    const val = e.target.value;
    setContent(val);

    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = val.slice(0, cursorPos);
    const match = textBeforeCursor.match(/(?:^|\s)@([a-zA-Z0-9\s'-]{0,20})$/);
    if (match) {
      setMentionQuery(match[1]);
    } else {
      setMentionQuery(null);
    }
  };

  const handleSelectMention = (member) => {
    const cursorPos = textareaRef.current?.selectionStart || content.length;
    const textBeforeCursor = content.slice(0, cursorPos);
    const textAfterCursor = content.slice(cursorPos);
    const replaced = textBeforeCursor.replace(
      /(?:^|\s)@([a-zA-Z0-9\s'-]{0,20})$/,
      (full) => `${full.startsWith(' ') ? ' ' : ''}@${member.name} `
    );
    setContent(replaced + textAfterCursor);
    setMentionedIds((prev) => (prev.includes(member._id) ? prev : [...prev, member._id]));
    setMentionQuery(null);
    textareaRef.current?.focus();
  };

  const handleTriggerMentionButton = () => {
    const needsSpace = content.length > 0 && !content.endsWith(' ');
    setContent((prev) => `${prev}${needsSpace ? ' ' : ''}@`);
    setMentionQuery('');
    textareaRef.current?.focus();
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selected].slice(0, 3));
    e.target.value = '';
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if ((!content.trim() && files.length === 0) || sending) return;
    await onSend({ content: content.trim(), files, mentions: mentionedIds });
    setContent('');
    setFiles([]);
    setMentionedIds([]);
    setMentionQuery(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape' && mentionQuery !== null) {
      setMentionQuery(null);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative rounded-xl border border-[#E2E6EF] bg-white shadow-sm focus-within:border-[#5B6EE1] focus-within:ring-2 focus-within:ring-[#5B6EE1]/15 transition-all"
    >
      {mentionQuery !== null && (
        <MentionDropdown
          members={members}
          query={mentionQuery}
          onSelect={handleSelectMention}
        />
      )}

      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 px-3 pt-2.5">
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#EEF2FF] border border-[#C7D2FE] text-xs"
            >
              <FileText className="w-3.5 h-3.5 text-[#5B6EE1]" />
              <span className="max-w-[160px] truncate text-[#1E2430]">{file.name}</span>
              <span className="text-[10px] text-[#64748B]">{formatFileSize(file.size)}</span>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="text-[#64748B] hover:text-[#1E2430]"
                aria-label="Remove attachment"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        rows={compact ? 2 : 2}
        value={content}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full resize-none px-4 pt-3 pb-1.5 text-sm text-[#1E2430] placeholder-[#64748B] bg-transparent focus:outline-none"
      />

      <div className="flex items-center justify-between px-3 py-2 bg-[#F8FAFC] rounded-b-xl border-t border-[#E2E6EF]">
        <div className="flex items-center gap-1">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Attach file (max 5 MB)"
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#5B6EE1] hover:bg-[#EEF2FF] transition-colors"
          >
            <Paperclip className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleTriggerMentionButton}
            title="Mention someone (@)"
            className="p-1.5 rounded-md text-[#64748B] hover:text-[#5B6EE1] hover:bg-[#EEF2FF] transition-colors"
          >
            <AtSign className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline text-[11px] text-[#64748B] ml-1.5">
            Enter to send · Shift+Enter for new line
          </span>
        </div>

        <button
          type="submit"
          disabled={(!content.trim() && files.length === 0) || sending}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#5B6EE1] hover:bg-[#4A5CD0] text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <span>{sending ? 'Sending...' : 'Send'}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </form>
  );
}
