import type { ImportedItem, Item } from "./items.ts";

type Details = Pick<Item, "brief" | "instructions" | "submissionRequirements">;

export function assignmentDetails(description: string): Details {
  const [body, requirements] = description.split(/(?:^|\n)\s*(?:submission requirements|requisitos de entrega)\s*:\s*/i, 2);
  const [overview, labelledInstructions] = body.split(/(?:^|\n)\s*(?:instructions|instrucciones)\s*:\s*/i, 2);
  const [first, ...paragraphs] = overview.trim().split(/\n\s*\n/);
  const brief = labelledInstructions == null ? first : overview.trim();
  const instructions = (labelledInstructions ?? paragraphs.join("\n\n")).trim();
  return {
    ...(brief && { brief }),
    ...(instructions && { instructions }),
    ...(requirements?.trim() && { submissionRequirements: requirements.trim() }),
  };
}

/** Read Canvas rich text in an inert template. Only the resulting text is saved or displayed. */
export function prepareImportedItem({ descriptionHtml, ...item }: ImportedItem): ImportedItem {
  if (!descriptionHtml) return item;
  const template = document.createElement("template");
  template.innerHTML = descriptionHtml;
  const fragment = template.content;
  fragment.querySelectorAll("script, style, noscript, template").forEach(element => element.remove());
  fragment.querySelectorAll("br").forEach(element => element.replaceWith("\n"));
  fragment.querySelectorAll("p, div, li, tr, h1, h2, h3, h4, h5, h6").forEach(element => element.append("\n\n"));
  const text = (fragment.textContent ?? "").replaceAll("\u00a0", " ").replace(/\n(?:[ \t]*\n)+/g, "\n\n").trim();
  const details = assignmentDetails(text);
  const requirements = [details.submissionRequirements, item.submissionRequirements].filter(Boolean).join("\n");
  return { ...item, ...details, ...(requirements && { submissionRequirements: requirements }) };
}
