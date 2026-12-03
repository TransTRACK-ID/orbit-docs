import { describe, expect, it } from "vitest";
import SimpleImageTool from "./SimpleImageTool";

function createApi() {
  return {
    styles: {
      block: "cdx-block",
      loader: "cdx-loader",
      input: "cdx-input",
    },
    blocks: {
      getCurrentBlockIndex: () => 0,
      stretchBlock: () => {},
    },
    i18n: {
      t: (value: string) => value,
    },
  };
}

function renderTool(url: string) {
  const tool = new SimpleImageTool({
    data: {
      url,
      caption: "screenshot",
      withBorder: false,
      withBackground: false,
      stretched: false,
    },
    config: {},
    api: createApi(),
    readOnly: false,
  });
  const wrapper = tool.render();
  document.body.appendChild(wrapper);
  return { tool, wrapper };
}

describe("SimpleImageTool save", () => {
  it("preserves relative upload paths instead of serializing the browser-resolved absolute URL", () => {
    const { tool, wrapper } = renderTool("/api/public/releases/release-id/media/image-id");
    type ToolInternals = { nodes: { image?: HTMLImageElement } };
    const internals = tool as unknown as ToolInternals; // The test must load the tool's otherwise-private image node.
    const image = internals.nodes.image;
    image?.dispatchEvent(new Event("load"));
    const saved = tool.save(wrapper);

    expect(saved.url).toBe("/api/public/releases/release-id/media/image-id");
    expect(saved.caption).toBe("screenshot");
  });
});
