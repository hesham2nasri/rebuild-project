import { API_BASE_URL } from "../API/axiosInstance";

const SERVER_URL = API_BASE_URL.replace("/api", "");

export function imageUrl(path?: string) {
  if (!path) return "/placeholder.png";

  if (path.startsWith("http") || path.startsWith("data:")) {
    return path;
  }

  let fixedPath = path.replaceAll("\\", "/");

  if (!fixedPath.startsWith("/")) {
    fixedPath = "/" + fixedPath;
  }

  return `${SERVER_URL}${fixedPath}`;
}

export function getReportImages(report: any): string[] {
  const images =
    report?.reportImages ||
    report?.ReportImages ||
    report?.images ||
    report?.Images ||
    [];

  if (Array.isArray(images)) {
    return images
      .map(
        (img) => img?.imageUrl || img?.ImageUrl || img?.url || img?.Url || img,
      )
      .filter(Boolean)
      .map(imageUrl);
  }

  const single =
    report?.imageUrl || report?.ImageUrl || report?.url || report?.Url;

  return single ? [imageUrl(single)] : [];
}
