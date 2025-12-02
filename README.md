# What is this?

This is a minimal reproduction of bun taking an unexpectedly long time to fail to match an HTML element as falsy.

## How to run

```
bun install;
bun test;
```

And see the output:

```
bun test v1.3.3 (274e01c7)

src/example.test.tsx:
✓ My Sample Component > renders correctly [8.14ms]
✓ My Sample Component > correctly truthily matches a big element [75.74ms]
failed to match result as falsy
✓ My Sample Component > very, very slowly matches a big element as falsy [6356.59ms]
failed to match Boolean(result.baseElement) as falsy
✓ My Sample Component > quickly matches a big element as falsy by first casting to Boolean [36.04ms]
failed to match result as not truthy
✓ My Sample Component > very, very slowly matches a big element as not truthy (toBeFalsy and not.toBeTruthy are equally slow) [5960.75ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 0 [0.91ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 5 [0.70ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 10 [1.54ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 15 [3.23ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 20 [4.57ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 25 [4.56ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 30 [6.96ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 35 [8.09ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 40 [10.40ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 45 [12.99ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 50 [17.42ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 55 [19.78ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 60 [21.28ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 65 [27.73ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 70 [30.39ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 75 [34.79ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 80 [46.75ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 85 [54.03ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 90 [60.87ms]
✓ My Sample Component > quickly matches HTMLElement against truthy with size 95 [63.98ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 0 [43.90ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 5 [131.84ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 10 [230.44ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 15 [396.08ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 20 [668.01ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 25 [935.36ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 30 [1307.47ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 35 [1677.16ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 40 [1980.77ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 45 [2523.77ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 50 [2889.40ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 55 [3605.04ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 60 [4328.23ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 65 [5072.60ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 70 [6382.89ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 75 [6981.17ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 80 [8350.67ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 85 [9659.49ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 90 [10080.44ms]
✓ My Sample Component > slowly fails to match HTMLElement against falsy with size 95 [11077.88ms]

 45 pass
 0 fail
 68 expect() calls
Ran 45 tests across 1 file. [91.44s]
```

Note how slow the "fail to match node against falsy" tests are. Also note how `.toBeFalsy()` and `.not.toBeTruthy()` are equally slow. This is borne out consistently, for example when doing things like `.not.toEqual(null)`, and even things like `.not.toSatisfy`.

The above test is against a component that renders `size` divs, each containing `size` divs of their own. The duration of the test seems to scale slightly slower than the total number of divs:

![graph showing relationship between size parameter, square of size, and time taken to evaluate. the graph shows that as size increase, time taken to evaluate grows at roughly the rate of size squared.](./chart.png)

I was initially going to add the fast times to correctly evaluate the element as truthy, but this would barely register on the graph as the times are so much faster, as you can see from the console output above.

## Why does this matter?

When testing interaction with page elements, often we need to wait for the DOM to update in response to some state change caused by user interaction. For example, we might have a dialog we want to test with something like this:

```tsx
import { waitFor, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "bun:test";
import { Modal } from "./Modal";

describe("my special modal", () => {
  it("should close the modal when you click the close button", async () => {
    const result = render(<Modal />);
    await userEvent.click(result.getByTestId("close-button"));
    await waitFor(() => {
      // this makes the test take a very long time
      expect(result.getByTestId("modal-backdrop")).toBeFalsy();
    });
    expect(result.getByTestId("modal").getAttribute("data-is-open")).toBe(
      false
    );
  });
});
```

## Workaround

The best workaround I've found so far is to simply cast the HTMLElement to a boolean before trying to evaluate its truthyness. At this point, bun just sees `expect(true).toBeFalsy()`, which it does very fast all the time.

```tsx
import { waitFor, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "bun:test";
import { Modal } from "./Modal";

describe("my special modal", () => {
  it("should close the modal when you click the close button", async () => {
    const result = render(<Modal />);
    await userEvent.click(result.getByTestId("close-button"));
    await waitFor(() => {
      // this is fine
      expect(Boolean(result.getByTestId("modal-backdrop"))).toBeFalsy();
    });
    expect(result.getByTestId("modal").getAttribute("data-is-open")).toBe(
      false
    );
  });
});
```
