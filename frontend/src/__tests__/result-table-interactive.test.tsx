import React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ResultTable } from "@/components/ResultTable";

const COLS = [
  { name: "region_code", type_name: "VARCHAR" },
  { name: "net_revenue", type_name: "NUMERIC" },
];

const ROWS: unknown[][] = [
  ["EMEA", 200],
  ["NA", 500],
  ["APAC", 100],
];

describe("ResultTable interactive sorting and filtering", () => {
  it("filters rows by search query and sorts columns ascending/descending", () => {
    render(
      <ResultTable
        columns={COLS}
        rows={ROWS}
        summary={null}
        allowExport={false}
      />
    );

    // Filter rows
    const filterInput = screen.getByLabelText("Filter result rows");
    fireEvent.change(filterInput, { target: { value: "APAC" } });
    expect(screen.getByText("APAC")).toBeInTheDocument();
    expect(screen.queryByText("EMEA")).not.toBeInTheDocument();

    // Clear filter and sort numeric column ascending then descending
    fireEvent.change(filterInput, { target: { value: "" } });
    const sortBtn = screen.getByRole("button", { name: /net_revenue/i });
    fireEvent.click(sortBtn);
    let cells = screen.getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("APAC");

    fireEvent.click(sortBtn);
    cells = screen.getAllByRole("cell");
    expect(cells[0]).toHaveTextContent("NA");
  });
});
