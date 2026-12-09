// getmac 5 ships its types as an ES module while `require` loads its CommonJS build: TypeScript (node16) can't use
// them from this CommonJS package, so they are declared here (same signatures as getmac/compiled-types/index.d.ts).
declare module 'getmac' {
  /** Get the first proper MAC address. @param iface restrict MAC address fetching to this interface */
  export default function getMAC(iface?: string): string;
  /** Check if the input is a valid MAC address */
  export function isMAC(macAddress: string): boolean;
}
