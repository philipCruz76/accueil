import { useEffect } from "react";
import { usePusherStore } from "@/app/lib/stores/pusherStore";

type UsePusherChannelOptions = {
  channelName: string;
  events: {
    [eventName: string]: (data: any) => void;
  };
  enabled?: boolean;
};

export function usePusherChannel({
  channelName,
  events,
  enabled = true,
}: UsePusherChannelOptions) {
  const { subscribe, unsubscribe, isConnected } = usePusherStore();

  useEffect(() => {
    if (!enabled) return;

    const channel = subscribe(channelName);

    // Bind all event handlers
    Object.entries(events).forEach(([eventName, handler]) => {
      channel.bind(eventName, handler);
    });

    return () => {
      Object.entries(events).forEach(([eventName, handler]) => {
        channel.unbind(eventName, handler);
      });
      unsubscribe(channelName);
    };
  }, [channelName, enabled, subscribe, unsubscribe]);

  return { isConnected };
}
