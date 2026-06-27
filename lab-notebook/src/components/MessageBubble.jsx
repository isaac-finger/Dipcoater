import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { format } from 'date-fns';
import { AlertTriangle, ClipboardList, FlaskConical, BarChart2, FileText } from 'lucide-react';

const STRIP_RE = /^\[(GAP_FLAG|SUMMARY|PROTOCOL|ANALYSIS|REPORT)\]\s*/;

const TYPE_CONFIG = {
  user: {
    bubble: 'bg-indigo-600 text-white ml-auto',
    wrapper: 'items-end',
    maxW: 'max-w-[85%]',
    icon: null,
    badge: null,
  },
  standard: {
    bubble: 'bg-white border border-gray-200 text-gray-900',
    wrapper: 'items-start',
    maxW: 'max-w-[90%]',
    icon: null,
    badge: null,
  },
  'gap-flag': {
    bubble: 'bg-amber-50 border-l-4 border-amber-500 text-amber-900',
    wrapper: 'items-start',
    maxW: 'max-w-[90%]',
    icon: AlertTriangle,
    badge: { label: 'Gap Identified', cls: 'bg-amber-100 text-amber-800' },
  },
  summary: {
    bubble: 'bg-emerald-50 border-l-4 border-emerald-500 text-emerald-900',
    wrapper: 'items-start',
    maxW: 'max-w-[95%]',
    icon: ClipboardList,
    badge: { label: 'Design Summary', cls: 'bg-emerald-100 text-emerald-800' },
  },
  protocol: {
    bubble: 'bg-violet-50 border-l-4 border-violet-500 text-violet-900',
    wrapper: 'items-start',
    maxW: 'max-w-[95%]',
    icon: FlaskConical,
    badge: { label: 'Execution Protocol', cls: 'bg-violet-100 text-violet-800' },
  },
  analysis: {
    bubble: 'bg-blue-50 border-l-4 border-blue-500 text-blue-900',
    wrapper: 'items-start',
    maxW: 'max-w-[95%]',
    icon: BarChart2,
    badge: { label: 'Data Analysis', cls: 'bg-blue-100 text-blue-800' },
  },
  report: {
    bubble: 'bg-teal-50 border-l-4 border-teal-500 text-teal-900',
    wrapper: 'items-start',
    maxW: 'max-w-[95%]',
    icon: FileText,
    badge: { label: 'Report Draft', cls: 'bg-teal-100 text-teal-800' },
  },
  error: {
    bubble: 'bg-red-50 border border-red-200 text-red-800',
    wrapper: 'items-start',
    maxW: 'max-w-[85%]',
    icon: AlertTriangle,
    badge: { label: 'Error', cls: 'bg-red-100 text-red-800' },
  },
};

export default function MessageBubble({ message, isStreaming = false }) {
  const config = TYPE_CONFIG[message.type] || TYPE_CONFIG.standard;
  const Icon = config.icon;
  const content = message.content.replace(STRIP_RE, '');

  return (
    <div className={`flex flex-col gap-1 ${config.wrapper}`}>
      {/* Sender label */}
      <div className={`text-xs text-gray-400 px-1 ${message.role === 'user' ? 'text-right' : ''}`}>
        {message.role === 'user' ? 'You' : 'Lab Assistant'}
        {message.timestamp ? ` · ${format(message.timestamp, 'HH:mm')}` : ''}
      </div>

      {/* Bubble */}
      <div className={`${config.maxW} rounded-2xl px-4 py-3 shadow-sm ${config.bubble}`}>
        {/* Type badge for special messages */}
        {config.badge && (
          <div className={`flex items-center gap-1.5 text-xs font-semibold mb-2 px-2 py-1 rounded-full w-fit ${config.badge.cls}`}>
            {Icon && <Icon className="w-3 h-3" />}
            {config.badge.label}
          </div>
        )}

        {/* Content */}
        {message.type === 'user' ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        ) : (
          <div className={`msg-prose text-sm leading-relaxed ${isStreaming ? 'typing-cursor' : ''}`}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Inline param tags like **[PARAM: name = value]** get a chip
                strong: ({ children }) => {
                  const text = String(children);
                  if (text.startsWith('[PARAM:')) {
                    const inner = text.slice(7, -1).trim();
                    return (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mx-0.5 align-middle">
                        <span className="text-indigo-500">✓</span> {inner}
                      </span>
                    );
                  }
                  return <strong>{children}</strong>;
                },
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
