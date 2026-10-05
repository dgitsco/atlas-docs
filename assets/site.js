(() => {
  "use strict";

  const demo = document.querySelector("#demo-canvas");
  if (demo) {
    const levelButtons = Array.from(document.querySelectorAll("[data-demo-level]"));
    const nodeButtons = Array.from(demo.querySelectorAll("[data-demo-node]"));
    const caption = document.querySelector("#demo-node-caption");
    const source = document.querySelector("#demo-source");
    const sourceCode = document.querySelector("#demo-source-code");
    const sourcePath = source?.querySelector(".demo-source-bar span:first-child");
    const demoData = {
      workspace: {
        workspace: ["WORKSPACE", "Northstar", "3 repositories", "A workspace groups repositories; its map comes from analysis."],
      },
      checkout: {
        modules: ["SERVICE", "Checkout API", "TypeScript", "An illustrative service boundary, not a live repository result."],
        symbols: ["FUNCTION", "authorizePayment", "checkout/authorize.ts", "A symbol can link to the source location and evidence that support it."],
      },
      payments: {
        modules: ["SERVICE", "Payments", "Node.js", "Relationships in a real graph are derived from supported source analysis."],
        symbols: ["CLASS", "PaymentGateway", "payments/gateway.ts", "An illustrative symbol. Atlas would show actual declarations only after scanning source."],
      },
      catalog: {
        modules: ["DATABASE", "Catalog store", "PostgreSQL", "This illustrative architecture label is not inferred by the website demo."],
        symbols: ["TYPE", "CatalogItem", "catalog/types.ts", "A type declaration shown here is illustrative, not a claim about a scanned repository."],
      },
    };
    const sourceExamples = {
      checkout: {
        path: "src/checkout/authorize.ts · illustrative",
        text: [
          "// Illustrative example — not read from a repository",
          "export async function authorizePayment(order: Order) {",
          "  const result = await payments.authorize(order.total);",
          "  return result.approved;",
          "}",
        ].join("\n"),
      },
      payments: {
        path: "src/payments/gateway.ts · illustrative",
        text: [
          "// Illustrative example — not read from a repository",
          "export class PaymentGateway {",
          "  async authorize(amount: number) {",
          "    return this.provider.charge(amount);",
          "  }",
          "}",
        ].join("\n"),
      },
      catalog: {
        path: "src/catalog/types.ts · illustrative",
        text: [
          "// Illustrative example — not read from a repository",
          "export type CatalogItem = {",
          "  id: string;",
          "  title: string;",
          "};",
        ].join("\n"),
      },
    };
    let currentLevel = "workspace";
    let selectedId = "workspace";

    const renderDemo = () => {
      demo.dataset.level = currentLevel;
      for (const button of levelButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.demoLevel === currentLevel));
      }
      for (const node of nodeButtons) {
        const id = node.dataset.demoNode;
        const visible = id === "workspace"
          ? currentLevel === "workspace"
          : currentLevel === "modules" || currentLevel === "symbols";
        node.hidden = !visible;
        node.setAttribute("aria-pressed", String(id === selectedId));
        node.classList.toggle("selected", id === selectedId);
        const detail = demoData[id]?.[currentLevel] ?? demoData[id]?.modules;
        if (detail) {
          node.querySelector(".demo-node-kind").textContent = detail[0];
          node.querySelector("strong").textContent = detail[1];
          node.querySelector("small").textContent = detail[2];
          node.setAttribute("aria-label", `${detail[0].toLowerCase()}: ${detail[1]}, ${detail[2]}`);
        }
      }
      const selected = demoData[selectedId];
      const description = selected?.[currentLevel]?.[3] ?? selected?.modules?.[3] ?? "Choose an illustrative node.";
      if (caption) caption.textContent = currentLevel === "source"
        ? "Illustrative, read-only snippet. Atlas source views are backed by repository evidence."
        : description;
      if (source) source.hidden = currentLevel !== "source";
      const sourceExample = sourceExamples[selectedId] ?? sourceExamples.checkout;
      if (sourceCode) sourceCode.textContent = sourceExample.text;
      if (sourcePath) sourcePath.textContent = sourceExample.path;
    };

    for (const button of levelButtons) {
      button.addEventListener("click", () => {
        currentLevel = button.dataset.demoLevel;
        if ((currentLevel === "source" || currentLevel === "modules" || currentLevel === "symbols") && selectedId === "workspace") selectedId = "checkout";
        renderDemo();
      });
    }
    for (const button of nodeButtons) {
      button.addEventListener("click", () => {
        selectedId = button.dataset.demoNode;
        renderDemo();
      });
    }
    renderDemo();
  }

  // Add copy controls to documentation code without requiring JavaScript to read or execute it.
  const documentation = document.querySelector(".docs-main");
  if (documentation) {
    const blocks = new Set();
    for (const pre of documentation.querySelectorAll("pre")) {
      let block = pre.closest(".code-block");
      if (!block) {
        block = document.createElement("div");
        block.className = "code-block";
        pre.parentNode.insertBefore(block, pre);
        block.append(pre);
      } else if (block === pre) {
        const wrapper = document.createElement("div");
        wrapper.className = "code-block";
        pre.parentNode.insertBefore(wrapper, pre);
        pre.classList.remove("code-block");
        wrapper.append(pre);
        block = wrapper;
      }
      blocks.add(block);
    }

    for (const block of blocks) {
      const button = document.createElement("button");
      button.className = "copy-code-button";
      button.type = "button";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy code block");
      button.addEventListener("click", async () => {
        const code = block.querySelector("pre")?.innerText ?? "";
        let copied = false;
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(code);
            copied = true;
          }
        } catch {
          copied = false;
        }
        if (!copied) {
          const temporary = document.createElement("textarea");
          temporary.value = code;
          temporary.setAttribute("readonly", "");
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.append(temporary);
          temporary.select();
          try { copied = document.execCommand("copy"); } catch { copied = false; }
          temporary.remove();
        }
        button.textContent = copied ? "Copied" : "Select code";
        window.setTimeout(() => { button.textContent = "Copy"; }, 1600);
      });
      block.append(button);
    }
  }
})();
