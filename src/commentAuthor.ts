export function commentPrefix(name: string) {
  return name ? `${name}:\n` : "";
}

export function readComment(body: string) {
  // Previous clients separated the signature from the text with a space.
  const signature = /^([^\r\n]{1,32}?):\r?\n|^([\p{L}\p{M}\p{N}_.'’ -]{1,32}): /u.exec(body);
  if (!signature) return { author: null, text: body };
  const author = (signature[1] ?? signature[2]).trim();
  const text = body.slice(signature[0].length);
  return author && text ? { author, text } : { author: null, text: body };
}
