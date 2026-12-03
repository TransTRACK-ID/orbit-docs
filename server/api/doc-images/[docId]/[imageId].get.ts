import { createError, defineEventHandler, getRouterParam, sendStream, setResponseHeader } from "h3";
import { loadDocForImage } from "~/server/lib/doc-assets";
import { buildDocImageKey, getDocAssetStream, isValidUuid } from "~/server/lib/s3-storage";

export default defineEventHandler(async (event) => {
  const doc = await loadDocForImage(event, getRouterParam(event, "docId"));
  const imageId = getRouterParam(event, "imageId");
  if (!imageId || !isValidUuid(imageId)) {
    throw createError({ statusCode: 404, statusMessage: "Not Found", message: "Image not found" });
  }

  const asset = await getDocAssetStream(buildDocImageKey(doc.id, imageId));
  setResponseHeader(event, "Content-Type", asset.contentType);
  setResponseHeader(event, "Cache-Control", "private, max-age=300");
  if (asset.contentLength) {
    setResponseHeader(event, "Content-Length", asset.contentLength);
  }
  return sendStream(event, asset.body);
});
