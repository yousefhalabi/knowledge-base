"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CommandPalette } from "@/components/search/command-palette";
import { useCallback } from "react";

export function Header() {
  const openPalette = useCallback(() => {
    // Simulate Cmd+K to open the command palette
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true })
    );
  }, []);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-background px-6">
      <div className="relative w-full max-w-sm">
        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search everything... (Cmd+K)"
          className="pl-9 cursor-pointer"
          readOnly
          onClick={openPalette}
        />
      </div>
      <CommandPalette />
    </header>
  );
}
