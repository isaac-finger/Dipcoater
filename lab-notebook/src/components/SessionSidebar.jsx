import { useState } from 'react';
import { Plus, X, Trash2, Edit2, Check, FlaskConical } from 'lucide-react';
import { format } from 'date-fns';

export default function SessionSidebar({
  sessions,
  currentSessionId,
  onSelect,
  onNew,
  onDelete,
  onRename,
  onClose,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const sorted = Object.values(sessions).sort((a, b) => b.createdAt - a.createdAt);

  function startEdit(session) {
    setEditingId(session.id);
    setEditName(session.name);
  }

  function commitEdit(id) {
    if (editName.trim()) onRename(id, editName.trim());
    setEditingId(null);
  }

  function confirmDelete(id) {
    if (deletingId === id) {
      onDelete(id);
      setDeletingId(null);
    } else {
      setDeletingId(id);
      setTimeout(() => setDeletingId(null), 3000);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Sidebar header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-indigo-600" />
          <span className="font-semibold text-gray-800 text-sm">Experiments</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* New session button */}
      <div className="px-3 py-3">
        <button
          onClick={onNew}
          className="w-full flex items-center gap-2 px-3 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Experiment
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1 pb-4">
        {sorted.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-8">No experiments yet</p>
        )}

        {sorted.map((session) => {
          const isActive = session.id === currentSessionId;
          const isEditing = editingId === session.id;
          const isDeleting = deletingId === session.id;
          const msgCount = session.messages?.length || 0;

          return (
            <div
              key={session.id}
              className={`group rounded-xl p-3 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-indigo-50 border border-indigo-200'
                  : 'hover:bg-gray-50 border border-transparent'
              }`}
              onClick={() => !isEditing && onSelect(session.id)}
            >
              {isEditing ? (
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <input
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit(session.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 text-xs border rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  />
                  <button
                    onClick={() => commitEdit(session.id)}
                    className="p-1 text-green-600 hover:text-green-700"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-1">
                    <p
                      className={`text-sm font-medium leading-tight truncate flex-1 ${
                        isActive ? 'text-indigo-800' : 'text-gray-800'
                      }`}
                    >
                      {session.name}
                    </p>

                    {/* Action buttons (visible on hover / active) */}
                    <div
                      className={`flex gap-0.5 flex-shrink-0 ${
                        isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      } transition-opacity`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => startEdit(session)}
                        className="p-1 rounded hover:bg-white text-gray-400 hover:text-gray-700"
                        title="Rename"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => confirmDelete(session.id)}
                        className={`p-1 rounded hover:bg-white ${
                          isDeleting ? 'text-red-600' : 'text-gray-400 hover:text-red-500'
                        }`}
                        title={isDeleting ? 'Click again to confirm' : 'Delete'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 mt-0.5">
                    {format(session.createdAt, 'MMM d, yyyy')} · {msgCount} message{msgCount !== 1 ? 's' : ''}
                  </p>

                  {isDeleting && (
                    <p className="text-xs text-red-500 mt-1 font-medium">Tap trash again to confirm</p>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100">
        <p className="text-xs text-gray-400 text-center">Sessions saved locally</p>
      </div>
    </div>
  );
}
