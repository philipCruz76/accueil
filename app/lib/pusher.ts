import PusherServer from "pusher";

const pusherSingleton = () => {
  return new PusherServer({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.NEXT_PUBLIC_PUSHER_APP_KEY!,
    secret: process.env.PUSHER_APP_SECRET!,
    cluster: process.env.NEXT_PUBLIC_PUSHER_SERVER_CLUSTER!,
    useTLS: true,
  });
};

declare global {
  // eslint-disable-next-line no-var no-unused-vars
  var cachedPusher: undefined | ReturnType<typeof pusherSingleton>;
}

const pusher = globalThis.cachedPusher ?? pusherSingleton();

if (process.env.NODE_ENV !== "production") globalThis.cachedPusher = pusher;

export default pusher;
