// codebase-to-course.built-courses.test.mjs — every course built in this repo passes the
// course gate: docs/course and each docs/courses/*/ (spec 089, R5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { validateCourse } from "../codebase-to-course/gates/course.mjs";

const docs = fileURLToPath(new URL("../docs", import.meta.url));
const courses = [
  "course",
  ...readdirSync(join(docs, "courses"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join("courses", d.name)),
];

for (const course of courses) {
  test(`course gate: docs/${course} passes`, () => {
    assert.deepEqual(validateCourse(join(docs, course)).fails, []);
  });
}
