import { describe, it, expect } from "vitest";
import { parseContactForm } from "../src/form-fill/parse-contact-form.js";
import { fillFormData } from "../src/form-fill/fill-form-data.js";

const html = `
  <html><body>
    <form action="/contact" method="POST">
      <input type="text" name="full_name" />
      <input type="email" name="email" />
      <input type="tel" name="phone" />
      <textarea name="message"></textarea>
      <input type="hidden" name="csrf" value="abc123" />
      <input type="submit" value="Send" />
    </form>
  </body></html>
`;

describe("parseContactForm", () => {
  it("extracts the contact form action and fields", () => {
    const parsed = parseContactForm(html, "https://example.com/about");
    expect(parsed).not.toBeNull();
    expect(parsed!.action).toBe("https://example.com/contact");
    const names = parsed!.fields.map((f) => f.name);
    expect(names).toContain("full_name");
    expect(names).toContain("email");
    expect(names).toContain("message");
    expect(names).toContain("csrf");
  });

  it("returns null when there is no contact form", () => {
    const parsed = parseContactForm("<html><body>nope</body></html>", "https://example.com");
    expect(parsed).toBeNull();
  });
});

describe("fillFormData", () => {
  it("maps lead data and message into the right field names", () => {
    const parsed = parseContactForm(html, "https://example.com")!;
    const filled = fillFormData(
      parsed.fields,
      { business_name: "Acme Co", owner_name: "Jane Doe", phone: "555-1212" },
      "Quick note about your site.",
      { replyToEmail: "riley@northwind.example" },
    );
    expect(filled["full_name"]).toBe("Jane Doe");
    expect(filled["email"]).toBe("riley@northwind.example");
    expect(filled["phone"]).toBe("555-1212");
    expect(filled["message"]).toContain("Quick note");
    expect(filled["csrf"]).toBe("abc123");
  });
});
