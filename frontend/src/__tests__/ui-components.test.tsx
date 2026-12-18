import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { KpiStatCard } from "@/components/KpiStatCard";
import { CopyButton } from "@/components/CopyButton";
import { ToastBanner } from "@/components/ToastBanner";
import { EmptyState } from "@/components/EmptyState";

describe("Reusable UI Components", () => {
  it("renders KpiStatCard value, subtext, badge, and loading skeleton", () => {
    const { rerender } = render(
      <KpiStatCard
        label="Permitted Tables"
        value="8 tables"
        subtext="v2 · 44 cols"
        badge="Verified"
        tone="emerald"
      />
    );
    expect(screen.getByText("Permitted Tables")).toBeInTheDocument();
    expect(screen.getByText("8 tables")).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();

    rerender(<KpiStatCard label="Loading" value="" loading />);
    expect(screen.queryByText("8 tables")).not.toBeInTheDocument();
  });

  it("handles CopyButton click feedback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<CopyButton text="SELECT 1" label="Copy SQL" copiedLabel="SQL Copied" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy SQL" }));
    expect(writeText).toHaveBeenCalledWith("SELECT 1");
    expect(await screen.findByText("SQL Copied")).toBeInTheDocument();
  });

  it("renders ToastBanner and dismisses cleanly", () => {
    const onDismiss = vi.fn();
    render(
      <ToastBanner variant="error" message="Validation rejected" onDismiss={onDismiss} />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Validation rejected");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("renders EmptyState with CTA link", () => {
    render(
      <EmptyState
        title="No Dashboards"
        description="Pin a verified query first."
        actionLabel="Open Workspace"
        actionHref="/query"
      />
    );
    expect(screen.getByText("No Dashboards")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Workspace" })).toHaveAttribute("href", "/query");
  });
});
