// Unit tests for an internal SPDX-expression parser. The SPDX strings below
// are test *input data*, not a declaration of this file's own license.

import { parseSpdxExpression } from "./spdx-parser";

describe("parseSpdxExpression", () => {
    it("parses a simple identifier", () => {
        expect(parseSpdxExpression("MIT")).toEqual({ type: "license", id: "MIT" });
    });

    it("parses a dual OR expression", () => {
        expect(parseSpdxExpression("MIT OR Apache-2.0")).toEqual({
            type: "or",
            left: { type: "license", id: "MIT" },
            right: { type: "license", id: "Apache-2.0" },
        });
    });

    it("parses a WITH exception clause", () => {
        expect(parseSpdxExpression("GPL-2.0-only WITH Classpath-exception-2.0")).toEqual({
            type: "with",
            license: { type: "license", id: "GPL-2.0-only" },
            exception: "Classpath-exception-2.0",
        });
    });
});
