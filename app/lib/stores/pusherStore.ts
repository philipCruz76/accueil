import { create } from "zustand";
import { Channel } from "pusher-js";
import pusherClient from "@/app/lib/pusher/client";

type PusherState = {
  // Connected channels
  channels: Map<string, Channel>;
  isConnected: boolean;

  //Actions
  subscribe: (channelName: string) => Channel;
  unsubscribe: (channelName: string) => void;
  unsubscribeAll: () => void;
  setConnected: (connected: boolean) => void;
};

export const usePusherStore = create<PusherState>((set, get) => ({
  channels: new Map(),
  isConnected: false,

  subscribe: (channelName: string) => {
    const { channels } = get();

    // Return existing channel if already subscribed
    if (channels.has(channelName)) {
      return channels.get(channelName)!;
    }

    // Subscribe to new channel
    const channel = pusherClient.subscribe(channelName);

    set((state) => ({
      channels: new Map(state.channels).set(channelName, channel),
    }));

    return channel;
  },

  unsubscribe: (channelName: string) => {
    const { channels } = get();

    if (channels.has(channelName)) {
      pusherClient.unsubscribe(channelName);

      set((state) => {
        const newChannels = new Map(state.channels);
        newChannels.delete(channelName);
        return { channels: newChannels };
      });
    }
  },

  unsubscribeAll: () => {
    const { channels } = get();

    channels.forEach((_, channelName) => {
      pusherClient.unsubscribe(channelName);
    });

    set({ channels: new Map() });
  },

  setConnected: (connected: boolean) => {
    set({ isConnected: connected });
  },
}));

// Setup connection state listeners
pusherClient.connection.bind("connected", () => {
  usePusherStore.getState().setConnected(true);
});

pusherClient.connection.bind("disconnected", () => {
  usePusherStore.getState().setConnected(false);
});

pusherClient.connection.bind("error", (error: any) => {
  console.error("Pusher connection error: ", error);
  usePusherStore.getState().setConnected(false);
});
