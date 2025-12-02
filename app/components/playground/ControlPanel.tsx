"use client";

export default function ControlPanel() {
  return (
    <div className="flex flex-col w-[25dvw] h-[100dvh] gap-4 pt-4">
      <h1 className="font-semibold text-2xl font-sans"> Playground</h1>
      {/** Agent status */}
      <div className="flex h-[68px] flex-col justify-between rounded-lg bg-zinc-50 px-4 py-3">
        <div className="flex items-center gap-1.5">
          <div className="inline-block h-1.5 w-1.5 rounded-full bg-green-700" />
          <p className="font-medium text-sm text-green-700">Trained</p>
        </div>
        <p className="flex items-center gap-1 font-medium text-zinc-500 text-xs">
          Last trained 3 month ago
        </p>
      </div>
    </div>
  );
}
