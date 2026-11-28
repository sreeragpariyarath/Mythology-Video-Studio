/** Audio files imported by scenes; the Remotion bundler turns each into a URL. */
declare module '*.wav' {
  const url: string;
  export default url;
}
