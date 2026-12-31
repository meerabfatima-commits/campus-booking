import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/booking-form";

test("shows validation messages and does not submit when the input is empty", async () => {
  const onSubmit = jest.fn();
  render(<BookingForm resources={[]} onSubmit={onSubmit} />);

  await userEvent.click(screen.getByRole("button", { name: "Reserve" }));

  expect(screen.getByText("Choose a piece of equipment.")).toBeInTheDocument();
  expect(screen.getByText("Choose a return date.")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});
