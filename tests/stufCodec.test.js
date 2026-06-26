const { encode, decode, charInc } = require("../src/minecraft/handlers/stufCodec.js");

describe("STuF codec", () => {
  describe("charInc", () => {
    it("shifts each character by the given offset", () => {
      expect(charInc("abc", 1)).toBe("bcd");
      expect(charInc("abc", -1)).toBe("9ab");
    });

    it("wraps around the character set", () => {
      expect(charInc("Z", 1)).toBe("0");
      expect(charInc("a", -1)).toBe("9");
    });

    it("passes through non-alphanumeric characters unchanged", () => {
      expect(charInc("a-b", 1)).toBe("b-c");
    });
  });

  describe("encode/decode roundtrip", () => {
    const testCases = [
      "https://example.com/image.png",
      "http://foo.bar/baz.jpg",
      "https://test.org/path/photo.jpeg",
      "https://site.io/anim.gif",
    ];

    for (const url of testCases) {
      it(`roundtrips ${url}`, () => {
        const encoded = encode(url);
        expect(encoded.startsWith("l$")).toBe(true);
        const decoded = decode(encoded);
        expect(decoded).toBe(url);
      });
    }
  });

  describe("decode error handling", () => {
    it("throws on non-STuF input", () => {
      expect(() => decode("not-stuf")).toThrow("does not appear to be in STuF");
    });
  });
});
