import assert from "node:assert/strict";
import { test } from "node:test";
import {
  parseMediaTransform,
  parseMediaWidth,
  mediaVariant,
  mediaSrcSet,
} from "./media-variants.ts";
const src =
  "/media/d9e6d3ec-a181-4045-b416-56138fc3857c/7c954aa4-def1-4896-b77d-3713ef6ee540.webp";
test("width presets reject unbounded and ambiguous transformations", () => {
  assert.equal(parseMediaWidth(null), null);
  assert.equal(parseMediaWidth("750"), 750);
  for (const value of ["0", "99999", "750.0", "0750", "750&quality=100", ""])
    assert.throws(() => parseMediaWidth(value));
});

test("project card variants use bounded widths and a fixed quality", () => {
  assert.equal(mediaVariant(src, 970, "card"), `${src}?w=1024&preset=card`);
  assert.equal(mediaVariant(src, 2500, "card"), `${src}?w=1920&preset=card`);
  assert.match(mediaSrcSet(src, "card") ?? "", /w=480&preset=card 480w/);
  assert.doesNotMatch(mediaSrcSet(src, "card") ?? "", /2400w/);
  assert.deepEqual(
    parseMediaTransform(new URLSearchParams("w=1024&preset=card")),
    {
      width: 1024,
      quality: 70,
    },
  );
  assert.deepEqual(parseMediaTransform(new URLSearchParams("w=2400")), {
    width: 2400,
    quality: 80,
  });
  for (const query of [
    "preset=card",
    "w=2400&preset=card",
    "w=1024&preset=other",
  ])
    assert.throws(() => parseMediaTransform(new URLSearchParams(query)));
});
test("variants preserve private route and leave video and SVG untouched", () => {
  assert.equal(mediaVariant(src, 700), `${src}?w=750`);
  assert.equal(mediaVariant(src, 4000), `${src}?w=2400`);
  for (const value of [
    src.replace("webp", "mp4"),
    src.replace("webp", "svg"),
    "https://example.com/a.webp",
  ]) {
    assert.equal(mediaVariant(value, 750), value);
    assert.equal(mediaSrcSet(value), undefined);
  }
});
