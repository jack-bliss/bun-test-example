import { render } from "@testing-library/react";
import { describe, it, expect } from "bun:test";
import { MyComponent } from "./MyComponent";

describe("My Sample Component", () => {
  it("renders correctly", () => {
    const result = render(<MyComponent size={1} />);
    expect(result.getByText("Hello, world! 0-0")).toBeTruthy();
  });
  it("correctly truthily matches a big element", () => {
    const result = render(<MyComponent size={70} />);
    expect(result.baseElement).toBeTruthy();
  });
  it(
    "very, very slowly matches a big element as falsy",
    () => {
      const result = render(<MyComponent size={70} />);
      try {
        expect(result.baseElement).toBeFalsy();
      } catch (error) {
        console.error("failed to match result as falsy");
        expect(error).toBeTruthy();
      }
    },
    {
      timeout: 60 * 1000,
    }
  );
});
