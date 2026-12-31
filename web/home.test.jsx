import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "./app/page";

test("the homepage is blank", () => {
  expect(renderToStaticMarkup(<Home />)).toBe("");
});
