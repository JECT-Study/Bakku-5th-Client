export function redirectSystemPath({ path }: { path: string }): string | null {
  // The Kakao SDK handles this callback. Keep the router on the current screen.
  const [callbackPath, query] = path.split('?', 2);
  const isOAuthPath = /^(?:(?:bakku|kakao[a-f0-9]+):\/{2,3}|\/)?oauth$/i.test(callbackPath);

  if (isOAuthPath && query && /(?:^|&)(?:code|error)=/.test(query)) {
    return null;
  }

  return path;
}
