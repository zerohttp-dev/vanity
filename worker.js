const targets = [
  ["zerohttp/v2", "https://github.com/zerohttp-dev/zerohttp"],
  ["client", "https://github.com/zerohttp-dev/zerohttp", "client"],
  ["contrib", "https://github.com/zerohttp-dev/contrib"],
  ["config/v2", "https://github.com/zerohttp-dev/config"],
  ["starter", "https://github.com/zerohttp-dev/starter"],
  ["example-fullstack", "https://github.com/zerohttp-dev/example-fullstack"],
  ["example-gateway", "https://github.com/zerohttp-dev/example-gateway"],
  ["example-edge-cache", "https://github.com/zerohttp-dev/example-edge-cache"],
  ["example-jobs", "https://github.com/zerohttp-dev/example-jobs"],
];

export default {
  fetch(request) {
    const path = new URL(request.url).pathname.replace(/^\/+/, "");

    for (const [prefix, repo, subdir] of targets) {
      if (path === prefix || path.startsWith(prefix + "/")) {
        // The prefix may be shorter than the requested path. Go fetches the
        // prefix URL again and verifies the same tag, which this worker
        // serves for every matching path.
        //
        // The fourth field names a subdirectory in the repository for nested
        // modules such as go.zerohttp.dev/client/v2. Go 1.27 is required to
        // resolve it.
        const meta = subdir
          ? `go.zerohttp.dev/${prefix} git ${repo} ${subdir}`
          : `go.zerohttp.dev/${prefix} git ${repo}`;
        const html =
          `<!doctype html>\n` +
          `<html><head><meta name="go-import" content="${meta}"></head>` +
          `<body>${prefix}</body></html>\n`;
        return new Response(html, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
    }

    return new Response("not found", { status: 404 });
  },
};
