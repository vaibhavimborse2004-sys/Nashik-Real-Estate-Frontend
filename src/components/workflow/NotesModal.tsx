import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { formatDate } from '@/utils/format';
import type { InternalNote } from '@/types';

/** Internal notes thread. These notes are only ever returned by the API to admins / managing agents. */
export function NotesModal({ open, title, notes, onClose, onAdd }: {
  open: boolean; title: string; notes: InternalNote[]; onClose: () => void; onAdd: (text: string) => Promise<void>;
}) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await onAdd(text.trim());
      setText('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}
      footer={<><Button variant="outline" onClick={onClose}>Close</Button><Button onClick={submit} loading={busy} disabled={!text.trim()}>Add Note</Button></>}>
      <p className="text-xs text-slate-500 mb-3">Internal notes are visible only to admins and the agents managing this listing, never to the buyer.</p>
      <div className="flex flex-col gap-2 mb-4 max-h-56 overflow-y-auto">
        {notes.length === 0 && <p className="text-sm text-slate-400">No notes yet.</p>}
        {notes.map((n) => (
          <div key={n.id} className="bg-slate-50 rounded-lg px-3 py-2">
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{n.text}</p>
            <p className="text-[11px] text-slate-400 mt-1">{n.author?.name ?? 'Unknown'} · {formatDate(n.createdAt, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
          </div>
        ))}
      </div>
      <Textarea aria-label="New note" rows={3} maxLength={1000} placeholder="Add an internal note…" value={text} onChange={(e) => setText(e.target.value)} />
    </Modal>
  );
}
