import PusherClient from "pusher-js";

const pusherClientSingleton = () => {
  return new PusherClient(process.env.NEXT_PUBLIC_PUSHER_APP_KEY!, {
    cluster: process.env.NEXT_PUBLIC_PUSHER_SERVER_CLUSTER!,
  });
};

declare global {
  // eslint-disable-next-line no-var no-unused-vars
  var cachedPusherClient: undefined | ReturnType<typeof pusherClientSingleton>;
}

const pusherClient = globalThis.cachedPusherClient ?? pusherClientSingleton();

if (process.env.NODE_ENV !== "production")
  globalThis.cachedPusherClient = pusherClient;

export default pusherClient;
