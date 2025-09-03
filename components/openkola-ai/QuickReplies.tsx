'use client';
import { Chip } from '@heroui/chip';
import { useChatStore } from '@/lib/openkola-ai/store';
import { useWs } from '@/lib/openkola-ai/wsClient';

export default function QuickReplies({ options }: { options: string[] }) {
  const activeId = useChatStore(s => s.activeId);
  const addUserMessage = useChatStore(s => s.addUserMessage);
  const { sendUserMessage } = useWs(activeId);

  if (!options?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt, i) => (
        <Chip
          key={i}
          className="cursor-pointer"
          onClick={() => {
            if (!activeId) return;
            addUserMessage(activeId, opt);
            sendUserMessage(opt, '');
          }}
        >
          {opt}
        </Chip>
      ))}
    </div>
  );
}