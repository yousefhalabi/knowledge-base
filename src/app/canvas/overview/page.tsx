"use client";

import { Suspense } from "react";
import OverviewCanvas from "./overview-canvas";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-muted-foreground">Building overview...</p>
        </div>
      }
    >
      <OverviewCanvas />
    </Suspense>
  );
}
