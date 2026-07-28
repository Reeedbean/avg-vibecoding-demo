export const getUrlSearchParams = (url?: string): { [key: string]: string } => {
  const urlObj = new URL(url || location.href);
  const { search } = urlObj;
  const searchParams = new URLSearchParams(search);
  const params: { [key: string]: string } = {};

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  return params;
};

const safeDecodeURIComponent = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch (error) {
    return value;
  }
};

export const getRequestIdFromQueryParams = (
  queryParams?: Record<string, string>,
) => {
  if (queryParams?.request_id) {
    return queryParams.request_id;
  }

  const logExtra = queryParams?.log_extra;
  if (!logExtra) {
    return '';
  }

  try {
    const parsed = JSON.parse(safeDecodeURIComponent(logExtra));
    return parsed?.request_id || '';
  } catch (error) {
    return '';
  }
};
