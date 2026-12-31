import { render, screen } from "@testing-library/react";
import { ResourceCard } from "@/components/resource-card";
import type { Resource } from "@/types/booking";

const resource: Resource = {
  id: "1",
  name: "Digital Oscilloscope",
  category: "Electronics",
  description: "Two-channel oscilloscope.",
  location: "Electronics Lab",
  totalUnits: 6,
  availableUnits: 4,
};

test("shows how many units are available", () => {
  const { rerender } = render(<ResourceCard resource={resource} />);
  expect(screen.getByText("4 of 6 available")).toBeInTheDocument();

  rerender(<ResourceCard resource={{ ...resource, availableUnits: 0 }} />);
  expect(screen.getByText("None available")).toBeInTheDocument();
});
