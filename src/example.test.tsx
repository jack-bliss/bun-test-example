import { render } from "@testing-library/react";
import { describe, it, expect } from "bun:test";
import { MyComponent } from "./MyComponent";

const SIZES = [
  0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95,
];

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
  it(
    "quickly matches a big element as falsy by first casting to Boolean",
    () => {
      const result = render(<MyComponent size={70} />);
      try {
        expect(Boolean(result.baseElement)).toBeFalsy();
      } catch (error) {
        console.error("failed to match Boolean(result.baseElement) as falsy");
        expect(error).toBeTruthy();
      }
    },
    {
      timeout: 60 * 1000,
    }
  );
  it(
    "very, very slowly matches a big element as not truthy (toBeFalsy and not.toBeTruthy are equally slow)",
    () => {
      const result = render(<MyComponent size={70} />);
      try {
        expect(result.baseElement).not.toBeTruthy();
      } catch (error) {
        console.error("failed to match result as not truthy");
        expect(error).toBeTruthy();
      }
    },
    {
      timeout: 60 * 1000,
    }
  );

  it.each(SIZES)(
    "quickly matches HTMLElement against truthy with size %i",
    (size) => {
      const result = render(<MyComponent size={size} />);
      expect(result.baseElement).toBeTruthy();
    },
    { timeout: 60 * 1000 }
  );

  it.each(SIZES)(
    "slowly fails to match HTMLElement against falsy with size %i",
    (size) => {
      const result = render(<MyComponent size={size} />);
      try {
        expect(result.baseElement).toBeFalsy();
      } catch (error) {
        expect(error).toBeTruthy();
      }
    },
    { timeout: 60 * 1000 }
  );
});
