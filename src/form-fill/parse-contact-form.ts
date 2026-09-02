export interface FormField {
  name: string;
  type: string;
  value?: string;
}

export interface ParsedForm {
  action: string;
  fields: FormField[];
}

/**
 * Score and extract the most likely contact form from a page's HTML. Returns
 * `null` if no form scored above the confidence threshold.
 */
export function parseContactForm(html: string, baseUrl: string): ParsedForm | null {
  const formRegex = /<form([^>]*)>([\s\S]*?)<\/form>/gi;
  const forms: Array<{ attrs: string; body: string }> = [];
  let match;
  while ((match = formRegex.exec(html)) !== null) {
    const attrs = match[1];
    const body = match[2];
    if (attrs === undefined || body === undefined) continue;
    forms.push({ attrs, body });
  }

  if (forms.length === 0) return null;

  const contactActionPattern = /contact|form|submit|inquiry|get-in-touch/i;
  const hasEmailField = (body: string) =>
    /type=["']?email["']?|name=["']?(email|e-mail|your-email)["']?/i.test(body);
  const hasMessageField = (body: string) =>
    /name=["']?(message|msg|comment|body|text)["']?|<textarea/i.test(body);
  const hasNameField = (body: string) =>
    /name=["']?(name|your-name|full[_-]?name|first[_-]?name)["']?/i.test(body);

  let best: { attrs: string; body: string } | null = null;
  let bestScore = -1;

  for (const form of forms) {
    let score = 0;
    const actionMatch = form.attrs.match(/action=["']([^"']*)["']/i);
    const action = actionMatch ? actionMatch[1] : "";
    if (action && contactActionPattern.test(action)) score += 3;
    if (hasEmailField(form.body)) score += 2;
    if (hasMessageField(form.body)) score += 2;
    if (hasNameField(form.body)) score += 1;
    if (score > bestScore) {
      bestScore = score;
      best = form;
    }
  }

  if (!best || bestScore < 2) return null;

  const actionMatch = best.attrs.match(/action=["']([^"']*)["']/i);
  let action = actionMatch ? actionMatch[1] ?? "" : "";
  if (!action || action === "#") {
    action = baseUrl;
  } else if (action.startsWith("/")) {
    const u = new URL(baseUrl);
    action = `${u.origin}${action}`;
  } else if (!action.startsWith("http")) {
    action = `${baseUrl.replace(/\/[^/]*$/, "/")}${action}`;
  }

  const fields: FormField[] = [];
  const inputRegex = /<input([^>]*)>/gi;
  let inp;
  while ((inp = inputRegex.exec(best.body)) !== null) {
    const attrs = inp[1];
    if (!attrs) continue;
    const nameM = attrs.match(/name=["']([^"']*)["']/i);
    const typeM = attrs.match(/type=["']([^"']*)["']/i);
    const valueM = attrs.match(/value=["']([^"']*)["']/i);
    if (!nameM) continue;
    const type = typeM ? (typeM[1] ?? "text").toLowerCase() : "text";
    if (["submit", "button", "image", "reset"].includes(type)) continue;
    fields.push({
      name: nameM[1] ?? "",
      type,
      value: type === "hidden" ? (valueM ? valueM[1] : "") : undefined,
    });
  }

  const textareaRegex = /<textarea([^>]*)>/gi;
  let ta;
  while ((ta = textareaRegex.exec(best.body)) !== null) {
    const attrs = ta[1];
    if (!attrs) continue;
    const nameM = attrs.match(/name=["']([^"']*)["']/i);
    if (!nameM) continue;
    fields.push({ name: nameM[1] ?? "", type: "textarea" });
  }

  return { action, fields };
}
