import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CommandPalette } from "@/components/CommandPalette";

describe("CommandPalette", () => {
  it("filters workspace routes and closes on Escape", () => {
    const onClose = vi.fn();
    render(<CommandPalette open={true} onClose={onClose} />);

    const input = screen.getByPlaceholderText(/Jump to workspace/i);
    fireEvent.change(input, { target: { value: "action" } });
    expect(screen.getByText(/Action Center/i)).toBeInTheDocument();
    expect(screen.queryByText(/Schema Explorer/i)).not.toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
