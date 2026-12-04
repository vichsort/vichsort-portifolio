// Virtual modules from the content plugin (scripts/contentPlugin.mjs)

declare module 'virtual:content/structure' {
  const structure: import('@/core/content/structure.ts').SerializedGraph;
  /** Final URL of each vault file; the @@asset:<i>@@ marks point into this list. */
  export const assets: string[];
  export default structure;
}

declare module 'virtual:content/loaders' {
  type NodeText = import('@/core/content/types.ts').NodeText;
  type Loaders<T> = Record<string, () => Promise<{ default: T }>>;
  export const texts: Loaders<{
    text: Record<string, Partial<NodeText>>;
    used: Record<string, string>;
  }>;
  /** Node id → body. */
  export const html: Loaders<Record<string, string>>;
  export const plain: Loaders<Record<string, string>>;
}
