export function clientIpHeaders(
  forwardedFor: string | null,
  secret: string | undefined,
): Record<string, string> {
  // O último endereço é o que o proxy da hospedagem acrescentou; os anteriores o visitante inventa.
  // shortcut: com um segundo proxy (CDN) na frente, o último passa a ser o dele.
  const ip = forwardedFor?.split(',').at(-1)?.trim()

  return ip && secret ? { 'x-client-ip': ip, 'x-internal-secret': secret } : {}
}
