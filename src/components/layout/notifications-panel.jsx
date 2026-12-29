import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFinora } from "@/context/finora-store";
import { cn } from "@/lib/utils";

export function NotificationsPanel() {
  const { notifications, readNotifications, patch } = useFinora();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((item) => !readNotifications.includes(item.id));

  const markRead = (items) =>
    patch({
      readNotifications: [...new Set([...readNotifications, ...items.map((item) => item.id)])],
    });

  function openNotification(item) {
    markRead([item]);
    setOpen(false);
    navigate({ to: item.to, search: item.search });
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="relative"
          aria-label={`Notifications, ${unread.length} unread`}
        >
          <Bell className="size-5!" />
          {unread.length > 0 && (
            <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
              {unread.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={16}
        className="w-[min(23rem,calc(100vw-2rem))] p-0"
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          <h2 className="text-sm font-semibold">Notifications</h2>
          <Button
            variant="link"
            size="sm"
            className="px-0"
            disabled={!unread.length}
            onClick={() => markRead(unread)}
          >
            Mark all as read
          </Button>
        </div>
        <ul className="max-h-[60dvh] overflow-y-auto p-2">
          {notifications.map((item) => {
            const isUnread = unread.includes(item);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openNotification(item)}
                  className="grid w-full cursor-pointer grid-cols-[0.5rem_1fr_auto] gap-x-3 rounded-lg p-2.5 text-left hover:bg-accent"
                >
                  <span className={cn("mt-1.5 size-2 rounded-full", isUnread && "bg-primary")}>
                    {isUnread && <span className="sr-only">Unread</span>}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{item.title}</span>
                    <span className="block text-xs text-muted-foreground">{item.body}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">{item.when}</span>
                </button>
              </li>
            );
          })}
          {!notifications.length && (
            <li className="p-6 text-center text-sm text-muted-foreground">
              Every alert is switched off in Settings.
            </li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
