"use client";

import { Suspense } from "react";
import CanvasWorkspacePage from "./canvas-workspace";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading canvas...</p>
        </div>
      }
    >
      <CanvasWorkspacePage />
    </Suspense>
  );
}
