import { FileText, Download, Image as ImageIcon } from 'lucide-react';
import { formatFileSize } from '../../utils/formatters';

export default function AttachmentPreview({ attachments = [] }) {
  if (!attachments.length) return null;

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {attachments.map((att, idx) => {
        const isImage = att.mimeType?.startsWith('image/');
        if (isImage) {
          return (
            <a
              key={`${att.filename}-${idx}`}
              href={att.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md border border-[#E5E8ED] overflow-hidden bg-[#F8F9FB] max-w-[240px] hover:border-[#6879A8] transition-colors"
            >
              <img
                src={att.url}
                alt={att.originalName}
                className="max-h-44 w-full object-cover"
              />
              <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 bg-white border-t border-[#E5E8ED]">
                <span className="text-[11px] text-[#252B36] truncate flex items-center gap-1">
                  <ImageIcon className="w-3 h-3 text-[#737D8C] shrink-0" />
                  {att.originalName}
                </span>
                <span className="text-[10px] text-[#737D8C] shrink-0">
                  {formatFileSize(att.size)}
                </span>
              </div>
            </a>
          );
        }

        return (
          <a
            key={`${att.filename}-${idx}`}
            href={att.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-3 py-2 rounded-md border border-[#E5E8ED] bg-[#F8F9FB] hover:bg-[#F1F3F6] transition-colors max-w-xs"
          >
            <div className="w-7 h-7 rounded bg-white border border-[#E5E8ED] flex items-center justify-center text-[#6879A8] shrink-0">
              <FileText className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-[#252B36] truncate">{att.originalName}</div>
              <div className="text-[10px] text-[#737D8C]">{formatFileSize(att.size)}</div>
            </div>
            <Download className="w-3.5 h-3.5 text-[#737D8C] shrink-0" />
          </a>
        );
      })}
    </div>
  );
}
